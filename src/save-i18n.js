  // =========================================================================
  // 1. PERSISTENT MULTI-ACCOUNT SAVE DATA, 11 WORLDS & BILINGUAL I18N
  // =========================================================================
  const ACCOUNTS_KEY = 'math_island_3d_accounts_v1';
  const LEGACY_SAVE_KEY = 'math_island_3d_v6_save';
  const MAX_PROFILES = 10;

  const PROFILE_AVATARS = [
    { id: 'eirin',   icon: '🪄', labelZh: '艾琳',   labelEn: 'Eirin',   portraitId: 'eirin',   price: 1600, currency: 'coins' },
    { id: 'zixuan',  icon: '🗡️', labelZh: '子軒',   labelEn: 'Zixuan',  portraitId: 'zixuan',  price: 1800, currency: 'coins' },
    { id: 'qingxue', icon: '❄️', labelZh: '晴雪',   labelEn: 'Qingxue', portraitId: 'qingxue', price: 2800, currency: 'coins' },
    { id: 'yaoxing', icon: '🌟', labelZh: '耀星',   labelEn: 'Yaoxing', portraitId: 'yaoxing', price: 2500, currency: 'coins' },
    { id: 'hailan',  icon: '🌊', labelZh: '海藍',   labelEn: 'Hailan',  portraitId: 'hailan',  price: 2000, currency: 'coins' },
    { id: 'yuchen',  icon: '🧭', labelZh: '羽晨',   labelEn: 'Yuchen',  portraitId: 'yuchen',  price: 2200, currency: 'coins' },
    { id: 'fairy',   icon: '🧚', labelZh: '小精靈', labelEn: 'Fairy',   portraitId: 'fairy',   price: 3500, currency: 'coins' },
    { id: 'mage',    icon: '🧙', labelZh: '小法師', labelEn: 'Mage',    portraitId: 'mage',    price: 0,    currency: 'coins', starter: true }
  ];

  const defaultDaily = () => ({ date: new Date().toDateString(), fastCasts: 0, puzzles: 0, minigames: 0, rewardClaimed: false });
  const defaultSave = () => ({
    lang: 'zh', grade: 3, coins: 30, gems: 0, worldId: 'sky',
    nickname: '',
    equippedHat: 'blue', equippedWand: 'ice', equippedTrail: 'none',
    ownedHats: ['none', 'blue'], ownedWands: ['ice'], ownedTrails: ['none'],
    ownedChars: ['mage'],
    claimedChests: {}, clearedAltars: {}, clearedStages: {},
    stageStars: {},
    zenMode: false,
    bgmEnabled: true,
    loginStreak: 0,
    lastLoginDate: '',
    dailyBonusClaimed: false,
    dailyClaimedIds: [],
    equippedPet: 'none',
    ownedPets: {},
    stickers: {},
    npcAffinity: {},
    guestNudgeShown: false,
    badges: [], bestiary: {}, wrongBank: [], stats: {},
    daily: defaultDaily()
  });

  function _clampNum(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function _genProfileId() {
    return 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function _validAvatarId(avatarId) {
    return PROFILE_AVATARS.some(a => a.id === avatarId) ? avatarId : 'mage';
  }

  function _normalizePin(pin) {
    return String(pin == null ? '' : pin).replace(/\D/g, '').slice(0, 4);
  }

  function normalizeSaveData(raw) {
    const base = defaultSave();
    const src = (raw && typeof raw === 'object') ? raw : {};
    const out = Object.assign(base, src);
    out.lang = out.lang === 'en' ? 'en' : 'zh';
    out.grade = Math.round(_clampNum(out.grade, 2, 6, 3));
    out.coins = Math.round(_clampNum(out.coins, 0, 9999999, 30));
    out.gems = Math.round(_clampNum(out.gems, 0, 999999, 0));
    out.worldId = typeof out.worldId === 'string' && out.worldId ? out.worldId : 'sky';
    out.nickname = typeof out.nickname === 'string' ? out.nickname.trim().slice(0, 12) : '';
    out.equippedHat = typeof out.equippedHat === 'string' && out.equippedHat ? out.equippedHat : 'blue';
    out.equippedWand = typeof out.equippedWand === 'string' && out.equippedWand ? out.equippedWand : 'ice';
    out.equippedTrail = typeof out.equippedTrail === 'string' && out.equippedTrail ? out.equippedTrail : 'none';
    out.ownedHats = Array.isArray(out.ownedHats) ? out.ownedHats.filter(x => typeof x === 'string') : ['none', 'blue'];
    if (!out.ownedHats.includes('blue')) out.ownedHats.unshift('blue');
    if (!out.ownedHats.includes('none')) out.ownedHats.unshift('none');
    out.ownedWands = Array.isArray(out.ownedWands) ? out.ownedWands.filter(x => typeof x === 'string') : ['ice'];
    if (!out.ownedWands.includes('ice')) out.ownedWands.unshift('ice');
    out.ownedTrails = Array.isArray(out.ownedTrails) ? out.ownedTrails.filter(x => typeof x === 'string') : ['none'];
    if (!out.ownedTrails.includes('none')) out.ownedTrails.unshift('none');
    const validCharIds = new Set(PROFILE_AVATARS.map(a => a.id));
    out.ownedChars = Array.isArray(out.ownedChars)
      ? Array.from(new Set(out.ownedChars.filter(x => typeof x === 'string' && validCharIds.has(x))))
      : ['mage'];
    if (!out.ownedChars.includes('mage')) out.ownedChars.unshift('mage');
    out.claimedChests = (out.claimedChests && typeof out.claimedChests === 'object' && !Array.isArray(out.claimedChests)) ? out.claimedChests : {};
    out.clearedAltars = (out.clearedAltars && typeof out.clearedAltars === 'object' && !Array.isArray(out.clearedAltars)) ? out.clearedAltars : {};
    out.clearedStages = (out.clearedStages && typeof out.clearedStages === 'object' && !Array.isArray(out.clearedStages)) ? out.clearedStages : {};
    const cleanStars = {};
    if (out.stageStars && typeof out.stageStars === 'object' && !Array.isArray(out.stageStars)) {
      Object.keys(out.stageStars).forEach(k => {
        cleanStars[k] = Math.round(_clampNum(out.stageStars[k], 0, 3, 0));
      });
    }
    Object.keys(out.clearedStages).forEach(k => {
      if (out.clearedStages[k] && !cleanStars[k]) cleanStars[k] = 1;
    });
    out.stageStars = cleanStars;
    out.zenMode = Boolean(out.zenMode);
    out.bgmEnabled = out.bgmEnabled === undefined ? true : Boolean(out.bgmEnabled);
    out.loginStreak = Math.round(_clampNum(out.loginStreak, 0, 9999, 0));
    out.lastLoginDate = typeof out.lastLoginDate === 'string' ? out.lastLoginDate : '';
    out.dailyBonusClaimed = Boolean(out.dailyBonusClaimed);
    out.dailyClaimedIds = Array.isArray(out.dailyClaimedIds) ? Array.from(new Set(out.dailyClaimedIds.filter(x => typeof x === 'string'))) : [];
    out.equippedPet = typeof out.equippedPet === 'string' && out.equippedPet ? out.equippedPet : 'none';
    const cleanPets = {};
    if (out.ownedPets && typeof out.ownedPets === 'object' && !Array.isArray(out.ownedPets)) {
      Object.keys(out.ownedPets).forEach(k => {
        const p = out.ownedPets[k];
        if (p && typeof p === 'object') {
          const xp = Math.round(_clampNum(p.xp, 0, 99999, 0));
          cleanPets[k] = { xp, stage: getPetStage(xp) };
        }
      });
    }
    out.ownedPets = cleanPets;
    if (out.equippedPet !== 'none' && !out.ownedPets[out.equippedPet]) out.equippedPet = 'none';
    out.stickers = (out.stickers && typeof out.stickers === 'object' && !Array.isArray(out.stickers)) ? out.stickers : {};
    out.npcAffinity = (out.npcAffinity && typeof out.npcAffinity === 'object' && !Array.isArray(out.npcAffinity)) ? out.npcAffinity : {};
    out.guestNudgeShown = Boolean(out.guestNudgeShown);
    out.badges = Array.isArray(out.badges) ? Array.from(new Set(out.badges.filter(x => typeof x === 'string'))) : [];
    out.bestiary = (out.bestiary && typeof out.bestiary === 'object' && !Array.isArray(out.bestiary)) ? out.bestiary : {};
    out.wrongBank = Array.isArray(out.wrongBank) ? out.wrongBank.slice(0, 20) : [];
    out.stats = (out.stats && typeof out.stats === 'object' && !Array.isArray(out.stats)) ? out.stats : {};
    const today = new Date().toDateString();
    if (!out.daily || typeof out.daily !== 'object' || out.daily.date !== today) {
      out.daily = defaultDaily();
      out.dailyBonusClaimed = false;
      out.dailyClaimedIds = [];
    } else {
      out.daily = {
        date: today,
        fastCasts: Math.round(_clampNum(out.daily.fastCasts, 0, 9999, 0)),
        puzzles: Math.round(_clampNum(out.daily.puzzles, 0, 9999, 0)),
        minigames: Math.round(_clampNum(out.daily.minigames, 0, 9999, 0)),
        rewardClaimed: Boolean(out.daily.rewardClaimed)
      };
    }
    return out;
  }

  function isCharOwned(charId, data = saveData) {
    if (charId === 'mage') return true;
    return Boolean(data && Array.isArray(data.ownedChars) && data.ownedChars.includes(charId));
  }

  function unlockChar(charId) {
    const avatar = PROFILE_AVATARS.find(a => a.id === charId);
    if (!avatar) return { ok: false, reason: 'not_found' };
    if (isCharOwned(charId, saveData)) return { ok: false, reason: 'already_owned' };
    const price = Number(avatar.price) || 0;
    const currency = avatar.currency === 'gems' ? 'gems' : 'coins';
    if (currency === 'gems') {
      if ((Number(saveData.gems) || 0) < price) return { ok: false, reason: 'insufficient_gems' };
      saveData.gems = (Number(saveData.gems) || 0) - price;
    } else {
      if ((Number(saveData.coins) || 0) < price) return { ok: false, reason: 'insufficient_coins' };
      saveData.coins = (Number(saveData.coins) || 0) - price;
    }
    if (!Array.isArray(saveData.ownedChars)) saveData.ownedChars = ['mage'];
    if (!saveData.ownedChars.includes('mage')) saveData.ownedChars.unshift('mage');
    if (!saveData.ownedChars.includes(charId)) saveData.ownedChars.push(charId);
    const active = getActiveProfile();
    if (active) active.avatarId = charId;
    persistSave();
    return { ok: true };
  }

  function _makeProfileRecord(opts = {}, dataOverride = null) {
    const now = Date.now();
    const data = normalizeSaveData(dataOverride || {});
    const nickname = String(opts.nickname != null ? opts.nickname : data.nickname).trim().slice(0, 12);
    const grade = Math.round(_clampNum(opts.grade != null ? opts.grade : data.grade, 2, 6, 3));
    const validAv = _validAvatarId(opts.avatarId);
    const avatarId = isCharOwned(validAv, data) ? validAv : 'mage';
    data.nickname = nickname;
    data.grade = grade;
    return {
      id: (typeof opts.id === 'string' && opts.id.trim()) ? opts.id.trim() : _genProfileId(),
      nickname,
      avatarId,
      grade,
      pin: _normalizePin(opts.pin),
      createdAt: Number.isFinite(Number(opts.createdAt)) ? Number(opts.createdAt) : now,
      lastPlayedAt: Number.isFinite(Number(opts.lastPlayedAt)) ? Number(opts.lastPlayedAt) : now,
      data
    };
  }

  function isCloudSignedIn() {
    return Boolean(typeof window !== 'undefined' && window.cloudSync && window.cloudSync.user);
  }

  function _writeAccountStore() {
    // Guest sessions never persist to localStorage; only Google-signed-in accounts sync via Firestore.
    if (!isCloudSignedIn()) return;
  }

  function _makeFreshGuestStore(keepLang = 'zh') {
    const fresh = _makeProfileRecord({ avatarId: 'mage', grade: 3, nickname: '', pin: '' }, defaultSave());
    fresh.data.lang = keepLang === 'en' ? 'en' : 'zh';
    return {
      version: 1,
      activeProfileId: fresh.id,
      prefs: {
        lang: fresh.data.lang,
        soundMuted: false,
        inputMode: false
      },
      profiles: [fresh]
    };
  }

  function loadAccountStore() {
    // Clear any leftover local guest cache so every guest visit starts completely fresh
    try { localStorage.removeItem(ACCOUNTS_KEY); } catch (e) {}
    return _makeFreshGuestStore('zh');
  }

  const accountStore = loadAccountStore();

  function resetToFreshGuestStore() {
    const lang = (accountStore && accountStore.prefs && accountStore.prefs.lang) || 'zh';
    const fresh = _makeFreshGuestStore(lang);
    accountStore.activeProfileId = fresh.activeProfileId;
    accountStore.prefs = fresh.prefs;
    accountStore.profiles = fresh.profiles;
    saveData = fresh.profiles[0].data;
    try { localStorage.removeItem(ACCOUNTS_KEY); } catch (e) {}
    if (typeof sfx !== 'undefined' && sfx) sfx.enabled = true;
    if (typeof mathGen !== 'undefined' && mathGen) {
      mathGen.grade = saveData.grade || 3;
      mathGen.streak = 0;
    }
    if (typeof applyLanguageUI === 'function') applyLanguageUI();
    if (typeof updateHUD === 'function') updateHUD();
    if (typeof initWorld === 'function') initWorld(saveData.worldId || 'sky', false);
  }

  function getProfiles() {
    return accountStore.profiles;
  }

  function getActiveProfile() {
    let active = accountStore.profiles.find(p => p.id === accountStore.activeProfileId);
    if (!active) {
      if (accountStore.profiles.length === 0) {
        const fresh = _makeProfileRecord({ avatarId: 'mage', grade: 3 }, defaultSave());
        accountStore.profiles.push(fresh);
      }
      active = accountStore.profiles[0];
      accountStore.activeProfileId = active.id;
    }
    return active;
  }

  let saveData = getActiveProfile().data;

  function persistPrefs() {
    _writeAccountStore();
  }

  function persistSave() {
    const active = getActiveProfile();
    saveData = active.data;
    active.lastPlayedAt = Date.now();
    active.nickname = String(saveData.nickname || '').trim().slice(0, 12);
    saveData.nickname = active.nickname;
    active.grade = Math.round(_clampNum(saveData.grade, 2, 6, active.grade || 3));
    saveData.grade = active.grade;
    accountStore.prefs.lang = saveData.lang === 'en' ? 'en' : 'zh';
    _writeAccountStore();
    if (window.cloudSync && typeof window.cloudSync.schedulePush === 'function') {
      window.cloudSync.schedulePush(active);
    }
  }

  function switchProfile(id, reloadWorld = true) {
    const target = accountStore.profiles.find(p => p.id === id);
    if (!target) return null;
    accountStore.activeProfileId = target.id;
    saveData = target.data;
    if (accountStore.prefs && accountStore.prefs.lang) {
      saveData.lang = accountStore.prefs.lang === 'en' ? 'en' : 'zh';
    }
    if (typeof mathGen !== 'undefined' && mathGen) {
      mathGen.grade = saveData.grade || 3;
      mathGen.streak = 0;
    }
    persistSave();
    if (typeof applyLanguageUI === 'function') applyLanguageUI();
    if (typeof updateHUD === 'function') updateHUD();
    if (reloadWorld && typeof initWorld === 'function') {
      initWorld(saveData.worldId || 'sky', false);
    }
    return target;
  }

  function createProfile({ nickname = '', avatarId = 'mage', grade = 3, pin = '' } = {}) {
    if (accountStore.profiles.length >= MAX_PROFILES) return null;
    const data = defaultSave();
    data.lang = accountStore.prefs.lang === 'en' ? 'en' : 'zh';
    const profile = _makeProfileRecord({ nickname, avatarId, grade, pin }, data);
    profile._explicitlyCreated = true;
    accountStore.profiles.push(profile);
    _writeAccountStore();
    if (window.cloudSync && typeof window.cloudSync.schedulePush === 'function') {
      window.cloudSync.schedulePush(profile);
    }
    return profile;
  }

  function updateProfileMeta(id, patch = {}) {
    const profile = accountStore.profiles.find(p => p.id === id);
    if (!profile) return null;
    if (patch.nickname !== undefined) {
      profile.nickname = String(patch.nickname || '').trim().slice(0, 12);
      profile.data.nickname = profile.nickname;
    }
    if (patch.avatarId !== undefined) {
      if (PROFILE_AVATARS.some(a => a.id === patch.avatarId) && isCharOwned(patch.avatarId, profile.data)) {
        profile.avatarId = patch.avatarId;
      }
    }
    if (patch.grade !== undefined) {
      profile.grade = Math.round(_clampNum(patch.grade, 2, 6, profile.grade || 3));
      profile.data.grade = profile.grade;
      if (profile.id === accountStore.activeProfileId && typeof mathGen !== 'undefined' && mathGen) {
        mathGen.grade = profile.grade;
      }
    }
    if (patch.pin !== undefined) {
      profile.pin = _normalizePin(patch.pin);
    }
    profile.lastPlayedAt = Date.now();
    if (profile.id === accountStore.activeProfileId) {
      persistSave();
    } else {
      _writeAccountStore();
      if (window.cloudSync && typeof window.cloudSync.schedulePush === 'function') {
        window.cloudSync.schedulePush(profile);
      }
    }
    return profile;
  }

  function deleteProfile(id) {
    const idx = accountStore.profiles.findIndex(p => p.id === id);
    if (idx === -1) return false;
    const wasActive = accountStore.profiles[idx].id === accountStore.activeProfileId;
    accountStore.profiles.splice(idx, 1);

    if (window.cloudSync && typeof window.cloudSync.deleteCloudProfile === 'function') {
      window.cloudSync.deleteCloudProfile(id);
    }

    if (accountStore.profiles.length === 0) {
      const fresh = _makeProfileRecord({ avatarId: 'mage', grade: 3 }, Object.assign(defaultSave(), {
        lang: accountStore.prefs.lang === 'en' ? 'en' : 'zh'
      }));
      accountStore.profiles.push(fresh);
      accountStore.activeProfileId = fresh.id;
      saveData = fresh.data;
      if (typeof mathGen !== 'undefined' && mathGen) {
        mathGen.grade = saveData.grade || 3;
        mathGen.streak = 0;
      }
      _writeAccountStore();
      if (typeof applyLanguageUI === 'function') applyLanguageUI();
      if (typeof updateHUD === 'function') updateHUD();
      return true;
    }

    if (wasActive) {
      const sorted = accountStore.profiles.slice().sort((a, b) => (b.lastPlayedAt || 0) - (a.lastPlayedAt || 0));
      switchProfile(sorted[0].id, false);
    } else {
      _writeAccountStore();
    }
    return true;
  }

  function _utf8ToBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function _base64UrlToUtf8(b64url) {
    let b64 = String(b64url || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function exportProfileCode(id) {
    const profile = id ? accountStore.profiles.find(p => p.id === id) : getActiveProfile();
    if (!profile) throw new Error('Profile not found.');
    const payload = {
      v: 1,
      nickname: profile.nickname,
      avatarId: profile.avatarId,
      grade: profile.grade,
      data: normalizeSaveData(profile.data)
    };
    return 'MI3D1:' + _utf8ToBase64Url(JSON.stringify(payload));
  }

  function importProfileCode(code) {
    if (accountStore.profiles.length >= MAX_PROFILES) {
      throw new Error(`Maximum of ${MAX_PROFILES} profiles reached.`);
    }
    const raw = String(code || '').trim();
    if (!raw.startsWith('MI3D1:')) {
      throw new Error('Invalid profile code prefix (expected MI3D1:).');
    }
    let parsed;
    try {
      const json = _base64UrlToUtf8(raw.slice(6));
      parsed = JSON.parse(json);
    } catch (e) {
      throw new Error('Profile code is corrupted or cannot be decoded.');
    }
    if (!parsed || typeof parsed !== 'object' || !parsed.data || typeof parsed.data !== 'object') {
      throw new Error('Profile code is missing save data.');
    }
    const safeData = normalizeSaveData(parsed.data);
    const profile = _makeProfileRecord({
      nickname: typeof parsed.nickname === 'string' ? parsed.nickname : safeData.nickname,
      avatarId: parsed.avatarId,
      grade: parsed.grade != null ? parsed.grade : safeData.grade,
      pin: ''
    }, safeData);
    accountStore.profiles.push(profile);
    _writeAccountStore();
    if (window.cloudSync && typeof window.cloudSync.schedulePush === 'function') {
      window.cloudSync.schedulePush(profile);
    }
    return profile;
  }

  const isEN = () => saveData.lang === 'en';
  const L = (zh, en) => isEN() ? en : zh;

  const RANDOM_NICKNAMES = [
    { zh:'星河少年', en:'StarryKai' },
    { zh:'雲朵公主', en:'CloudMina' },
    { zh:'符文騎士', en:'RuneKnight' },
    { zh:'水晶小鹿', en:'CrystalFawn' },
    { zh:'晨曦法師', en:'DawnMage' },
    { zh:'極光旅人', en:'AuroraFox' },
    { zh:'彩虹貓咪', en:'PrismCat' },
    { zh:'時光探險家', en:'TimeScout' },
    { zh:'維港小飛俠', en:'HarborKid' },
    { zh:'太平山星靈', en:'PeakSprite' },
    { zh:'月桂魔導士', en:'LaurelMage' },
    { zh:'海風水手', en:'BreezeMate' },
    { zh:'風車信使', en:'WindCourier' },
    { zh:'冰晶雪兔', en:'FrostBun' },
    { zh:'琥珀小熊', en:'AmberCub' },
    { zh:'銀河柴犬', en:'AstroShiba' },
    { zh:'珍珠人魚', en:'PearlDiver' },
    { zh:'流星弓手', en:'MeteorAce' },
    { zh:'金字塔學者', en:'OasisSage' },
    { zh:'熔岩小龍', en:'EmberDrake' },
    { zh:'天平守護者', en:'ScaleKeeper' },
    { zh:'發條學徒', en:'ClockSpark' },
    { zh:'燈塔小貓', en:'BeaconPaws' },
    { zh:'質數賢者', en:'PrimeSage' },
    { zh:'紫荊花精靈', en:'BauhiniaFae' },
    { zh:'蒲公英旅者', en:'DandyDrift' },
    { zh:'珊瑚小海豹', en:'CoralSeal' },
    { zh:'琥珀貓頭鷹', en:'AmberOwl' },
    { zh:'星塵小狐', en:'StardustFox' },
    { zh:'晴空紙鳶', en:'SkyKite' },
    { zh:'碧波海豚', en:'WaveDolphin' },
    { zh:'琉璃蜻蜓', en:'GlassWing' },
    { zh:'蜜糖小蜂', en:'HoneyBuzz' },
    { zh:'雪松松鼠', en:'CedarNut' },
    { zh:'幻彩蝶使', en:'IrisMoth' },
    { zh:'天狼領航員', en:'SiriusPilot' }
  ];
  function getPlayerName() {
    return saveData.nickname && saveData.nickname.trim() ? saveData.nickname.trim() : L('小魔法師', 'Young Mage');
  }
  function setPlayerNickname(name) {
    saveData.nickname = String(name || '').trim().slice(0, 12);
    persistSave();
    return getPlayerName();
  }
  function rollRandomNickname() {
    const cur = (saveData.nickname || '').trim();
    const pool = RANDOM_NICKNAMES.map(x => isEN() ? x.en : x.zh).filter(n => n !== cur);
    const pick = pool[Math.floor(Math.random() * pool.length)] || (isEN() ? RANDOM_NICKNAMES[0].en : RANDOM_NICKNAMES[0].zh);
    return pick;
  }

  const WORLDS = [
    { id:'sky',       icon:'☁️', zh:'第 1 關：晨曦浮空島',   en:'Stage 1: Sky Meadow',        subZh:'符文石台拼合斷橋',       subEn:'Stepping-Pad Bridge' },
    { id:'pyramid',   icon:'🏜️', zh:'第 2 關：黃金金字塔',   en:'Stage 2: Golden Pyramid',    subZh:'三層攀爬＋魔法彈跳風陣', subEn:'3-Tier Climb + Jump Pads' },
    { id:'lava',      icon:'🌋', zh:'第 3 關：熔岩齒輪要塞', en:'Stage 3: Lava Fortress',     subZh:'火山環島＋旋轉石齒輪',   subEn:'Volcano Ring + Spinning Gears' },
    { id:'ocean',     icon:'🌊', zh:'第 4 關：星辰海底神殿', en:'Stage 4: Sunken Temple',     subZh:'十字神殿＋水母渡輪',     subEn:'Cross Plaza + Jellyfish Ferry' },
    { id:'balance',   icon:'⚖️', zh:'第 5 關：星光天平天空城', en:'Stage 5: Balance Citadel', subZh:'3D 天平配重＋星光彩虹橋', subEn:'3D Balance Scale + Star Bridge' },
    { id:'clockwork', icon:'🕰️', zh:'第 6 關：時光齒輪塔',   en:'Stage 6: Clockwork Spire',   subZh:'雙鐘盤翼樓＋發條鐘樓',   subEn:'Twin Dial Wings + Belfry' },
    { id:'frost',     icon:'❄️', zh:'第 7 關：極光冰晶谷',   en:'Stage 7: Aurora Frost Vale', subZh:'極光冰原＋稜鏡聖殿',     subEn:'Aurora Icefield + Prism Sanctum' },
    { id:'harbor',    icon:'⚓', zh:'第 8 關：星港燈塔灣',   en:'Stage 8: Starlight Harbor',  subZh:'U 型雙碼頭＋海港燈塔',   subEn:'U-Piers + Starlight Lighthouse' },
    { id:'skyline',   icon:'🌬️', zh:'第 9 關：雲頂風車鎮',   en:'Stage 9: Skyline Windmills', subZh:'風車階梯台＋雲端高峰',   subEn:'Windmill Terraces + Summit' },
    { id:'citadel',   icon:'🌌', zh:'第 10 關：星穹質數殿',  en:'Stage 10: Prime Citadel',    subZh:'星象軌道環＋穹頂終極殿', subEn:'Orbital Ring + Grand Dome' },
    { id:'carnival',  icon:'🏮', zh:'第 11 關：星海燈籠祭典', en:'Stage 11: Lantern Carnival', subZh:'玩具工坊＋動態算術門',   subEn:'Toybox Workshop + Math Gates' }
  ];

  const BADGE_CATALOG = [
    { id:'sky_hero', icon:'☁️', zh:'雲端守護者', en:'Sky Guardian', dZh:'淨化第 1 關暗影大法師', dEn:'Purified Stage 1 Shadow Archmage' },
    { id:'pyramid_hero', icon:'🏜️', zh:'金字塔探險家', en:'Pyramid Explorer', dZh:'登頂第 2 關並擊敗獅身人面王', dEn:'Conquered Stage 2 Golden Pyramid' },
    { id:'lava_hero', icon:'🌋', zh:'熔岩征服者', en:'Volcano Champion', dZh:'穿越旋轉齒輪並擊敗炎魔齒輪王', dEn:'Cleared Stage 3 Lava Gear Fortress' },
    { id:'ocean_hero', icon:'🌊', zh:'星海海神徽章', en:'Tidal Master', dZh:'解封第 4 關星辰海底神殿', dEn:'Restored Stage 4 Sunken Temple' },
    { id:'balance_hero', icon:'⚖️', zh:'星平衡守護者', en:'Equilibrium Keeper', dZh:'平衡天平並擊敗平衡星神', dEn:'Balanced the Scale & defeated Equilibrium Astral' },
    { id:'clockwork_hero', icon:'🕰️', zh:'時光校準師', en:'Chrono Calibrator', dZh:'解開第 6 關時光齒輪塔', dEn:'Cleared Stage 6 Clockwork Spire' },
    { id:'frost_hero', icon:'❄️', zh:'極光破冰者', en:'Aurora Breaker', dZh:'征服第 7 關極光冰晶谷', dEn:'Conquered Stage 7 Aurora Frost Vale' },
    { id:'harbor_hero', icon:'⚓', zh:'星港領航員', en:'Harbor Navigator', dZh:'點亮第 8 關星港燈塔灣', dEn:'Lit Stage 8 Starlight Harbor' },
    { id:'skyline_hero', icon:'🌬️', zh:'雲頂風行者', en:'Gale Runner', dZh:'守護第 9 關雲頂風車鎮', dEn:'Cleared Stage 9 Skyline Windmills' },
    { id:'citadel_hero', icon:'🌌', zh:'質數星穹之主', en:'Prime Sovereign', dZh:'通關第 10 關星穹質數殿', dEn:'Mastered Stage 10 Prime Citadel' },
    { id:'carnival_hero', icon:'🏮', zh:'祭典燈籠英雄', en:'Lantern Festival Hero', dZh:'擊敗燈籠小丑王通關第 11 關', dEn:'Defeated Lantern Jester in Stage 11' },
    { id:'toybox_master', icon:'🧸', zh:'玩具工坊大師', en:'Toybox Master', dZh:'集齊第 11 關全部 3 枚祭典印章', dEn:'Collected all 3 stamps in Stage 11' },
    { id:'social_butterfly', icon:'💬', zh:'人氣小旅人', en:'Friendly Traveler', dZh:'與島上夥伴對話認識彼此', dEn:'Chatted with an island companion' },
    { id:'speed_mage', icon:'⚡', zh:'閃電心算師', en:'Lightning Caster', dZh:'單日完成 3 次閃電施法 Bonus', dEn:'Earned 3 Lightning Cast bonuses' },
    { id:'star_runner', icon:'🌟', zh:'3D 星光跑者', en:'3D Star Runner', dZh:'完成 3D 追逐星光賽跑', dEn:'Completed 3D Starlight Sprint' },
    { id:'wrong_slayer', icon:'📖', zh:'錯題剋星', en:'Mistake Master', dZh:'在錯題魔法書克服錯題', dEn:'Cleared a Spellbook review' }
  ];
  function awardBadge(id) {
    if (saveData.badges.includes(id)) return;
    saveData.badges.push(id); persistSave();
    const b = BADGE_CATALOG.find(x => x.id === id);
    if (b) showFairyHint(L(`🏅 獲得成就徽章：【${b.icon} ${b.zh}】！`, `🏅 Badge Unlocked: [${b.icon} ${b.en}]!`), 5.0);
  }

  const SHOP_HATS = [
    { id:'none',          icon:'💇', zh:'保留原髮型', en:'Original Hair',        price:0,   currency:'coins', color:[0.62,0.72,0.86] },
    { id:'blue',          icon:'🧙', zh:'見習藍星帽', en:'Apprentice Blue Hat',  price:0,   currency:'coins', color:[0.18,0.50,0.88] },
    { id:'fire',          icon:'🔥', zh:'烈焰魔法帽', en:'Flame Wizard Hat',     price:80,  currency:'coins', color:[0.88,0.22,0.18] },
    { id:'forest',        icon:'🍃', zh:'森林精靈帽', en:'Forest Elf Hat',       price:180, currency:'coins', color:[0.16,0.72,0.36] },
    { id:'coral',         icon:'🪸', zh:'深海珊瑚帽', en:'Coral Reef Hat',       price:260, currency:'coins', color:[0.95,0.42,0.56] },
    { id:'royal',         icon:'👑', zh:'黃金法老帽', en:'Golden Pharaoh Crown', price:480, currency:'coins', color:[0.95,0.76,0.15] },
    { id:'scholar_crown', icon:'🎓', zh:'數學王冠',   en:'Scholar Crown',        price:8,   currency:'gems',  color:[1.0,0.86,0.22], requires:{ badge:'wrong_slayer', zh:'需獲得「錯題剋星」徽章', en:'Requires Mistake Master badge' } }
  ];
  const SHOP_WANDS = [
    { id:'ice',        icon:'❄️', zh:'冰晶魔杖',   en:'Ice Crystal Wand',  price:0,   currency:'coins', color:[0.40,0.90,1.0] },
    { id:'sun',        icon:'☀️', zh:'太陽火球杖', en:'Solar Flare Wand',  price:90,  currency:'coins', color:[1.0,0.55,0.15] },
    { id:'pearl',      icon:'🫧', zh:'深海珍珠杖', en:'Ocean Pearl Wand',  price:200, currency:'coins', color:[0.35,1.0,0.82] },
    { id:'thunder',    icon:'⚡', zh:'閃電星光杖', en:'Thunderbolt Wand',  price:320, currency:'coins', color:[1.0,0.92,0.25] },
    { id:'rainbow',    icon:'🌈', zh:'紫晶幻彩杖', en:'Prism Star Wand',   price:560, currency:'coins', color:[0.82,0.42,1.0] },
    { id:'comet_wand', icon:'☄️', zh:'彗星幻杖',   en:'Comet Legend Wand', price:14,  currency:'gems',  color:[0.55,0.96,1.0] }
  ];
  const SHOP_TRAILS = [
    { id:'none',          icon:'🚫', zh:'無特效',   en:'None',               price:0,   currency:'coins', color:[0.55,0.62,0.76] },
    { id:'rainbow_trail', icon:'🌈', zh:'彩虹星軌', en:'Rainbow Star Trail', price:320, currency:'coins', color:[1.0,0.52,0.82] },
    { id:'frost_aura',    icon:'❄️', zh:'冰晶雪花', en:'Frost Aura',         price:380, currency:'coins', color:[0.52,0.94,1.0] },
    { id:'phoenix_wings', icon:'🔥', zh:'鳳凰光翼', en:'Phoenix Wings',      price:8,   currency:'gems',  color:[1.0,0.48,0.18] },
    { id:'lantern_cape',  icon:'🏮', zh:'燈籠披風', en:'Lantern Cape',       price:10,  currency:'gems',  color:[0.96,0.26,0.34], requires:{ minBadges:5, zh:'需收集 5 枚徽章', en:'Requires 5 badges' } },
    { id:'astral_halo',   icon:'✨', zh:'星穹光環', en:'Astral Halo',        price:12,  currency:'gems',  color:[1.0,0.90,0.32] }
  ];

  // Deterministic math pets (zero gacha, zero starvation)
  // Stages: 0 = Egg (0–2 XP), 1 = Baby (3–9 XP), 2 = Radiant (10+ XP)
  const PET_CATALOG = [
    {
      id:'slime', icon:'🫧', zh:'寶石史萊姆', en:'Gem Slime',
      price:120, currency:'coins', color:[0.38,0.92,0.78],
      bonusZh:'+10% 🪙', bonusEn:'+10% 🪙',
      stageIcons:['🥚','🫧','💎'],
      stageZh:['蛋','幼體','光輝'], stageEn:['Egg','Baby','Radiant']
    },
    {
      id:'cloud_fox', icon:'🦊', zh:'雲朵小狐', en:'Cloud Fox',
      price:220, currency:'coins', color:[0.98,0.82,0.56],
      bonusZh:'提示更易見', bonusEn:'Clearer Hints',
      stageIcons:['🥚','🦊','🌟'],
      stageZh:['蛋','幼體','光輝'], stageEn:['Egg','Baby','Radiant']
    },
    {
      id:'turtle', icon:'🐢', zh:'潮汐小龜', en:'Tide Turtle',
      price:4, currency:'gems', color:[0.30,0.80,0.95],
      bonusZh:'+4s 思考時間', bonusEn:'+4s Think Time',
      stageIcons:['🥚','🐢','🌊'],
      stageZh:['蛋','幼體','光輝'], stageEn:['Egg','Baby','Radiant']
    },
    {
      id:'lantern_dragon', icon:'🐉', zh:'燈籠幼龍', en:'Lantern Dragon',
      price:8, currency:'gems', color:[1.0,0.48,0.30],
      bonusZh:'Fever 更耐燒', bonusEn:'Longer Fever',
      stageIcons:['🥚','🐲','✨'],
      stageZh:['蛋','幼體','光輝'], stageEn:['Egg','Baby','Radiant']
    }
  ];

  const STICKER_CATALOG = [
    { id:'sticker_sky',       worldId:'sky',       icon:'☁️', zh:'雲端紙鶴貼紙',   en:'Sky Crane Sticker' },
    { id:'sticker_pyramid',   worldId:'pyramid',   icon:'🏜️', zh:'太陽甲蟲貼紙',   en:'Sun Scarab Sticker' },
    { id:'sticker_lava',      worldId:'lava',      icon:'🌋', zh:'熔岩火花貼紙',   en:'Magma Spark Sticker' },
    { id:'sticker_ocean',     worldId:'ocean',     icon:'🐚', zh:'珍珠貝殼貼紙',   en:'Pearl Shell Sticker' },
    { id:'sticker_balance',   worldId:'balance',   icon:'⚖️', zh:'星秤羽毛貼紙',   en:'Feather Scale Sticker' },
    { id:'sticker_clockwork', worldId:'clockwork', icon:'🕰️', zh:'金幣齒輪貼紙',   en:'Brass Gear Sticker' },
    { id:'sticker_frost',     worldId:'frost',     icon:'❄️', zh:'極光冰花貼紙',   en:'Aurora Crystal Sticker' },
    { id:'sticker_harbor',    worldId:'harbor',    icon:'⚓', zh:'燈塔船票貼紙',   en:'Harbor Ticket Sticker' },
    { id:'sticker_skyline',   worldId:'skyline',   icon:'🌬️', zh:'風車蒲公英貼紙', en:'Windmill Seed Sticker' },
    { id:'sticker_citadel',   worldId:'citadel',   icon:'🌌', zh:'質數星盤貼紙',   en:'Prime Astrolabe Sticker' },
    { id:'sticker_carnival',  worldId:'carnival',  icon:'🏮', zh:'祭典狐面貼紙',   en:'Festival Mask Sticker' },
    { id:'streak_7',          worldId:'daily',     icon:'🏆', zh:'七日打卡金貼紙', en:'7-Day Streak Sticker' }
  ];

  function getPetStage(xp) {
    const n = Number(xp) || 0;
    if (n >= 10) return 2;
    if (n >= 3) return 1;
    return 0;
  }

  function recordPetXp(amount = 1) {
    const petId = saveData && saveData.equippedPet ? saveData.equippedPet : 'none';
    if (!petId || petId === 'none') return { evolved: false, petId: 'none', stage: 0 };
    if (!saveData.ownedPets || typeof saveData.ownedPets !== 'object') saveData.ownedPets = {};
    if (!saveData.ownedPets[petId]) return { evolved: false, petId, stage: 0 };
    const pet = saveData.ownedPets[petId];
    const prevStage = getPetStage(pet.xp || 0);
    pet.xp = Math.max(0, (Number(pet.xp) || 0) + Math.max(0, Math.round(Number(amount) || 0)));
    const nextStage = getPetStage(pet.xp);
    pet.stage = nextStage;
    const evolved = nextStage > prevStage;
    persistSave();
    return { evolved, petId, stage: nextStage };
  }

  function updateLoginStreak() {
    if (!saveData) return 0;
    const today = new Date();
    const todayKey = today.toDateString();
    if (saveData.lastLoginDate === todayKey) return saveData.loginStreak || 1;
    const yesterday = new Date(today.getTime() - 86400000).toDateString();
    if (saveData.lastLoginDate === yesterday) {
      saveData.loginStreak = (Number(saveData.loginStreak) || 0) + 1;
    } else {
      saveData.loginStreak = 1;
    }
    saveData.lastLoginDate = todayKey;
    saveData.dailyBonusClaimed = false;
    saveData.dailyClaimedIds = [];
    if (saveData.loginStreak >= 7) {
      if (!saveData.stickers || typeof saveData.stickers !== 'object') saveData.stickers = {};
      saveData.stickers.streak_7 = true;
    }
    persistSave();
    return saveData.loginStreak;
  }

  function isShopItemUnlocked(item) {
    if (!item || !item.requires) return true;
    const badges = Array.isArray(saveData && saveData.badges) ? saveData.badges : [];
    if (item.requires.badge && !badges.includes(item.requires.badge)) return false;
    if (typeof item.requires.minBadges === 'number' && badges.length < item.requires.minBadges) return false;
    return true;
  }

