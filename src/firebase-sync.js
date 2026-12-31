  // =========================================================================
  // 1B. OPTIONAL FIREBASE AUTH + FIRESTORE CLOUD SYNC (ZERO-BUNDLER ESM)
  // =========================================================================
  (function () {
    const FIREBASE_CONFIG = {
      apiKey: 'AIzaSyDtJAEVf-B3fZRcKRds4jN8lA6O8a26ZhI',
      appId: '1:608414345173:web:abe347231b67ced0d57f5c',
      authDomain: 'kempt-depot-6m2sj.firebaseapp.com',
      messagingSenderId: '608414345173',
      projectId: 'kempt-depot-6m2sj',
      storageBucket: 'kempt-depot-6m2sj.firebasestorage.app',
      firestoreDatabaseId: 'math-island-db',
    };

    const FB_VERSION = '11.0.2';
    const FB_CDN = `https://www.gstatic.com/firebasejs/${FB_VERSION}`;

    let app = null;
    let auth = null;
    let db = null;
    let sdk = null;
    let initPromise = null;
    let unsubAuth = null;
    const pushTimers = new Map();

    function _notify() {
      if (typeof window.onCloudSyncChange === 'function') {
        try { window.onCloudSyncChange(); } catch (e) {}
      }
    }

    function _getNormalizedUrl() {
      try {
        const u = new URL(window.location.href);
        if (u.hostname === '127.0.0.1') u.hostname = 'localhost';
        return u.toString();
      } catch (e) {
        return '';
      }
    }

    function _buildAuthInfo() {
      const u = auth && auth.currentUser ? auth.currentUser : null;
      return {
        userId: u ? u.uid : null,
        email: u ? u.email : null,
        emailVerified: u ? Boolean(u.emailVerified) : false,
        isAnonymous: u ? Boolean(u.isAnonymous) : false,
        tenantId: u ? u.tenantId || null : null,
        providerInfo: u && Array.isArray(u.providerData)
          ? u.providerData.map(p => ({
              providerId: p.providerId,
              displayName: p.displayName || null,
              email: p.email || null,
              photoUrl: p.photoURL || null
            }))
          : []
      };
    }

    function _handleFirestoreError(err, operationType, path) {
      const info = {
        error: err && err.message ? err.message : String(err),
        code: err && err.code ? err.code : 'unknown',
        operationType,
        path,
        authInfo: _buildAuthInfo()
      };
      if (info.code === 'permission-denied' || String(info.error).toLowerCase().includes('permission')) {
        console.error(JSON.stringify(info));
      }
      cloudSync.lastError = info.error;
      cloudSync.status = 'error';
      _notify();
      return info;
    }

    function _sanitizeForCloud(profile, uid) {
      const rawNick = String(profile.nickname || '').trim();
      const nickname = (rawNick || 'Mage').slice(0, 24);
      const pin = String(profile.pin || '').replace(/\D/g, '').slice(0, 8);
      const grade = Math.min(6, Math.max(2, Math.round(Number(profile.grade) || 3)));
      const avatarId = String(profile.avatarId || 'mage').slice(0, 32);
      const id = String(profile.id || '').slice(0, 64);

      const dataObj = (profile.data && typeof profile.data === 'object') ? profile.data : {};
      let dataJson = JSON.stringify(dataObj);
      if (dataJson.length > 59000) {
        const trimmed = Object.assign({}, dataObj, {
          wrongBank: Array.isArray(dataObj.wrongBank) ? dataObj.wrongBank.slice(0, 10) : [],
          stats: {}
        });
        dataJson = JSON.stringify(trimmed);
      }
      if (dataJson.length > 59000) {
        dataJson = JSON.stringify(typeof normalizeSaveData === 'function' ? normalizeSaveData({}) : {});
      }

      return {
        ownerId: uid,
        id,
        nickname,
        avatarId,
        grade,
        pin,
        dataJson,
        updatedAt: sdk.serverTimestamp()
      };
    }

    async function _upsertUserDoc(user) {
      if (!db || !sdk || !user) return;
      const userPath = `users/${user.uid}`;
      try {
        await sdk.setDoc(sdk.doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || '',
          updatedAt: sdk.serverTimestamp()
        }, { merge: true });
      } catch (err) {
        _handleFirestoreError(err, 'write', userPath);
      }
    }

    async function _pullAndMergeProfiles(user) {
      if (!db || !sdk || !user) return { cloudCount: 0, cloudIds: new Set() };
      if (typeof accountStore === 'undefined' || !accountStore) return { cloudCount: 0, cloudIds: new Set() };
      const colPath = `users/${user.uid}/profiles`;
      cloudSync.status = 'syncing';
      cloudSync.lastError = null;
      _notify();

      const cloudIds = new Set();
      try {
        const snap = await sdk.getDocs(sdk.collection(db, 'users', user.uid, 'profiles'));
        let changed = false;
        let activeUpdated = false;
        let activeRemoved = false;

        snap.forEach((docSnap) => {
          const d = docSnap.data();
          if (!d || typeof d !== 'object') return;
          const id = String(d.id || docSnap.id || '').trim();
          if (!id) return;
          cloudIds.add(id);

          let parsedData = null;
          try {
            if (typeof d.dataJson === 'string' && d.dataJson.length > 0) {
              parsedData = JSON.parse(d.dataJson);
            }
          } catch (e) {
            return;
          }
          if (!parsedData || typeof parsedData !== 'object') return;

          const cloudUpdatedAt = d.updatedAt && typeof d.updatedAt.toMillis === 'function'
            ? d.updatedAt.toMillis()
            : (Number(d.updatedAt) || 0);

          const safeData = typeof normalizeSaveData === 'function' ? normalizeSaveData(parsedData) : parsedData;
          const nick = String(d.nickname || safeData.nickname || '').trim().slice(0, 12);
          const grade = Math.min(6, Math.max(2, Math.round(Number(d.grade || safeData.grade || 3))));
          safeData.nickname = nick;
          safeData.grade = grade;

          const existing = accountStore.profiles.find(p => p.id === id);
          if (existing) {
            const localTime = Number(existing.lastPlayedAt) || 0;
            if (cloudUpdatedAt > localTime) {
              existing.nickname = nick;
              existing.avatarId = typeof _validAvatarId === 'function' ? _validAvatarId(d.avatarId) : (d.avatarId || existing.avatarId);
              existing.grade = grade;
              existing.pin = String(d.pin || '').replace(/\D/g, '').slice(0, 4);
              existing.lastPlayedAt = cloudUpdatedAt;
              existing.data = safeData;
              if (existing.id === accountStore.activeProfileId) {
                saveData = existing.data;
                if (typeof mathGen !== 'undefined' && mathGen) mathGen.grade = saveData.grade || 3;
                activeUpdated = true;
              }
              changed = true;
            }
          } else if (accountStore.profiles.length < (typeof MAX_PROFILES === 'number' ? MAX_PROFILES : 10)) {
            const created = typeof _makeProfileRecord === 'function'
              ? _makeProfileRecord({
                  id,
                  nickname: nick,
                  avatarId: d.avatarId || 'mage',
                  grade,
                  pin: d.pin || '',
                  createdAt: cloudUpdatedAt || Date.now(),
                  lastPlayedAt: cloudUpdatedAt || Date.now()
                }, safeData)
              : {
                  id,
                  nickname: nick,
                  avatarId: d.avatarId || 'mage',
                  grade,
                  pin: String(d.pin || '').replace(/\D/g, '').slice(0, 4),
                  createdAt: cloudUpdatedAt || Date.now(),
                  lastPlayedAt: cloudUpdatedAt || Date.now(),
                  data: safeData
                };
            accountStore.profiles.push(created);
            changed = true;
          }
        });

        if (cloudIds.size > 0) {
          const kept = accountStore.profiles.filter((p) => {
            const keep = cloudIds.has(p.id) || p._explicitlyCreated === true;
            if (!keep && p.id === accountStore.activeProfileId) {
              activeRemoved = true;
            }
            return keep;
          });
          if (kept.length !== accountStore.profiles.length && kept.length > 0) {
            accountStore.profiles = kept;
            changed = true;
          }
          if (activeRemoved && accountStore.profiles.length > 0) {
            const cloudProfiles = accountStore.profiles.filter(p => cloudIds.has(p.id));
            const candidates = cloudProfiles.length > 0 ? cloudProfiles : accountStore.profiles;
            candidates.sort((a, b) => (Number(b.lastPlayedAt) || 0) - (Number(a.lastPlayedAt) || 0));
            const active = candidates[0];
            accountStore.activeProfileId = active.id;
            saveData = active.data;
            if (typeof mathGen !== 'undefined' && mathGen) {
              mathGen.grade = saveData.grade || 3;
              mathGen.streak = 0;
            }
            activeUpdated = true;
            changed = true;
          }
        }

        if (changed) {
          if (typeof _writeAccountStore === 'function') _writeAccountStore();
          else if (typeof persistPrefs === 'function') persistPrefs();
          if (activeUpdated) {
            if (typeof applyLanguageUI === 'function') applyLanguageUI();
            if (typeof updateHUD === 'function') updateHUD();
            if (activeRemoved && typeof initWorld === 'function') {
              initWorld(saveData.worldId || 'sky', false);
            }
          }
        }

        cloudSync.status = 'synced';
        _notify();
        return { cloudCount: cloudIds.size, cloudIds };
      } catch (err) {
        _handleFirestoreError(err, 'list', colPath);
        return { cloudCount: 0, cloudIds };
      }
    }

    async function _writeCloudProfile(profile) {
      if (!auth || !auth.currentUser || !db || !sdk || !profile || !profile.id) return false;
      const uid = auth.currentUser.uid;
      const path = `users/${uid}/profiles/${profile.id}`;
      try {
        const payload = _sanitizeForCloud(profile, uid);
        await sdk.setDoc(sdk.doc(db, 'users', uid, 'profiles', profile.id), payload, { merge: true });
        if (profile._explicitlyCreated) profile._explicitlyCreated = false;
        return true;
      } catch (err) {
        _handleFirestoreError(err, 'write', path);
        return false;
      }
    }

    const cloudSync = {
      user: null,
      status: 'idle',
      lastError: null,
      fallbackUrl: '',

      init() {
        if (initPromise) return initPromise;
        initPromise = (async () => {
          if (typeof navigator !== 'undefined' && navigator.onLine === false) {
            cloudSync.status = 'offline';
            _notify();
            return false;
          }
          try {
            const [appMod, authMod, fsMod] = await Promise.all([
              import(`${FB_CDN}/firebase-app.js`),
              import(`${FB_CDN}/firebase-auth.js`),
              import(`${FB_CDN}/firebase-firestore.js`)
            ]);
            sdk = Object.assign({}, appMod, authMod, fsMod);
            app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
            auth = authMod.getAuth(app);
            db = fsMod.getFirestore(app, FIREBASE_CONFIG.firestoreDatabaseId);
            cloudSync.status = 'ready';

            if (!unsubAuth) {
              unsubAuth = authMod.onAuthStateChanged(auth, async (user) => {
                cloudSync.user = user || null;
                if (user) {
                  await _upsertUserDoc(user);
                  const pullInfo = await _pullAndMergeProfiles(user);
                  await cloudSync.pushAllProfiles(pullInfo);
                } else {
                  cloudSync.status = 'ready';
                  _notify();
                }
              });
            }
            _notify();
            return true;
          } catch (e) {
            // Offline or CDN blocked — degrade silently with zero console errors
            cloudSync.status = 'offline';
            cloudSync.lastError = null;
            _notify();
            return false;
          }
        })();
        return initPromise;
      },

      async signInGoogle() {
        cloudSync.lastError = null;
        const normalizedUrl = _getNormalizedUrl();

        // Embedded iframe cannot reliably run Google OAuth popups
        let inIframe = false;
        try { inIframe = window.self !== window.top; } catch (e) { inIframe = true; }
        if (inIframe) {
          cloudSync.fallbackUrl = normalizedUrl;
          cloudSync.status = 'ready';
          _notify();
          return { ok: false, fallbackUrl: normalizedUrl, reason: 'iframe' };
        }

        // Normalize 127.0.0.1 -> localhost before popup sign-in
        try {
          if (window.location.hostname === '127.0.0.1' && normalizedUrl) {
            cloudSync.fallbackUrl = normalizedUrl;
            window.location.replace(normalizedUrl);
            return { ok: false, fallbackUrl: normalizedUrl, reason: 'redirect-localhost' };
          }
        } catch (e) {}

        const ok = await cloudSync.init();
        if (!ok || !auth || !sdk) {
          cloudSync.status = 'offline';
          _notify();
          return { ok: false, reason: 'offline' };
        }

        try {
          cloudSync.status = 'syncing';
          _notify();
          const provider = new sdk.GoogleAuthProvider();
          const res = await sdk.signInWithPopup(auth, provider);
          cloudSync.user = res.user || null;
          cloudSync.fallbackUrl = '';
          if (res.user) {
            await _upsertUserDoc(res.user);
            const pullInfo = await _pullAndMergeProfiles(res.user);
            await cloudSync.pushAllProfiles(pullInfo);
          }
          _notify();
          return { ok: true, user: res.user };
        } catch (err) {
          const code = err && err.code ? err.code : '';
          if (
            code === 'auth/popup-blocked' ||
            code === 'auth/popup-closed-by-user' ||
            code === 'auth/cancelled-popup-request' ||
            code === 'auth/unauthorized-domain'
          ) {
            cloudSync.fallbackUrl = normalizedUrl;
            cloudSync.status = 'ready';
            cloudSync.lastError = code;
            _notify();
            return { ok: false, fallbackUrl: normalizedUrl, reason: code };
          }
          cloudSync.status = 'error';
          cloudSync.lastError = err && err.message ? err.message : String(err);
          _notify();
          return { ok: false, error: cloudSync.lastError };
        }
      },

      async signOutGoogle() {
        for (const timer of pushTimers.values()) clearTimeout(timer);
        pushTimers.clear();
        if (auth && sdk) {
          try { await sdk.signOut(auth); } catch (e) {}
        }
        cloudSync.user = null;
        cloudSync.lastError = null;
        cloudSync.status = db ? 'ready' : 'offline';
        if (typeof resetToFreshGuestStore === 'function') resetToFreshGuestStore();
        _notify();
      },

      schedulePush(profile) {
        if (!profile || !profile.id) return;
        if (!auth || !auth.currentUser || !db || !sdk) return;
        if (pushTimers.has(profile.id)) clearTimeout(pushTimers.get(profile.id));
        const id = profile.id;
        const timer = setTimeout(async () => {
          pushTimers.delete(id);
          if (!auth || !auth.currentUser) return;
          const latest = (typeof getProfiles === 'function' ? getProfiles().find(p => p.id === id) : null) || profile;
          cloudSync.status = 'syncing';
          _notify();
          const ok = await _writeCloudProfile(latest);
          if (ok) {
            cloudSync.status = 'synced';
            cloudSync.lastError = null;
            _notify();
          }
        }, 1200);
        pushTimers.set(id, timer);
      },

      async pushAllProfiles(pullInfo = null) {
        if (!auth || !auth.currentUser || !db || !sdk) return false;
        const all = typeof getProfiles === 'function' ? getProfiles() : [];
        const cloudCount = pullInfo && typeof pullInfo.cloudCount === 'number' ? pullInfo.cloudCount : 0;
        const cloudIds = pullInfo && pullInfo.cloudIds instanceof Set ? pullInfo.cloudIds : null;
        const list = cloudCount > 0
          ? all.filter(p => (cloudIds && cloudIds.has(p.id)) || p._explicitlyCreated === true)
          : all;
        if (!list.length) return true;
        cloudSync.status = 'syncing';
        _notify();
        const results = await Promise.allSettled(list.map(p => _writeCloudProfile(p)));
        const anyFailed = results.some(r => r.status !== 'fulfilled' || r.value === false);
        if (!anyFailed) {
          cloudSync.status = 'synced';
          cloudSync.lastError = null;
          _notify();
        }
        return !anyFailed;
      },

      async deleteCloudProfile(profileId) {
        if (!profileId || !auth || !auth.currentUser || !db || !sdk) return false;
        if (pushTimers.has(profileId)) {
          clearTimeout(pushTimers.get(profileId));
          pushTimers.delete(profileId);
        }
        const path = `users/${auth.currentUser.uid}/profiles/${profileId}`;
        try {
          await sdk.deleteDoc(sdk.doc(db, 'users', auth.currentUser.uid, 'profiles', profileId));
          return true;
        } catch (err) {
          _handleFirestoreError(err, 'delete', path);
          return false;
        }
      }
    };

    window.cloudSync = cloudSync;

    // Non-blocking auto-init on load (silent if offline)
    if (typeof window !== 'undefined') {
      setTimeout(() => { cloudSync.init(); }, 0);
    }
  })();
