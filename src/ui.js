  // =========================================================================
  // 9. HUD, QUESTS & ENCOUNTERS
  // =========================================================================
  const uiPlayer=document.getElementById('hud-player'), uiBtnHome=document.getElementById('btn-home'),
        uiHearts=document.getElementById('hud-hearts'), uiCoins=document.getElementById('hud-coins'),
        uiGems=document.getElementById('hud-gems'), uiCombo=document.getElementById('hud-combo'),
        uiQuestTitle=document.getElementById('quest-title'), uiQuestDesc=document.getElementById('quest-desc'),
        uiCombatPanel=document.getElementById('combat-panel'), uiCombatEq=document.getElementById('combat-eq'),
        uiCombatDiag=document.getElementById('combat-diagram'), uiCombatTag=document.getElementById('combat-mode-tag'),
        uiCombatSub=document.getElementById('combat-sub'), uiTimerFill=document.getElementById('timer-fill'),
        uiTimerSec=document.getElementById('timer-sec'), uiAnswerGrid=document.getElementById('answer-grid'),
        uiCombatInlineHint=document.getElementById('combat-inline-hint'), uiNumpadWrap=document.getElementById('numpad-wrap'),
        uiVignette=document.getElementById('bullet-vignette'), uiActionPrompt=document.getElementById('action-prompt');

  function safePlayerName() {
    return typeof getPlayerName === 'function' ? getPlayerName() : ((saveData.nickname && saveData.nickname.trim()) || L('小魔法師', 'Young Mage'));
  }

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  }

  function getPrefsSafe() {
    if (typeof accountStore !== 'undefined' && accountStore && accountStore.prefs) return accountStore.prefs;
    return { lang: saveData.lang || 'zh', soundMuted: typeof sfx !== 'undefined' ? !sfx.enabled : false, inputMode: false };
  }

  function isInputModeOn() {
    return Boolean(getPrefsSafe().inputMode);
  }

  function toggleInputMode() {
    const prefs = getPrefsSafe();
    prefs.inputMode = !prefs.inputMode;
    if (typeof persistPrefs === 'function') persistPrefs();
    return prefs.inputMode;
  }

  function getAvatarList() {
    if (typeof PROFILE_AVATARS !== 'undefined' && Array.isArray(PROFILE_AVATARS) && PROFILE_AVATARS.length) {
      return PROFILE_AVATARS;
    }
    return [
      { id: 'eirin',   icon: '🪄', labelZh: '艾琳',   labelEn: 'Eirin',   portraitId: 'eirin' },
      { id: 'zixuan',  icon: '🗡️', labelZh: '子軒',   labelEn: 'Zixuan',  portraitId: 'zixuan' },
      { id: 'qingxue', icon: '❄️', labelZh: '晴雪',   labelEn: 'Qingxue', portraitId: 'qingxue' },
      { id: 'yaoxing', icon: '🌟', labelZh: '耀星',   labelEn: 'Yaoxing', portraitId: 'yaoxing' },
      { id: 'hailan',  icon: '🌊', labelZh: '海藍',   labelEn: 'Hailan',  portraitId: 'hailan' },
      { id: 'yuchen',  icon: '🧭', labelZh: '羽晨',   labelEn: 'Yuchen',  portraitId: 'yuchen' },
      { id: 'fairy',   icon: '🧚', labelZh: '小精靈', labelEn: 'Fairy',   portraitId: 'fairy' },
      { id: 'mage',    icon: '🧙', labelZh: '小法師', labelEn: 'Mage',    portraitId: 'mage' }
    ];
  }

  function getAvatarMeta(avatarId) {
    const list = getAvatarList();
    return list.find(a => a.id === avatarId) || list[0];
  }

  function isCharUnlockedSafe(charId, data) {
    if (typeof isCharOwned === 'function') return Boolean(isCharOwned(charId, data));
    const av = getAvatarList().find(a => a.id === charId);
    if (av && (av.starter || (av.price || 0) === 0)) return true;
    const d = data || (typeof saveData !== 'undefined' ? saveData : null);
    if (d && Array.isArray(d.ownedChars)) return d.ownedChars.includes(charId);
    return charId === 'mage';
  }

  function getAvatarPortraitHtml(av) {
    if (!av) return '🧙';
    return (typeof NPC_PORTRAITS !== 'undefined' && av.portraitId && NPC_PORTRAITS[av.portraitId])
      ? NPC_PORTRAITS[av.portraitId]
      : av.icon;
  }

  function getProfilesSafe() {
    if (typeof getProfiles === 'function') {
      const list = getProfiles();
      if (Array.isArray(list) && list.length) return list;
    }
    return [{
      id: 'local_default',
      nickname: safePlayerName(),
      avatarId: 'wizard',
      grade: (typeof mathGen !== 'undefined' && mathGen.grade) || saveData.grade || 3,
      pin: '',
      saveData
    }];
  }

  function getActiveProfileSafe() {
    if (typeof getActiveProfile === 'function') {
      const p = getActiveProfile();
      if (p) return p;
    }
    return getProfilesSafe()[0];
  }

  function updateHUD() {
    const pName = safePlayerName();
    const ap = getActiveProfileSafe();
    const av = getAvatarMeta(ap && ap.avatarId);
    if (uiPlayer) {
      uiPlayer.textContent = `${av.icon} ${pName}`;
      uiPlayer.title = L('修改暱稱 / 帳號 / 主選單', 'Profile / Accounts / Menu');
    }
    if (uiBtnHome) uiBtnHome.title = L('主選單', 'Main Menu');
    const menuToggleEl = document.getElementById('btn-menu-toggle');
    if (menuToggleEl) menuToggleEl.textContent = L('☰ 選單', '☰ Menu');
    uiHearts.textContent = '❤️'.repeat(state.hearts) + '🤍'.repeat(Math.max(0, state.maxHearts - state.hearts));
    uiCoins.textContent = saveData.coins; uiGems.textContent = saveData.gems;
    const st = (typeof mathGen !== 'undefined' && typeof mathGen.streak === 'number') ? mathGen.streak : 0;
    state.streak = st;
    const feverOn = st >= 5;
    if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('fever-mode', feverOn);
    uiCombo.textContent = feverOn
      ? L(`🔥 狂熱 x${st} (1.5×🪙)`, `🔥 Fever x${st} (1.5×🪙)`)
      : L(`🔥 連擊 ${st}${st > 0 && st % 3 === 0 ? ' 🌟大招！' : ''}`, `🔥 Combo ${st}${st > 0 && st % 3 === 0 ? ' 🌟ULT!' : ''}`);
    const dPill = document.getElementById('btn-daily-pill');
    if (dPill && saveData.daily) {
      const d = saveData.daily;
      const doneCount = (d.fastCasts >= 3 ? 1 : 0) + (d.puzzles >= 2 ? 1 : 0) + (d.minigames >= 2 ? 1 : 0);
      dPill.textContent = `📅 ${doneCount}/3`;
      dPill.classList.toggle('ready', doneCount >= 3 && !d.rewardClaimed);
    }
    const zBtn = document.getElementById('btn-zen-toggle');
    if (zBtn) {
      const zOn = Boolean(saveData.zenMode);
      zBtn.textContent = zOn ? L('🐢 悠閒：開', '🐢 Zen: ON') : L('🐢 悠閒', '🐢 Zen');
      zBtn.classList.toggle('active', zOn);
    }
    const bBtn = document.getElementById('btn-bgm-toggle');
    if (bBtn) {
      const bOn = saveData.bgmEnabled !== false;
      bBtn.textContent = bOn ? '🎵 BGM' : L('🔇 靜音', '🔇 Muted');
      bBtn.classList.toggle('active', bOn);
    }
  }

  if (uiPlayer) uiPlayer.onclick = () => { sfx.select(); showStartModal(); };
  if (uiBtnHome) uiBtnHome.onclick = () => { sfx.select(); showStartModal(); };

  window.onCloudSyncChange = () => {
    updateHUD();
    const menuToggleEl = document.getElementById('btn-menu-toggle');
    if (menuToggleEl) menuToggleEl.textContent = L('☰ 選單', '☰ Menu');
    const ov = document.getElementById('modal-overlay');
    const mc = document.getElementById('modal-content');
    if (ov && mc && !ov.classList.contains('hidden') && mc.dataset.modal === 'start') {
      showStartModal();
    }
  };

  function updateQuest() {
    const w = state.worldId, doneLocks = state.locks.filter(l=>l.unlocked).length, totalLocks = state.locks.length || 2;
    const bossMaxHp = (state.boss && state.boss.maxHp) || 3;
    if (typeof sfx !== 'undefined' && typeof sfx.setBiome === 'function' && state._lastBgmWorld !== w) {
      state._lastBgmWorld = w;
      sfx.setBiome(w);
    }
    if (state._lastMathWorld !== w) {
      state._lastMathWorld = w;
      if (typeof mathGen !== 'undefined' && mathGen.onStageChanged) mathGen.onStageChanged(w);
    }
    const wIdx = Math.max(0, WORLDS.findIndex(x => x.id === w));
    const wMeta = WORLDS[wIdx] || WORLDS[0];
    const nextMeta = WORLDS[(wIdx + 1) % WORLDS.length];
    if (w === 'sky') {
      if (!state.stageUnlocked) { uiQuestTitle.textContent=L('☁️ 第 1 關：晨曦浮空島','☁️ Stage 1: Sky Meadow'); uiQuestDesc.textContent=L('站上石門前正確數字石台 0.5 秒拼合斷橋！','Stand on the matching number pad (0.5s) to build the bridge!'); }
      else if (state.boss.active) { uiQuestTitle.textContent=L(`☁️ 第 1 關 Boss：暗影大法師 (${state.boss.hp}/${state.boss.maxHp||3})`,`☁️ Stage 1 Boss: Archmage (${state.boss.hp}/${state.boss.maxHp||3})`); uiQuestDesc.textContent=L('過橋擊退暗影怪並破除水晶塔護盾！','Cross the bridge and break the shields at the north tower!'); }
      else { uiQuestTitle.textContent=L('🏆 第 1 關通關！','🏆 Stage 1 Cleared!'); uiQuestDesc.textContent=L('前往第 2 關「🏜️ 黃金金字塔」！','Head to Stage 2: Golden Pyramid!'); }
    } else if (w === 'pyramid') {
      if (doneLocks < totalLocks) { uiQuestTitle.textContent=L(`🏜️ 第 2 關：攀登黃金金字塔 (${doneLocks}/${totalLocks} 方尖碑)`,`🏜️ Stage 2: Golden Pyramid (${doneLocks}/${totalLocks} Obelisks)`); uiQuestDesc.textContent=L('解開方尖碑啟動「🌪️ 魔法彈跳風陣」，一躍登上金字塔頂端！','Unlock Obelisks to power up Wind Jump Pads and leap to the summit!'); }
      else if (state.boss.active) { uiQuestTitle.textContent=L(`🦁 金字塔頂端：獅身人面王 (${state.boss.hp}/${state.boss.maxHp||3})`,`🦁 Summit Boss: Sphinx (${state.boss.hp}/${state.boss.maxHp||3})`); uiQuestDesc.textContent=L('搭上 2 層彈跳風陣登頂挑戰獅身人面算術王！','Ride the Tier 2 Boost Pad to the top and challenge the Sphinx!'); }
      else { uiQuestTitle.textContent=L('🏆 第 2 關通關！','🏆 Stage 2 Cleared!'); uiQuestDesc.textContent=L('前往第 3 關「🌋 熔岩齒輪要塞」！','Head to Stage 3: Lava Fortress!'); }
    } else if (w === 'lava') {
      if (!state.stageUnlocked) { uiQuestTitle.textContent=L(`🌋 第 3 關：熔岩齒輪要塞 (${doneLocks}/${totalLocks} 閥門)`,`🌋 Stage 3: Lava Fortress (${doneLocks}/${totalLocks} Valves)`); uiQuestDesc.textContent=L('踏上左右「旋轉巨型石齒輪」前往兩島打開冷卻閥門！','Ride the spinning Stone Gears to open West & East Cooling Valves!'); }
      else if (state.boss.active) { uiQuestTitle.textContent=L(`🔥 火山核心：炎魔齒輪王 (${state.boss.hp}/${state.boss.maxHp||3})`,`🔥 Core Boss: Inferno King (${state.boss.hp}/${state.boss.maxHp||3})`); uiQuestDesc.textContent=L('黑曜石橋已冷卻！前往北端核心挑戰炎魔齒輪王！','Obsidian bridge cooled! Cross to face the Inferno Gear King!'); }
      else { uiQuestTitle.textContent=L('🏆 第 3 關通關！','🏆 Stage 3 Cleared!'); uiQuestDesc.textContent=L('前往第 4 關「🌊 星辰海底神殿」！','Head to Stage 4: Sunken Temple!'); }
    } else if (w === 'ocean') {
      if (!state.stageUnlocked) { uiQuestTitle.textContent=L(`🌊 第 4 關：十字星辰神殿 (${doneLocks}/${totalLocks} 珊瑚鎖)`,`🌊 Stage 4: Sunken Temple (${doneLocks}/${totalLocks} Crystals)`); uiQuestDesc.textContent=L('探索東西兩翼解開雙珊瑚鎖，召喚漂浮水母渡輪！','Unlock West & East Coral Wings to summon the Jellyfish Ferry!'); }
      else if (state.boss.active) { uiQuestTitle.textContent=L(`🐉 深海祭壇：潮汐海龍王 (${state.boss.hp}/${state.boss.maxHp||3})`,`🐉 Boss: Tidal Leviathan (${state.boss.hp}/${state.boss.maxHp||3})`); uiQuestDesc.textContent=L('搭上發光水母渡輪北上，連破潮汐護盾！','Ride the glowing Jellyfish Ferry north and defeat the Leviathan!'); }
      else { uiQuestTitle.textContent=L('🏆 第 4 關通關！','🏆 Stage 4 Cleared!'); uiQuestDesc.textContent=L('前往第 5 關「⚖️ 星光天平天空城」！','Head to Stage 5: Balance Citadel!'); }
    } else if (w === 'balance') {
      const b = state.balance;
      if (!b.solved) { uiQuestTitle.textContent=L(`⚖️ 第 5 關：星光天平 (${b.current} / ${b.target})`,`⚖️ Stage 5: Balance Scale (${b.current} / ${b.target})`); uiQuestDesc.textContent=L('按 F 拾取發光砝碼放上右盤，讓天平完全平衡！','Press F on glowing weight orbs until both pans balance!'); }
      else if (state.boss.active) { uiQuestTitle.textContent=L(`✨ 星辰聖壇：平衡星神 (${state.boss.hp}/${state.boss.maxHp||3})`,`✨ Boss: Equilibrium Astral (${state.boss.hp}/${state.boss.maxHp||3})`); uiQuestDesc.textContent=L('星光彩虹橋已升起！過橋挑戰平衡星神！','Rainbow Star Bridge raised! Cross to face Equilibrium Astral!'); }
      else { uiQuestTitle.textContent=L(`🏆 第 5 關通關！`,`🏆 Stage 5 Cleared!`); uiQuestDesc.textContent=L(`前往「${nextMeta.icon} ${nextMeta.zh}」！`,`Head to ${nextMeta.icon} ${nextMeta.en}!`); }
    } else if (w === 'carnival') {
      const c = state.carnival;
      if (c && !c.finaleUnlocked) {
        const blockSum = (c.blockSlots || []).reduce((s, sl) => s + (sl.count || 0), 0);
        const finalSum = Math.round((c.cartSum || 0) * (c.cartDiscount || 1));
        const tilePart = (c.stamps && c.stamps.tile) ? '🎯✓ ' : '';
        uiQuestTitle.textContent = L(`🏮 第 11 關：星海燈籠祭典 (${c.stampCount || 0}/2 印章)`, `🏮 Stage 11: Lantern Carnival (${c.stampCount || 0}/2 Stamps)`);
        uiQuestDesc.textContent = L(
          `印章 ${c.stampCount || 0}/2 ｜ ${tilePart}🧱${blockSum}/${c.blockTarget} 🛒$${finalSum}/$${c.cartTarget}`,
          `Stamps ${c.stampCount || 0}/2 | ${tilePart}🧱${blockSum}/${c.blockTarget} 🛒$${finalSum}/$${c.cartTarget}`
        );
      } else if (c && !c.ringsDone) {
        const rd = c.ringDesc ? (isEN() ? (c.ringDesc.en || c.ringDesc) : (c.ringDesc.zh || c.ringDesc)) : '';
        uiQuestTitle.textContent = L(`🌈 星海彩虹跑道：穿過光環 (${c.ringNextIdx || 0}/3)`, `🌈 Rainbow Track: Rings (${c.ringNextIdx || 0}/3)`);
        uiQuestDesc.textContent = L(`🎵 穿過光環 ${c.ringNextIdx || 0}/3 ｜ ${rd}`, `🎵 Fly through rings ${c.ringNextIdx || 0}/3 | ${rd}`);
      } else if (state.boss.active) {
        const maxHp = state.boss.maxHp || 3;
        uiQuestTitle.textContent = L(`🎭 舞台決戰：幻燈戲法師 (${state.boss.hp}/${maxHp})`, `🎭 Finale Boss: Lantern Jester (${state.boss.hp}/${maxHp})`);
        uiQuestDesc.textContent = L(
          `⚡ 門戰：${c ? c.gateStartVal : '?'} → ${c ? c.gateTargetVal : '?'}（Boss HP ${state.boss.hp}/${maxHp}）`,
          `⚡ Gates: ${c ? c.gateStartVal : '?'} → ${c ? c.gateTargetVal : '?'} (Boss HP ${state.boss.hp}/${maxHp})`
        );
      } else {
        uiQuestTitle.textContent = wIdx === WORLDS.length - 1
          ? L(`🏆 全 ${WORLDS.length} 關制霸！`, `🏆 All ${WORLDS.length} Stages Mastered!`)
          : L(`🏆 ${wMeta.zh} 通關！`, `🏆 ${wMeta.en} Cleared!`);
        uiQuestDesc.textContent = wIdx === WORLDS.length - 1
          ? L(`祭典煙花綻放！隨時切換 ${WORLDS.length} 大世界繼續冒險！`, `Fireworks bloom! Replay any of the ${WORLDS.length} worlds anytime!`)
          : L(`前往下一關「${nextMeta.icon} ${nextMeta.zh}」！`, `Head to ${nextMeta.icon} ${nextMeta.en}!`);
      }
    } else {
      if (!state.stageUnlocked && state.locks.length > 0) {
        uiQuestTitle.textContent = `${wMeta.icon} ${isEN()?wMeta.en:wMeta.zh} (${doneLocks}/${totalLocks})`;
        uiQuestDesc.textContent = L(`解開 ${totalLocks} 個魔法機關，啟動通往 Boss 嘅道路！`, `Unlock all ${totalLocks} seals to open the path to the Boss!`);
      } else if (state.boss.active) {
        uiQuestTitle.textContent = `${wMeta.icon} Boss: ${isEN()?state.boss.en:state.boss.zh} (${state.boss.hp}/${bossMaxHp})`;
        uiQuestDesc.textContent = L(`前往聖壇連破 ${bossMaxHp} 層護盾！`, `Head to the sanctum and break all ${bossMaxHp} shields!`);
      } else {
        uiQuestTitle.textContent = wIdx === WORLDS.length - 1
          ? L(`🏆 全 ${WORLDS.length} 關制霸！`, `🏆 All ${WORLDS.length} Stages Mastered!`)
          : L(`🏆 ${wMeta.zh} 通關！`, `🏆 ${wMeta.en} Cleared!`);
        uiQuestDesc.textContent = wIdx === WORLDS.length - 1
          ? L(`隨時切換 ${WORLDS.length} 大世界繼續冒險！`, `Replay any of the ${WORLDS.length} unique worlds anytime!`)
          : L(`前往下一關「${nextMeta.icon} ${nextMeta.zh}」！`, `Head to ${nextMeta.icon} ${nextMeta.en}!`);
      }
    }
  }

  function renderEncounterInput(enc) {
    if (!enc) return;
    const locked = performance.now() < enc.lockUntil;
    if (enc.useNumpad && uiNumpadWrap) {
      uiAnswerGrid.style.display = 'none';
      uiAnswerGrid.innerHTML = '';
      uiAnswerGrid.classList.remove('locked');
      uiNumpadWrap.style.display = 'block';
      uiNumpadWrap.classList.toggle('locked', locked);
      const disp = enc.numpadVal !== '' ? enc.numpadVal : '?';
      uiNumpadWrap.innerHTML = `
        <div class="numpad-display ${enc.numpadVal === '' ? 'empty' : ''}" id="numpad-display">${escHtml(disp)}</div>
        <div class="numpad-grid">
          ${['7','8','9','4','5','6','1','2','3','.','0','back'].map(k => {
            const label = k === 'back' ? '⌫' : k;
            const cls = (k === 'back' || k === '.') ? 'numpad-btn fn' : 'numpad-btn';
            return `<button type="button" class="${cls}" data-nk="${k}">${label}</button>`;
          }).join('')}
        </div>
        <button type="button" class="numpad-submit" id="btn-numpad-submit">${L('✓ 提交答案 (+5 🪙)', '✓ Submit (+5 🪙)')}</button>
      `;
      uiNumpadWrap.querySelectorAll('[data-nk]').forEach(btn => {
        btn.onclick = () => handleNumpadKey(btn.dataset.nk);
      });
      const subBtn = document.getElementById('btn-numpad-submit');
      if (subBtn) subBtn.onclick = () => handleNumpadKey('submit');
    } else {
      if (uiNumpadWrap) { uiNumpadWrap.style.display = 'none'; uiNumpadWrap.innerHTML = ''; uiNumpadWrap.classList.remove('locked'); }
      uiAnswerGrid.style.display = 'grid';
      uiAnswerGrid.classList.toggle('locked', locked);
      uiAnswerGrid.innerHTML = '';
      (enc.eq.choices || []).forEach((val, idx) => {
        const btn = document.createElement('button');
        const isWrong = enc.wrongChoices && enc.wrongChoices.has(String(val));
        btn.className = 'ans-btn' + (isWrong ? ' wrong-shake' : '');
        btn.dataset.val = String(val);
        if (isWrong) btn.disabled = true;
        btn.innerHTML = `<span class="kbd">${idx+1}</span>${escHtml(val)}`;
        btn.onclick = () => submitEncounterAnswer(val);
        uiAnswerGrid.appendChild(btn);
      });
    }
  }

  function handleNumpadKey(key) {
    const enc = state.activeEncounter;
    if (!enc || !enc.useNumpad || enc.swapping) return;
    if (key === 'submit' || key === 'Enter') {
      if (enc.numpadVal !== '' && enc.numpadVal !== '.') {
        submitEncounterAnswer(enc.numpadVal);
      }
      return;
    }
    if (key === 'back' || key === 'Backspace') {
      enc.numpadVal = enc.numpadVal.slice(0, -1);
    } else if (key === '.') {
      if (!enc.numpadVal.includes('.')) {
        enc.numpadVal = enc.numpadVal === '' ? '0.' : (enc.numpadVal + '.');
      }
    } else if (/^[0-9]$/.test(key)) {
      if (enc.numpadVal.length < 10) enc.numpadVal += key;
    }
    const dispEl = document.getElementById('numpad-display');
    if (dispEl) {
      dispEl.textContent = enc.numpadVal !== '' ? enc.numpadVal : '?';
      dispEl.classList.toggle('empty', enc.numpadVal === '');
    }
  }

  function swapEquivalentQuestion(enc) {
    if (!state.activeEncounter || state.activeEncounter !== enc) return;
    const genMode = enc.mode === 'boss' ? 'combat' : enc.mode;
    const nextEq = mathGen.generate(genMode, 4, enc.eq.topic);
    const now = performance.now();
    enc.eq = nextEq;
    enc.attempts = 0;
    enc.wrongChoices = new Set();
    enc.numpadVal = '';
    enc.useNumpad = Boolean(isInputModeOn() && nextEq.inputType === 'number');
    enc.startAt = now;
    enc.lastTryAt = now;
    enc.lockUntil = now + 900;
    enc.swapping = false;
    enc.timer = enc.maxTime;
    if (enc.type === 'monster' && enc.target) enc.target.eq = nextEq;
    else if (enc.type === 'lock' && enc.target) enc.target.eq = nextEq;
    else if (enc.type === 'boss') state.boss.eq = nextEq;
    uiCombatEq.textContent = nextEq.text;
    if (nextEq.diagram) { uiCombatDiag.innerHTML = nextEq.diagram; uiCombatDiag.style.display = 'block'; }
    else uiCombatDiag.style.display = 'none';
    if (uiCombatInlineHint) uiCombatInlineHint.textContent = '';
    uiTimerFill.style.width = '100%';
    uiTimerSec.textContent = enc.maxTime + 's';
    renderEncounterInput(enc);
    sfx.cast();
  }

  function startEncounter(type, target, customEq = null) {
    if (state.activeEncounter || state.victory) return;
    const eq = customEq || (type==='monster' ? target.eq : (type==='lock' ? target.eq : state.boss.eq));
    const zenOn = Boolean(typeof saveData !== 'undefined' && saveData.zenMode);
    const rawTime = mathGen.getBulletTimeSeconds();
    const maxTime = (zenOn || rawTime <= 0) ? 0 : rawTime;
    const isZen = maxTime <= 0;
    const pName = safePlayerName();
    const now = performance.now();
    const enc = {
      type, target, eq, timer: isZen ? 999 : maxTime, maxTime: isZen ? 0 : maxTime, zenMode: isZen, startAt:now,
      attempts: 0,
      wrongChoices: new Set(),
      lastTryAt: now,
      lockUntil: now + 900,
      numpadVal: '',
      useNumpad: Boolean(isInputModeOn() && eq.inputType === 'number'),
      swapping: false,
      mode: type === 'boss' ? 'boss' : 'combat'
    };
    state.activeEncounter = enc;
    state.timeScale = 0.22; uiVignette.classList.add('active');

    const bMax = (state.boss && state.boss.maxHp) || 3;
    if (type==='monster') uiCombatTag.textContent = L(`⏱️ 慢動作鎖定：${target.zh}`, `⏱️ Bullet-Time: ${target.en}`);
    else if (type==='lock') uiCombatTag.textContent = L(`🔮 解開機關：${target.zh}`, `🔮 Unlock: ${target.en}`);
    else if (type==='boss') uiCombatTag.textContent = L(`👑 Boss：${state.boss.zh} (${state.boss.hp}/${bMax})`, `👑 Boss: ${state.boss.en} (${state.boss.hp}/${bMax})`);
    else if (type==='bonusQuiz') uiCombatTag.textContent = L('🧚 仙女驚喜問答（無扣心！）', '🧚 Fairy Bonus Quiz (No Penalty!)');
    else uiCombatTag.textContent = L('📖 錯題溫習挑戰', '📖 Spellbook Review');

    uiCombatEq.textContent = eq.text;
    if (eq.diagram) { uiCombatDiag.innerHTML = eq.diagram; uiCombatDiag.style.display = 'block'; } else uiCombatDiag.style.display = 'none';
    const timeNote = isZen ? L('∞ 悠閒模式', '∞ Zen Mode') : L(`限時 ${maxTime} 秒`, `${maxTime}s limit`);
    if (type==='boss') {
      uiCombatSub.textContent = mathGen.streak >= 3
        ? L(`🌟 ${pName}，星辰流星雨就緒！雙倍金幣暴擊！`, `🌟 ${pName}, Starlight Ult ready! Double Bonus!`)
        : L(`👑 ${pName}，迎戰 ${state.boss.zh}！${timeNote}！`, `👑 ${pName}, challenge ${state.boss.en}! ${timeNote}!`);
    } else if (enc.useNumpad) {
      uiCombatSub.textContent = L(`✍️ 輸入模式開啟！答對額外 +5 🪙｜${timeNote}`, `✍️ Input Mode ON! +5 🪙 bonus | ${timeNote}`);
    } else {
      uiCombatSub.textContent = mathGen.streak >= 5
        ? L('🔥 連擊狂熱！1.5× 金幣加成！','🔥 Combo Fever! 1.5× Coin Bonus!')
        : (mathGen.streak >= 3 ? L('🌟 星辰流星雨就緒！繼續連擊進入狂熱！','🌟 Starlight Ult Ready! Keep going for Fever!') : L(`${timeNote}：越快答對金幣 Bonus 越多！`,`${timeNote} — Answer fast for Bonus Coins!`));
    }
    if (uiCombatInlineHint) uiCombatInlineHint.textContent = '';
    uiTimerFill.style.width = '100%'; uiTimerSec.textContent = isZen ? '∞' : (maxTime + 's');
    renderEncounterInput(enc);
    uiCombatPanel.classList.add('active'); sfx.cast();
  }

  function closeCombatUI() {
    state.activeEncounter = null;
    state.timeScale = 1.0;
    uiVignette.classList.remove('active');
    uiCombatPanel.classList.remove('active');
    if (uiCombatInlineHint) uiCombatInlineHint.textContent = '';
    uiAnswerGrid.classList.remove('locked');
    if (uiNumpadWrap) { uiNumpadWrap.classList.remove('locked'); uiNumpadWrap.style.display = 'none'; }
  }

  function recordTopicStat(topic, correct, sec, meta = {}) {
    if (!saveData.stats[topic]) saveData.stats[topic] = { correct:0, total:0, totalTime:0, rapidWrong:0, guessCount:0, timeoutCount:0 };
    const st = saveData.stats[topic];
    if (st.rapidWrong === undefined) st.rapidWrong = 0;
    if (st.guessCount === undefined) st.guessCount = 0;
    if (st.timeoutCount === undefined) st.timeoutCount = 0;
    st.total++;
    if (correct) st.correct++;
    st.totalTime += sec;
    if (meta.rapid) st.rapidWrong++;
    if (meta.guess) st.guessCount++;
    if (meta.timeout) st.timeoutCount++;
    persistSave();
  }

  function isAnswerMatch(userVal, ansVal) {
    const u = String(userVal).trim(), a = String(ansVal).trim();
    if (u === a) return true;
    const nu = Number(u), na = Number(a);
    return u !== '' && a !== '' && Number.isFinite(nu) && Number.isFinite(na) && Math.abs(nu - na) < 1e-9;
  }

  function submitEncounterAnswer(val) {
    const enc = state.activeEncounter;
    if (!enc || enc.swapping) return;
    const now = performance.now();
    if (now < enc.lockUntil) return;
    const elapsed = Math.max(0.5, (now - enc.startAt) / 1000), ratio = enc.zenMode || enc.maxTime <= 0 ? 0.5 : (enc.timer / enc.maxTime);
    if (isAnswerMatch(val, enc.eq.ans)) {
      recordTopicStat(enc.eq.topic, true, elapsed);
      mathGen.streak++;
      state.streak = mathGen.streak;
      state.player.castAnim = 0.55;
      state.petJoyTimer = 1.6;
      const feverActive = mathGen.streak >= 5;
      state.feverActive = feverActive;
      if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('fever-mode', feverActive);
      if (typeof sfx !== 'undefined' && typeof sfx.setFever === 'function') sfx.setFever(feverActive);
      if (typeof recordPetXp === 'function') {
        const evoRes = recordPetXp(1);
        if (evoRes && evoRes.evolved) {
          showFairyHint(L('🐾 你的魔法寵物進化咗！', '🐾 Your Math Pet evolved!'), 4.2);
          if (typeof sfx.victory === 'function') sfx.victory();
        }
      }
      let bonus = 0, speedMsg = '';
      if (!enc.zenMode && ratio >= 0.65) { bonus=20; speedMsg=L('⚡ 閃電施法！+20 🪙','⚡ Lightning Cast! +20 🪙'); saveData.daily.fastCasts++; if(saveData.daily.fastCasts>=3) awardBadge('speed_mage'); }
      else if (ratio >= 0.35) { bonus=10; speedMsg=L('✨ 精準施法！+10 🪙','✨ Quick Cast! +10 🪙'); }
      if (enc.useNumpad) { bonus += 5; speedMsg = (speedMsg ? speedMsg + ' ' : '') + L('✍️ +5 🪙', '✍️ +5 🪙'); }
      const isUlt = mathGen.streak > 0 && mathGen.streak % 3 === 0;
      if (isUlt) { bonus+=15; speedMsg=L(`🌟 星辰流星雨！+${bonus} 🪙`,`🌟 Starlight Ult! +${bonus} 🪙`); }
      if (feverActive && bonus > 0) {
        bonus = Math.round(bonus * 1.5);
        speedMsg = L(`🔥 狂熱 1.5×！+${bonus} 🪙`, `🔥 Fever 1.5×! +${bonus} 🪙`);
      }
      saveData.coins += bonus;
      const wandCol = (SHOP_WANDS.find(w=>w.id===saveData.equippedWand)||SHOP_WANDS[0]).color;

      if (enc.type === 'wrongReview') { saveData.wrongBank.splice(enc.target,1); saveData.gems++; sfx.unlock(); closeCombatUI(); awardBadge('wrong_slayer'); }
      else if (enc.type === 'bonusQuiz') {
        const ev = enc.target;
        if (ev) {
          ev.done = true;
          if (Array.isArray(state.bonusEvents)) {
            const bi = state.bonusEvents.indexOf(ev);
            if (bi >= 0) state.bonusEvents.splice(bi, 1);
          }
        }
        saveData.coins += feverActive ? Math.round(20 * 1.5) : 20;
        state.speedBoostTimer = 10.0;
        sfx.victory();
        if (typeof addCameraKick === 'function') addCameraKick(0.25);
        spawnParticles(state.player.x, state.player.y+1.2, state.player.z, [0.4,1,0.75], 26, 6.2);
        spawnWorldPop(state.player.x, state.player.y+2.4, state.player.z, L('🧚 +20 🪙 & 10秒加速！','🧚 +20 🪙 & 10s Speed Boost!'), '#86efac');
        showFairyHint(L('仙女賜予你 10 秒疾風祝福！','Fairy blessing! +10s Speed Boost!'), 3.6);
        closeCombatUI();
      }
      else if (enc.type === 'lock') {
        const lk = enc.target; lk.unlocked = true; saveData.coins += feverActive ? 30 : 20; saveData.daily.puzzles++; sfx.unlock(); addCameraKick(0.28);
        spawnParticles(lk.x, lk.y+1.2, lk.z, [0.3,0.95,1], 24, 6); closeCombatUI();
        if (state.worldId === 'pyramid' && lk.boostIdx !== undefined) {
          state.jumpPads[lk.boostIdx].active = true;
          spawnWorldPop(lk.x, lk.y+2.2, lk.z, L('🌪️ 魔法彈跳風陣已啟動！','🌪️ Wind Jump Pad Activated!'), '#fde047');
        }
        if (state.locks.every(l => l.unlocked)) {
          state.stageUnlocked = true;
          showFairyHint(L('所有機關已啟動！前進挑戰關卡 Boss 吧！','All seals unlocked! Head onward to challenge the Boss!'), 4.8);
        }
      } else if (enc.type === 'monster') {
        const m = enc.target; saveData.bestiary[m.zh+' / '+m.en] = (saveData.bestiary[m.zh+' / '+m.en]||0)+1;
        state.orbs.push({ x:state.player.x, y:state.player.y+1.3, z:state.player.z, target:m, speed:24, color:wandCol, ult:isUlt });
        if (speedMsg) spawnWorldPop(state.player.x, state.player.y+2.4, state.player.z, speedMsg, '#fef08a');
        closeCombatUI();
      } else if (enc.type === 'boss') {
        state.boss.hp--; sfx.hit(); addCameraKick(isUlt ? 0.75 : 0.45); spawnParticles(state.boss.x, state.boss.y+3, state.boss.z, wandCol, isUlt?40:24, 7);
        if (state.boss.hp > 0) {
          spawnWorldPop(state.boss.x, state.boss.y+4.2, state.boss.z, L(`💥 破除一層護盾！${speedMsg}`,`💥 Shield Broken! ${speedMsg}`), '#7dd3fc');
          const nextEq = mathGen.generate('combat',4);
          state.boss.eq = nextEq;
          closeCombatUI();
          // Launch Multi-Phase Boss Arena (#9): 8s dodge shockwave + hit correct orb
          const bx = state.boss.x || 0, by = state.boss.y || 0, bz = state.boss.z || 0;
          const orbPool = shuffle((nextEq.choices || [nextEq.ans]).slice(0, 3));
          if (!orbPool.some(v => isAnswerMatch(v, nextEq.ans))) orbPool[0] = nextEq.ans;
          const orbOffsets = [{ x: -4.2, z: 4.5 }, { x: 0, z: 5.8 }, { x: 4.2, z: 4.5 }];
          state.bossArena = {
            active: true,
            timer: 8.0,
            waveRadius: 0.5,
            hitWave: false,
            orbs: orbOffsets.map((off, oi) => ({
              x: bx + off.x,
              y: by + 1.25,
              baseY: by + 1.25,
              z: bz + off.z,
              val: orbPool[oi],
              label: String(orbPool[oi]),
              correct: isAnswerMatch(orbPool[oi], nextEq.ans),
              taken: false
            }))
          };
          showFairyHint(L('⚡ 閃避震波！撞擊正確答案光球可獲 +8 🪙！（8 秒後自動續戰）', '⚡ Dodge the shockwave & hit the right answer orb for +8 🪙! (Auto-resumes in 8s)'), 4.8);
        } else {
          state.boss.active = false;
          if (state.bossArena) state.bossArena.active = false;
          const bpBanner = document.getElementById('boss-phase-banner');
          if (bpBanner) bpBanner.classList.remove('show');
          saveData.bestiary[state.boss.zh+' / '+state.boss.en]=(saveData.bestiary[state.boss.zh+' / '+state.boss.en]||0)+1;
          if (!saveData.clearedStages || typeof saveData.clearedStages !== 'object') saveData.clearedStages = {};
          const isFirstClear = !saveData.clearedStages[state.worldId];
          if (isFirstClear) { saveData.clearedStages[state.worldId] = true; saveData.coins += 75; saveData.gems += 2; }
          else { saveData.coins += 25; }
          sfx.victory(); addCameraKick(0.9);
          spawnParticles(state.boss.x, state.boss.y+3, state.boss.z, [1,0.9,0.2], 45, 8); closeCombatUI();
          const badgeMap = {sky:'sky_hero', pyramid:'pyramid_hero', lava:'lava_hero', ocean:'ocean_hero', balance:'balance_hero', clockwork:'clockwork_hero', frost:'frost_hero', harbor:'harbor_hero', skyline:'skyline_hero', citadel:'citadel_hero', carnival:'carnival_hero'};
          if (badgeMap[state.worldId]) awardBadge(badgeMap[state.worldId]);
          setTimeout(showVictoryModal, 900);
        }
      }
      persistSave(); updateHUD(); updateQuest();
    } else {
      state.stageWrongCount = (state.stageWrongCount || 0) + 1;
      const isRapid = (now - enc.lastTryAt) < 2000;
      enc.attempts = (enc.attempts || 0) + 1;
      enc.lastTryAt = now;
      const isGuess = enc.attempts > 1;
      recordTopicStat(enc.eq.topic, false, elapsed, { rapid: isRapid, guess: isGuess });
      mathGen.streak = 0; state.streak = 0; state.feverActive = false;
      if (typeof document !== 'undefined' && document.body) document.body.classList.remove('fever-mode');
      if (typeof sfx !== 'undefined' && typeof sfx.setFever === 'function') sfx.setFever(false);
      sfx.wrong(); addCameraKick(0.35);
      if (enc.type!=='wrongReview' && enc.type!=='bonusQuiz' && !saveData.wrongBank.some(w=>w.text===enc.eq.text)) {
        saveData.wrongBank.unshift({...enc.eq, grade:mathGen.grade});
        if(saveData.wrongBank.length>20) saveData.wrongBank.pop();
        persistSave();
      }
      enc.lockUntil = now + (isRapid ? 1800 : 1200);
      if (enc.useNumpad) {
        if (uiNumpadWrap) uiNumpadWrap.classList.add('locked');
        enc.numpadVal = '';
        const dispEl = document.getElementById('numpad-display');
        if (dispEl) { dispEl.textContent = '?'; dispEl.classList.add('empty'); }
      } else {
        enc.wrongChoices.add(String(val));
        uiAnswerGrid.classList.add('locked');
        uiAnswerGrid.querySelectorAll('.ans-btn').forEach(b => {
          if (b.dataset.val === String(val)) { b.classList.add('wrong-shake'); b.disabled = true; }
        });
      }
      if (enc.attempts === 1) {
        if (uiCombatInlineHint) {
          uiCombatInlineHint.textContent = L(`💡 先睇睇提示，再搵答案！${enc.eq.hint}`, `💡 Check the hint first, then try again! ${enc.eq.hint}`);
        }
        if (!isRapid) enc.timer = Math.min(enc.maxTime, enc.timer + 5.0);
        showFairyHint(enc.eq.hint, 5.5);
      } else if (!enc.useNumpad) {
        if (uiCombatInlineHint) {
          uiCombatInlineHint.textContent = L('「換一題差唔多嘅再試，你一定得！」', '"Let\'s try a similar question—you\'ve got this!"');
        }
        enc.swapping = true;
        setTimeout(() => swapEquivalentQuestion(enc), 1300);
      } else {
        if (uiCombatInlineHint) {
          uiCombatInlineHint.textContent = L(`💡 再試一次啦！${enc.eq.hint}`, `💡 Try one more time! ${enc.eq.hint}`);
        }
        if (!isRapid) enc.timer = Math.min(enc.maxTime, enc.timer + 5.0);
      }
      if (enc.type === 'bonusQuiz') {
        spawnWorldPop(state.player.x,state.player.y+2.2,state.player.z,L('🧚 唔扣心！再試一次！','🧚 No penalty! Try again!'),'#93c5fd');
      } else if (state.hearts > 1) { state.hearts--; spawnWorldPop(state.player.x,state.player.y+2.2,state.player.z,L('💥 唔緊要，睇提示再試！','💥 Check the hint & try again!'),'#fca5a5'); }
      else spawnWorldPop(state.player.x,state.player.y+2.2,state.player.z,L('🛡️ 星光護盾保護咗你！','🛡️ Starlight Shield saved you!'),'#93c5fd');
      updateHUD();
    }
  }

  // =========================================================================
  // 10. MODALS (10-World Picker, Victory Progression, Shop, Spellbook, Parent Report, Mini-Games)
  // =========================================================================
  let activeDiceInterval = null;
  let activeDiceEvent = null;
  const modalOverlay=document.getElementById('modal-overlay'), modalContent=document.getElementById('modal-content');
  function closeModal() {
    if (activeDiceInterval !== null) { clearInterval(activeDiceInterval); activeDiceInterval = null; }
    if (activeDiceEvent && !activeDiceEvent.done) activeDiceEvent.rolling = false;
    activeDiceEvent = null;
    modalContent.dataset.modal = '';
    modalOverlay.classList.add('hidden');
  }

  function renderCloudBarHtml() {
    const cs = typeof window !== 'undefined' ? window.cloudSync : null;
    const user = cs && cs.user;
    let html = `<div class="cloud-bar">`;
    if (user) {
      const label = escHtml(user.displayName || user.email || L('已登入家長', 'Signed in'));
      const st = cs.status || 'synced';
      const stCls = st === 'syncing' ? 'syncing' : (st === 'error' ? 'error' : '');
      const stText = st === 'syncing' ? L('同步中...', 'Syncing...') : (st === 'error' ? L('同步失敗', 'Sync error') : L('已同步', 'Synced'));
      html += `<div class="cloud-bar-status"><span>☁️ <b>${label}</b></span><span class="cloud-status-pill ${stCls}">${stText}</span></div>`;
      html += `<button type="button" class="cloud-btn signout" id="btn-google-logout">${L('登出', 'Sign out')}</button>`;
    } else {
      html += `<div class="cloud-bar-status"><span>👤 ${L('訪客模式（進度不會儲存）', 'Guest mode (not saved)')}</span></div>`;
      html += `<button type="button" class="cloud-btn" id="btn-google-login">${L('☁️ 用 Google 登入（跨裝置同步）', '☁️ Google Sign In (Sync)')}</button>`;
    }
    if (cs && cs.fallbackUrl) {
      html += `<a class="cloud-fallback-link" href="${escHtml(cs.fallbackUrl)}" target="_blank" rel="noopener noreferrer">${L('Open in Browser to Sign In ↗', 'Open in Browser to Sign In ↗')}</a>`;
    }
    html += `</div>`;
    return html;
  }

  function showPinPromptModal(profile, onSuccess) {
    const av = getAvatarMeta(profile.avatarId);
    modalContent.dataset.modal = 'pin';
    modalContent.innerHTML = `
      <h1>🔒 ${escHtml(av.icon)} ${escHtml(profile.nickname || L('小魔法師', 'Young Mage'))}</h1>
      <p>${L('請輸入此帳號的 4 位數密碼：', 'Enter the 4-digit PIN for this profile:')}</p>
      <input id="pin-check-input" class="pin-input" type="password" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="off" style="text-align:center;font-size:22px;letter-spacing:8px;max-width:180px;margin:6px auto 10px;display:block;" />
      <div id="pin-err-msg" style="color:#fca5a5;font-size:12px;min-height:18px;margin-bottom:6px;"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button class="start-btn" id="btn-pin-ok">${L('確定切換', 'Unlock')}</button>
        <button class="start-btn" style="background:rgba(255,255,255,0.14);color:#e2e8f0;box-shadow:none;" id="btn-pin-cancel">${L('返回', 'Cancel')}</button>
      </div>
    `;
    modalOverlay.classList.remove('hidden');
    const pinInput = document.getElementById('pin-check-input');
    const errMsg = document.getElementById('pin-err-msg');
    if (pinInput) pinInput.focus();
    const tryUnlock = () => {
      const val = (pinInput ? pinInput.value : '').trim();
      if (val === String(profile.pin)) {
        sfx.select();
        onSuccess();
      } else {
        sfx.wrong();
        if (errMsg) errMsg.textContent = L('密碼不正確，請再試一次！', 'Incorrect PIN, please try again!');
      }
    };
    document.getElementById('btn-pin-ok').onclick = tryUnlock;
    document.getElementById('btn-pin-cancel').onclick = () => showStartModal();
    if (pinInput) pinInput.addEventListener('keydown', e => { if (e.key === 'Enter') tryUnlock(); });
  }

  function showManageAccountsModal(editId = null) {
    modalContent.dataset.modal = 'manage';
    const profiles = getProfilesSafe();
    const active = getActiveProfileSafe();
    const avatars = getAvatarList();
    const editing = editId ? profiles.find(p => p.id === editId) : null;
    const starterAvatars = avatars.filter(a => a.starter || (a.price || 0) === 0 || a.id === 'mage');
    const newAccountAvatars = starterAvatars.length ? starterAvatars : [avatars.find(a => a.id === 'mage') || avatars[0]];
    const pickedAvId = editing ? editing.avatarId : newAccountAvatars[0].id;

    let html = `<h1>${L('👥 管理小朋友帳號', '👥 Manage Profiles')}</h1>`;
    html += `<div class="manage-section"><h3>${L('現有帳號', 'Existing Profiles')}</h3>`;
    profiles.forEach(p => {
      const av = getAvatarMeta(p.avatarId);
      const isAct = active && p.id === active.id;
      html += `<div class="manage-item ${isAct ? 'active' : ''}">
        <div style="text-align:left;min-width:0;">
          <b>${av.icon} ${escHtml(p.nickname || L('小魔法師', 'Young Mage'))}</b>
          <span class="acc-grade">P${p.grade || 3}</span>${p.pin ? ' 🔒' : ''}
        </div>
        <div class="manage-actions">
          <button type="button" class="mini-btn" data-edit-id="${escHtml(p.id)}">${L('編輯', 'Edit')}</button>
          <button type="button" class="mini-btn" style="background:#0284c7;" data-export-id="${escHtml(p.id)}">📤</button>
          ${profiles.length > 1 ? `<button type="button" class="mini-btn" style="background:#dc2626;" data-del-id="${escHtml(p.id)}">🗑️</button>` : ''}
        </div>
      </div>`;
    });
    html += `<div id="export-code-box" style="margin-top:6px;"></div></div>`;

    if (editing) {
      const editSave = (active && editing.id === active.id) ? saveData : (editing.data || null);
      html += `<div class="manage-section">
        <h3>${L('✏️ 編輯帳號', '✏️ Edit Profile')}</h3>
        <input id="edit-nick" class="manage-text-input" type="text" maxlength="12" value="${escHtml(editing.nickname || '')}" placeholder="${L('暱稱', 'Nickname')}" style="margin-bottom:6px;" />
        <div class="avatar-picker" id="edit-avatar-picker">
          ${avatars.map(a => {
            const unlocked = isCharUnlockedSafe(a.id, editSave);
            return `<button type="button" class="avatar-opt ${a.id === pickedAvId ? 'selected' : ''} ${unlocked ? '' : 'locked'}" data-av="${escHtml(a.id)}" ${unlocked ? '' : 'data-locked="1" disabled'} title="${escHtml(isEN()?a.labelEn:a.labelZh)}${unlocked ? '' : L('（未解鎖）', ' (Locked)')}">${a.icon}${unlocked ? '' : '🔒'}</button>`;
          }).join('')}
        </div>
        <input id="edit-pin" class="pin-input" type="text" inputmode="numeric" maxlength="4" value="${escHtml(editing.pin || '')}" placeholder="${L('選填 4 位數 PIN（留空代表不設密碼）', 'Optional 4-digit PIN (blank to clear)')}" style="margin-bottom:7px;" />
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button type="button" class="mini-btn owned" id="btn-save-edit">${L('✓ 儲存修改', '✓ Save Changes')}</button>
          <button type="button" class="mini-btn" style="background:#475569;" id="btn-cancel-edit">${L('取消', 'Cancel')}</button>
        </div>
      </div>`;
    } else {
      html += `<div class="manage-section">
        <h3>${L('➕ 新增帳號', '➕ Create New Profile')}</h3>
        <input id="new-nick" class="manage-text-input" type="text" maxlength="12" placeholder="${L('輸入小朋友暱稱', 'Child nickname')}" style="margin-bottom:6px;" />
        <div class="avatar-picker" id="new-avatar-picker">
          ${newAccountAvatars.map((a, idx) => `<button type="button" class="avatar-opt ${idx === 0 ? 'selected' : ''}" data-av="${escHtml(a.id)}" title="${escHtml(isEN()?a.labelEn:a.labelZh)}">${a.icon}</button>`).join('')}
        </div>
        <div style="font-size:11px;color:#93c5fd;margin:2px 0 7px;">${L('💡 其他角色可於各帳號商店「🎭 角色」分頁用金幣解鎖！', '💡 Other characters can be unlocked per account with coins in Shop → Characters!')}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:7px;">
          <select id="new-grade" class="manage-text-input">
            ${[2,3,4,5,6].map(g => `<option value="${g}" ${g === mathGen.grade ? 'selected' : ''}>P${g}</option>`).join('')}
          </select>
          <input id="new-pin" class="pin-input" type="text" inputmode="numeric" maxlength="4" placeholder="${L('選填 4 位數 PIN', 'Optional 4-digit PIN')}" />
        </div>
        <button type="button" class="start-btn" style="padding:8px 14px;font-size:14px;" id="btn-create-profile">${L('➕ 建立並切換', '➕ Create & Switch')}</button>
      </div>`;
    }

    html += `<div class="manage-section">
      <h3>${L('📥 匯入代碼 (MI3D1:...)', '📥 Import Code (MI3D1:...)')}</h3>
      <textarea id="import-code-input" class="code-area" placeholder="MI3D1:..."></textarea>
      <div id="import-status" style="font-size:11.5px;min-height:16px;margin:4px 0;color:#86efac;"></div>
      <button type="button" class="mini-btn" id="btn-import-code">${L('📥 匯入帳號', '📥 Import Profile')}</button>
    </div>`;

    html += `<button type="button" class="start-btn" id="btn-back-start">${L('← 返回主選單', '← Back to Menu')}</button>`;
    modalContent.innerHTML = html;
    modalOverlay.classList.remove('hidden');

    let selectedAv = pickedAvId;
    modalContent.querySelectorAll('.avatar-opt').forEach(btn => {
      btn.onclick = () => {
        if (btn.dataset.locked === '1' || btn.disabled) return;
        btn.parentElement.querySelectorAll('.avatar-opt').forEach(x => x.classList.remove('selected'));
        btn.classList.add('selected');
        selectedAv = btn.dataset.av;
      };
    });

    modalContent.querySelectorAll('[data-edit-id]').forEach(btn => {
      btn.onclick = () => showManageAccountsModal(btn.dataset.editId);
    });

    modalContent.querySelectorAll('[data-export-id]').forEach(btn => {
      btn.onclick = () => {
        const box = document.getElementById('export-code-box');
        if (!box) return;
        const code = typeof exportProfileCode === 'function' ? exportProfileCode(btn.dataset.exportId) : '';
        if (!code) {
          box.innerHTML = `<div style="color:#fca5a5;font-size:11.5px;">${L('目前未能匯出代碼。', 'Export unavailable.')}</div>`;
          return;
        }
        box.innerHTML = `<textarea class="code-area" id="exported-code-ta" readonly>${escHtml(code)}</textarea>
          <button type="button" class="mini-btn owned" id="btn-copy-export" style="margin-top:4px;">${L('📋 複製匯出代碼', '📋 Copy Export Code')}</button>`;
        const cp = document.getElementById('btn-copy-export');
        if (cp) cp.onclick = () => {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).catch(()=>{});
          cp.textContent = L('✅ 已複製！', '✅ Copied!');
        };
      };
    });

    modalContent.querySelectorAll('[data-del-id]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.delId;
        const target = profiles.find(p => p.id === id);
        const msg = L(`確定刪除帳號「${target ? target.nickname : id}」？`, `Delete profile "${target ? target.nickname : id}"?`);
        if (!window.confirm(msg)) return;
        if (typeof deleteProfile === 'function') deleteProfile(id);
        if (window.cloudSync && typeof window.cloudSync.deleteCloudProfile === 'function') {
          try { window.cloudSync.deleteCloudProfile(id); } catch (_) {}
        }
        updateHUD();
        showManageAccountsModal();
      };
    });

    const btnSaveEdit = document.getElementById('btn-save-edit');
    if (btnSaveEdit && editing) {
      btnSaveEdit.onclick = () => {
        const nick = (document.getElementById('edit-nick')?.value || '').trim().slice(0, 12);
        const pin = (document.getElementById('edit-pin')?.value || '').replace(/\D/g, '').slice(0, 4);
        if (typeof updateProfileMeta === 'function') {
          updateProfileMeta(editing.id, { nickname: nick || editing.nickname, avatarId: selectedAv, pin });
        }
        if (active && active.id === editing.id && nick) {
          saveData.nickname = nick;
          persistSave();
        }
        sfx.unlock();
        updateHUD();
        showManageAccountsModal();
      };
    }
    const btnCancelEdit = document.getElementById('btn-cancel-edit');
    if (btnCancelEdit) btnCancelEdit.onclick = () => showManageAccountsModal();

    const btnCreate = document.getElementById('btn-create-profile');
    if (btnCreate) {
      btnCreate.onclick = () => {
        const nick = (document.getElementById('new-nick')?.value || '').trim().slice(0, 12) || (typeof rollRandomNickname === 'function' ? rollRandomNickname() : L('小魔法師', 'Young Mage'));
        const grade = parseInt(document.getElementById('new-grade')?.value || '3', 10);
        const pin = (document.getElementById('new-pin')?.value || '').replace(/\D/g, '').slice(0, 4);
        if (typeof createProfile === 'function') {
          const created = createProfile({ nickname: nick, avatarId: selectedAv, grade, pin });
          if (created && created.id && typeof switchProfile === 'function') switchProfile(created.id, true);
        }
        sfx.unlock();
        updateHUD();
        showStartModal();
      };
    }

    const btnImport = document.getElementById('btn-import-code');
    if (btnImport) {
      btnImport.onclick = () => {
        const raw = (document.getElementById('import-code-input')?.value || '').trim();
        const statusEl = document.getElementById('import-status');
        if (typeof importProfileCode !== 'function') {
          if (statusEl) { statusEl.style.color = '#fca5a5'; statusEl.textContent = L('匯入功能暫不可用', 'Import unavailable'); }
          return;
        }
        try {
          const res = importProfileCode(raw);
          if (res && res.ok === false) throw new Error(res.error || 'Invalid');
          sfx.unlock();
          if (statusEl) { statusEl.style.color = '#86efac'; statusEl.textContent = L('✅ 匯入成功！', '✅ Imported!'); }
          updateHUD();
          setTimeout(() => showManageAccountsModal(), 500);
        } catch (err) {
          sfx.wrong();
          if (statusEl) { statusEl.style.color = '#fca5a5'; statusEl.textContent = L('代碼無效，請確認以 MI3D1: 開頭。', 'Invalid code. Must start with MI3D1:'); }
        }
      };
    }

    document.getElementById('btn-back-start').onclick = () => showStartModal();
  }

  function showStartModal() {
    modalContent.dataset.modal = 'start';
    const profiles = getProfilesSafe();
    const active = getActiveProfileSafe();
    const curName = (typeof saveData.nickname === 'string' && saveData.nickname.trim()) ? saveData.nickname.trim() : safePlayerName();
    const curAv = getAvatarMeta(active && active.avatarId);
    const inputMode = isInputModeOn();

    modalContent.innerHTML = `
      <div class="lang-switch-bar">
        <button class="lang-pill ${!isEN()?'active':''}" id="m-lang-zh">繁體中文</button>
        <button class="lang-pill ${isEN()?'active':''}" id="m-lang-en">English</button>
      </div>
      <h1>${L('✨ 魔法數學島：符文解密','✨ Math Island 3D: Rune Quest')}</h1>
      ${renderCloudBarHtml()}
      <div class="account-strip">
        ${profiles.map(p => {
          const av = getAvatarMeta(p.avatarId);
          const isAct = active && p.id === active.id;
          return `<button type="button" class="account-card ${isAct ? 'active' : ''}" data-profile-id="${escHtml(p.id)}">
            <span>${av.icon}</span>
            <span>${escHtml(p.nickname || L('小魔法師','Mage'))}</span>
            <span class="acc-grade">P${p.grade || 3}</span>
            ${p.pin ? '<span>🔒</span>' : ''}
          </button>`;
        }).join('')}
        <button type="button" class="account-add-btn" id="btn-add-account">${L('➕ 新增','➕ Add')}</button>
      </div>
      <div class="account-manage-row">
        <button type="button" class="account-manage-btn" id="btn-manage-accounts">${L('編輯 / 管理帳號','Manage Profiles')}</button>
        <button type="button" class="input-mode-toggle ${inputMode ? 'active' : ''}" id="btn-input-mode">${inputMode ? L('✍️ 輸入模式：開','✍️ Input Mode: ON') : L('✍️ 輸入模式：關','✍️ Input Mode: OFF')}</button>
      </div>
      <div class="nickname-bar">
        <span style="font-size:15px;">${curAv.icon}</span>
        <input id="nickname-input" type="text" maxlength="12" value="${curName.replace(/"/g, '&quot;')}" placeholder="${L('輸入你的小魔法師暱稱','Enter your wizard nickname')}" autocomplete="off" />
        <button type="button" id="btn-rand-name">${L('🎲 隨機','🎲 Random')}</button>
      </div>
      <div class="char-pick-row" id="start-char-picker">
        <span class="char-pick-label">${L('選角色','Avatar')}</span>
        ${getAvatarList().map(av => {
          const portraitSvg = getAvatarPortraitHtml(av);
          const unlocked = isCharUnlockedSafe(av.id);
          const isSel = unlocked && curAv && av.id === curAv.id;
          const price = av.price || 0;
          const badgeHtml = unlocked ? '' : `<span class="char-lock-badge">🔒 ${price}</span>`;
          return `<button type="button" class="char-pick-btn ${isSel ? 'selected' : ''} ${unlocked ? '' : 'locked'}" data-pick-av="${escHtml(av.id)}" data-locked="${unlocked ? '0' : '1'}" title="${escHtml(isEN() ? av.labelEn : av.labelZh)}${unlocked ? '' : ` (🔒 ${price})`}">
            <span class="char-pick-svg">${portraitSvg}</span>
            ${badgeHtml}
            <span>${escHtml(isEN() ? av.labelEn : av.labelZh)}</span>
          </button>`;
        }).join('')}
      </div>
      <div class="world-picks">
        ${WORLDS.map(w => {
          const stars = (saveData.stageStars && saveData.stageStars[w.id]) || (saveData.clearedStages && saveData.clearedStages[w.id] ? 1 : 0);
          const starStr = stars > 0 ? `<span class="world-stars" style="color:#fde047;font-size:11px;margin-left:4px;">${'⭐'.repeat(Math.min(3, stars))}${'☆'.repeat(Math.max(0, 3 - stars))}</span>` : '';
          return `<div class="world-pick ${state.worldId===w.id?'selected':''}" data-w="${w.id}"><b>${w.icon} ${isEN()?w.en:w.zh}${starStr}</b><span>${isEN()?w.subEn:w.subZh}</span></div>`;
        }).join('')}
      </div>
      <div class="grade-picks">
        ${[2,3,4,5,6].map(g => {
          const sec=30-(g-2)*2, zh=['','','小二','小三','小四','小五','小六'][g];
          return `<div class="grade-pick ${mathGen.grade===g?'selected':''}" data-g="${g}"><b>${L(`${zh} P${g}`,`P${g} / G${g}`)}</b><span>${sec}s</span></div>`;
        }).join('')}
      </div>
      <button class="start-btn" id="btn-start">${L('🪄 開始 3D 冒險！','🪄 Start 3D Adventure!')}</button>
    `;
    modalOverlay.classList.remove('hidden');

    const btnLogin = document.getElementById('btn-google-login');
    if (btnLogin) btnLogin.onclick = () => {
      if (window.cloudSync && typeof window.cloudSync.signInGoogle === 'function') window.cloudSync.signInGoogle();
    };
    const btnLogout = document.getElementById('btn-google-logout');
    if (btnLogout) btnLogout.onclick = () => {
      if (window.cloudSync && typeof window.cloudSync.signOutGoogle === 'function') window.cloudSync.signOutGoogle();
    };

    modalContent.querySelectorAll('[data-profile-id]').forEach(btn => {
      btn.onclick = () => {
        const pid = btn.dataset.profileId;
        if (active && pid === active.id) return;
        const target = profiles.find(p => p.id === pid);
        if (!target) return;
        const doSwitch = () => {
          if (typeof switchProfile === 'function') switchProfile(pid, true);
          sfx.select();
          updateHUD();
          showStartModal();
        };
        if (target.pin) showPinPromptModal(target, doSwitch);
        else doSwitch();
      };
    });

    const btnAdd = document.getElementById('btn-add-account');
    if (btnAdd) btnAdd.onclick = () => showManageAccountsModal();
    const btnManage = document.getElementById('btn-manage-accounts');
    if (btnManage) btnManage.onclick = () => showManageAccountsModal();
    const btnInputMode = document.getElementById('btn-input-mode');
    if (btnInputMode) btnInputMode.onclick = () => {
      sfx.select();
      toggleInputMode();
      showStartModal();
    };

    const nickInput = document.getElementById('nickname-input');
    const btnRand = document.getElementById('btn-rand-name');
    if (nickInput) {
      nickInput.addEventListener('input', () => {
        if (typeof setPlayerNickname === 'function') setPlayerNickname(nickInput.value);
        else { saveData.nickname = nickInput.value.trim().slice(0, 12); persistSave(); }
        updateHUD();
      });
    }
    if (btnRand) {
      btnRand.onclick = () => {
        const nextName = typeof rollRandomNickname === 'function' ? rollRandomNickname() : L('星光旅人','Starlight Mage');
        if (typeof setPlayerNickname === 'function') setPlayerNickname(nextName);
        else { saveData.nickname = nextName; persistSave(); }
        if (nickInput) nickInput.value = nextName;
        updateHUD();
        if (typeof sfx.dice === 'function') sfx.dice(); else sfx.select();
      };
    }
    document.getElementById('m-lang-zh').onclick = () => {
      saveData.lang='zh';
      const prefs = getPrefsSafe(); prefs.lang = 'zh'; if (typeof persistPrefs === 'function') persistPrefs();
      persistSave(); applyLanguageUI(); showStartModal();
    };
    document.getElementById('m-lang-en').onclick = () => {
      saveData.lang='en';
      const prefs = getPrefsSafe(); prefs.lang = 'en'; if (typeof persistPrefs === 'function') persistPrefs();
      persistSave(); applyLanguageUI(); showStartModal();
    };
    modalContent.querySelectorAll('[data-pick-av]').forEach(btn => {
      btn.onclick = () => {
        const avId = btn.dataset.pickAv;
        if (!isCharUnlockedSafe(avId)) {
          const avMeta = getAvatarMeta(avId);
          const avName = avMeta ? (isEN() ? avMeta.labelEn : avMeta.labelZh) : avId;
          const price = (avMeta && avMeta.price) || 0;
          if (typeof sfx.wrong === 'function') sfx.wrong();
          else sfx.select();
          const hintMsg = L('請於商店「角色」分頁用金幣解鎖！', 'Unlock in Shop → Characters!');
          if (typeof showFairyHint === 'function') showFairyHint(`🔒 ${avName} (${price} 🪙) — ${hintMsg}`, 3.8);
          if (window.confirm(L(`「${avName}」尚未解鎖（${price} 🪙）。\n是否立即前往商店「角色」分頁解鎖？`, `"${avName}" is locked (${price} 🪙).\nOpen Shop → Characters to unlock now?`))) {
            showShopModal('chars');
          }
          return;
        }
        const ap = getActiveProfileSafe();
        if (ap && typeof updateProfileMeta === 'function') {
          updateProfileMeta(ap.id, { avatarId: avId });
        }
        modalContent.querySelectorAll('[data-pick-av]').forEach(x => x.classList.toggle('selected', x.dataset.pickAv === avId));
        sfx.select();
        updateHUD();
      };
    });
    modalContent.querySelectorAll('.world-pick').forEach(el => { el.onclick = () => { modalContent.querySelectorAll('.world-pick').forEach(x=>x.classList.remove('selected')); el.classList.add('selected'); state.worldId=el.dataset.w; initWorld(state.worldId,false); }; });
    modalContent.querySelectorAll('.grade-pick').forEach(el => { el.onclick = () => { modalContent.querySelectorAll('.grade-pick').forEach(x=>x.classList.remove('selected')); el.classList.add('selected'); mathGen.grade=parseInt(el.dataset.g,10); saveData.grade=mathGen.grade; persistSave(); applyLanguageUI(); }; });
    document.getElementById('btn-start').onclick = () => {
      sfx.init();
      let chosen = nickInput ? nickInput.value.trim() : '';
      if (!chosen && typeof rollRandomNickname === 'function') chosen = rollRandomNickname();
      if (typeof setPlayerNickname === 'function') setPlayerNickname(chosen);
      else if (chosen) { saveData.nickname = chosen.slice(0, 12); persistSave(); }
      state.started = true;
      closeModal();
      updateHUD();
      initWorld(state.worldId, false);
    };
  }

  function showVictoryModal() {
    modalContent.dataset.modal = 'victory';
    state.victory = true;
    const idx = WORLDS.findIndex(w => w.id === state.worldId);
    const nextW = WORLDS[(idx + 1) % WORLDS.length];
    const pName = safePlayerName();
    const isLast = idx === WORLDS.length - 1;
    // Compute 3-star mastery (#4)
    const allChests = !state.chests.length || state.chests.every(c => c.opened);
    const allAltars = !state.altars.length || state.altars.every(a => a.done);
    const noMistakes = (state.stageWrongCount || 0) === 0;
    let earnedStars = 1;
    if (allChests && allAltars) earnedStars = 2;
    if (noMistakes || (saveData.zenMode && allChests && allAltars)) earnedStars = 3;
    if (!saveData.stageStars || typeof saveData.stageStars !== 'object') saveData.stageStars = {};
    const prevStars = saveData.stageStars[state.worldId] || 0;
    saveData.stageStars[state.worldId] = Math.max(prevStars, earnedStars);
    state.stageWrongCount = 0;
    persistSave();
    const starsHtml = `<div class="victory-stars" style="font-size:26px;letter-spacing:6px;margin:4px 0 8px;">${'⭐'.repeat(earnedStars)}${'☆'.repeat(3 - earnedStars)}</div>`;
    const cs = typeof window !== 'undefined' ? window.cloudSync : null;
    const isGuest = !(cs && cs.user);
    const showGuestNudge = isGuest && state.worldId === 'sky' && !saveData.guestNudgeShown;
    if (showGuestNudge) {
      saveData.guestNudgeShown = true;
      persistSave();
    }
    const nudgeHtml = showGuestNudge ? `
      <div class="guest-nudge-bar" id="guest-nudge-bar" style="background:rgba(56,189,248,0.16);border:1px solid rgba(56,189,248,0.45);border-radius:10px;padding:8px 10px;margin:8px 0 10px;font-size:12.5px;display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left;">
        <span>☁️ ${L('太棒了！用 Google 登入可以永久保存你的金幣、寵物與進度！', 'Awesome! Sign in with Google to save your coins, pets & progress!')}</span>
        <button type="button" class="mini-btn" id="btn-nudge-login" style="white-space:nowrap;">${L('登入保存', 'Sign In')}</button>
        <button type="button" class="mini-btn" id="btn-nudge-dismiss" style="background:transparent;color:#94a3b8;padding:4px 6px;">✕</button>
      </div>` : '';
    modalContent.innerHTML = `
      <h1>🏆 ${isLast ? L(`全 ${WORLDS.length} 關制霸！`, `All ${WORLDS.length} Stages Mastered!`) : L(`${WORLDS[idx].zh} 通關！`,`${WORLDS[idx].en} Cleared!`)}</h1>
      ${starsHtml}
      <p>${L(`恭喜你，<b>${pName}</b>！已收集 <b>${saveData.badges.length} / ${BADGE_CATALOG.length}</b> 枚成就徽章！`,`Bravo, <b>${pName}</b>! Badges: <b>${saveData.badges.length} / ${BADGE_CATALOG.length}</b>!`)}<br/>
        <span style="font-size:12px;color:#cbd5e1;">${allChests && allAltars ? '✅ ' : '○ '}${L('全寶箱/祭壇','All Chests/Altars')} · ${noMistakes ? '✅ ' : '○ '}${L('零失誤精通','Zero Mistakes')}</span><br/>
        🪙 <b>${saveData.coins}</b>　｜　💎 <b>${saveData.gems}</b></p>
      ${nudgeHtml}
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <button class="start-btn" id="btn-next-stage">${nextW.icon} ${L(`下一關：${nextW.zh}`,`Next: ${nextW.en}`)}</button>
        <button class="start-btn" style="background:linear-gradient(135deg,#38bdf8,#0284c7);color:#fff;box-shadow:0 4px 0 #075985;" id="btn-replay-stage">${L('↻ 重玩本關','↻ Replay Stage')}</button>
      </div>`;
    modalOverlay.classList.remove('hidden');
    const nudgeLogin = document.getElementById('btn-nudge-login');
    if (nudgeLogin) nudgeLogin.onclick = () => {
      if (window.cloudSync && typeof window.cloudSync.signInGoogle === 'function') window.cloudSync.signInGoogle();
    };
    const nudgeDismiss = document.getElementById('btn-nudge-dismiss');
    if (nudgeDismiss) nudgeDismiss.onclick = () => {
      const bar = document.getElementById('guest-nudge-bar');
      if (bar) bar.remove();
    };
    document.getElementById('btn-next-stage').onclick = () => { closeModal(); initWorld(nextW.id, false); };
    document.getElementById('btn-replay-stage').onclick = () => { closeModal(); initWorld(state.worldId, false); };
  }

  function _shopColorCss(c) {
    if (Array.isArray(c) && c.length >= 3) {
      const r = Math.round(Math.max(0, Math.min(1, c[0])) * 255);
      const g = Math.round(Math.max(0, Math.min(1, c[1])) * 255);
      const b = Math.round(Math.max(0, Math.min(1, c[2])) * 255);
      return `rgb(${r},${g},${b})`;
    }
    return typeof c === 'string' && c ? c : 'linear-gradient(135deg,#475569,#94a3b8)';
  }

  function _shopUnlockText(it) {
    if (!it) return L('尚未解鎖', 'Locked');
    if (isEN() && (it.unlockEn || it.reqEn || it.lockEn || it.unlockHintEn)) return it.unlockEn || it.reqEn || it.lockEn || it.unlockHintEn;
    if (!isEN() && (it.unlockZh || it.reqZh || it.lockZh || it.unlockHintZh)) return it.unlockZh || it.reqZh || it.lockZh || it.unlockHintZh;
    if (it.unlockBadge) {
      const b = BADGE_CATALOG.find(x => x.id === it.unlockBadge);
      if (b) return L(`需徽章：${b.zh}`, `Requires: ${b.en}`);
    }
    if (it.unlockWorld) {
      const w = WORLDS.find(x => x.id === it.unlockWorld);
      if (w) return L(`需通關：${w.zh}`, `Clear: ${w.en}`);
    }
    return L('尚未解鎖條件', 'Requirement not met');
  }

  function showShopModal(tab = 'hats') {
    modalContent.dataset.modal = 'shop';
    if (!Array.isArray(saveData.ownedHats)) saveData.ownedHats = ['blue'];
    if (!Array.isArray(saveData.ownedWands)) saveData.ownedWands = ['ice'];
    if (!Array.isArray(saveData.ownedTrails)) saveData.ownedTrails = ['none'];
    if (typeof saveData.equippedTrail !== 'string') saveData.equippedTrail = 'none';

    const rawHats = Array.isArray(SHOP_HATS) ? SHOP_HATS : [];
    const hatList = rawHats.some(h => h.id === 'none')
      ? rawHats
      : [{ id:'none', zh:'保留原髮型', en:'Keep Hairstyle', price:0, currency:'coins', color:null, icon:'💇' }, ...rawHats];
    const wandList = Array.isArray(SHOP_WANDS) ? SHOP_WANDS : [];
    const trailList = (typeof SHOP_TRAILS !== 'undefined' && Array.isArray(SHOP_TRAILS)) ? SHOP_TRAILS : [];
    const checkUnlocked = (it) => (typeof isShopItemUnlocked === 'function' ? isShopItemUnlocked(it) : true);

    const safeTab = ['hats', 'wands', 'trails', 'pets', 'gems', 'chars'].includes(tab) ? tab : 'hats';
    const petList = (typeof PET_CATALOG !== 'undefined' && Array.isArray(PET_CATALOG)) ? PET_CATALOG : [];
    const charList = getAvatarList();
    let entries = [];
    if (safeTab === 'hats') {
      entries = hatList.filter(it => (it.currency || 'coins') !== 'gems').map(it => ({ it, type: 'hat' }));
    } else if (safeTab === 'wands') {
      entries = wandList.filter(it => (it.currency || 'coins') !== 'gems').map(it => ({ it, type: 'wand' }));
    } else if (safeTab === 'trails') {
      entries = trailList.filter(it => (it.currency || 'coins') !== 'gems').map(it => ({ it, type: 'trail' }));
    } else if (safeTab === 'pets') {
      entries = petList.map(it => ({ it, type: 'pet' }));
    } else if (safeTab === 'chars') {
      entries = charList.map(it => ({ it, type: 'char' }));
    } else {
      entries = [
        ...hatList.filter(it => it.currency === 'gems').map(it => ({ it, type: 'hat' })),
        ...wandList.filter(it => it.currency === 'gems').map(it => ({ it, type: 'wand' })),
        ...trailList.filter(it => it.currency === 'gems').map(it => ({ it, type: 'trail' }))
      ];
    }

    if (!Array.isArray(saveData.ownedPets)) saveData.ownedPets = [];
    const getOwnedArr = (type) => type === 'hat' ? saveData.ownedHats : (type === 'wand' ? saveData.ownedWands : (type === 'pet' ? saveData.ownedPets : saveData.ownedTrails));
    const getEquipKey = (type) => type === 'hat' ? 'equippedHat' : (type === 'wand' ? 'equippedWand' : (type === 'pet' ? 'equippedPet' : 'equippedTrail'));
    const getTypeIcon = (type) => type === 'hat' ? '🎩' : (type === 'wand' ? '🪄' : (type === 'pet' ? '🐾' : '✨'));
    const findItem = (type, id) => (type === 'hat' ? hatList : (type === 'wand' ? wandList : (type === 'pet' ? petList : (type === 'char' ? charList : trailList)))).find(x => x.id === id);

    let html = `<h1>${L('🛍️ 魔法裝備商店','🛍️ Magic Gear Shop')}</h1>`;
    html += `<div class="shop-balances">
      <span class="shop-bal-pill">🪙 <b>${saveData.coins}</b></span>
      <span class="shop-bal-pill gems">💎 <b>${saveData.gems}</b></span>
    </div>`;
    html += `<div class="tab-bar shop-tabs">
      <button type="button" class="tab-btn ${safeTab==='hats'?'active':''}" data-stab="hats">${L('🎩 帽子','🎩 Hats')}</button>
      <button type="button" class="tab-btn ${safeTab==='wands'?'active':''}" data-stab="wands">${L('🪄 魔杖','🪄 Wands')}</button>
      <button type="button" class="tab-btn ${safeTab==='trails'?'active':''}" data-stab="trails">${L('✨ 光環翅膀','✨ Auras & Wings')}</button>
      <button type="button" class="tab-btn ${safeTab==='pets'?'active':''}" data-stab="pets">${L('🐾 寵物','🐾 Pets')}</button>
      <button type="button" class="tab-btn ${safeTab==='gems'?'active':''}" data-stab="gems">${L('💎 寶石殿堂','💎 Gem Hall')}</button>
      <button type="button" class="tab-btn ${safeTab==='chars'?'active':''}" data-stab="chars">${L('🎭 角色','🎭 Characters')}</button>
    </div>`;

    if (entries.length === 0) {
      html += `<p style="padding:18px 0;color:#93c5fd;">${L('此分類暫時未有商品。','No items in this category yet.')}</p>`;
    } else if (safeTab === 'chars') {
      const ap = getActiveProfileSafe();
      const curAvId = ap && ap.avatarId ? ap.avatarId : 'mage';
      html += `<div class="shop-grid">`;
      entries.forEach(({ it }) => {
        const owned = isCharUnlockedSafe(it.id);
        const isActive = owned && curAvId === it.id;
        const price = it.price || 0;
        const canAfford = saveData.coins >= price;
        const charName = isEN() ? (it.labelEn || it.en || it.id) : (it.labelZh || it.zh || it.id);
        const pricePill = owned
          ? `<span class="shop-currency-pill owned">${L('已擁有','Owned')}</span>`
          : `<span class="shop-currency-pill">🪙 ${price}</span>`;
        const btnLabel = isActive
          ? L('使用中','Active')
          : (owned ? L('換上','Equip') : L('購買','Buy'));
        const btnCls = owned ? 'mini-btn owned' : 'mini-btn';
        const btnDisabled = (isActive || (!owned && !canAfford)) ? 'disabled' : '';
        html += `<div class="shop-item ${isActive?'equipped':''} ${!owned?'locked':''}">
          <div class="shop-item-main">
            <span class="shop-char-svg">${getAvatarPortraitHtml(it)}</span>
            <div class="shop-meta">
              <b>${escHtml(charName)}</b>
              ${pricePill}
            </div>
          </div>
          <button type="button" class="${btnCls}" data-type="char" data-id="${escHtml(it.id)}" ${btnDisabled}>${btnLabel}</button>
        </div>`;
      });
      html += `</div>`;
    } else {
      html += `<div class="shop-grid">`;
      entries.forEach(({ it, type }) => {
        const currency = it.currency || 'coins';
        const isGem = currency === 'gems';
        const bal = isGem ? saveData.gems : saveData.coins;
        const ownedArr = getOwnedArr(type);
        const owned = it.id === 'none' || ownedArr.includes(it.id);
        const eq = saveData[getEquipKey(type)] === it.id;
        const unlocked = owned || checkUnlocked(it);
        const canAfford = bal >= (it.price || 0);
        const swatchBg = _shopColorCss(it.color);
        const fallbackSvg = type === 'hat'
          ? `<svg viewBox="0 0 24 24" width="22" height="22" fill="#fff" opacity="0.92"><path d="M12 3L7 14h10L12 3zm-8 12c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5H4z"/></svg>`
          : (type === 'wand'
            ? `<svg viewBox="0 0 24 24" width="22" height="22" stroke="#fff" stroke-width="2" fill="none"><path d="M5 19L15 9"/><path d="M16 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3z" fill="#fde047" stroke="none"/></svg>`
            : getTypeIcon(type));
        const swatchIcon = it.icon || (it.id === 'none' ? '💇' : fallbackSvg);
        const pricePill = owned
          ? `<span class="shop-currency-pill owned">${L('已擁有','Owned')}</span>`
          : `<span class="shop-currency-pill ${isGem?'gem':''}">${isGem?'💎':'🪙'} ${it.price || 0}</span>`;
        const lockHtml = !unlocked
          ? `<br/><span class="shop-lock-tag">🔒 ${escHtml(_shopUnlockText(it))}</span>`
          : '';
        let petExtraHtml = '';
        if (type === 'pet') {
          const petXp = (saveData.petXp && typeof saveData.petXp === 'object') ? (saveData.petXp[it.id] || 0) : (typeof saveData.petXp === 'number' && eq ? saveData.petXp : 0);
          const stageInfo = typeof getPetStage === 'function' ? getPetStage(petXp) : { stage: petXp >= 30 ? 2 : (petXp >= 10 ? 1 : 0), pct: Math.min(100, Math.round((petXp / 30) * 100)) };
          const stNum = typeof stageInfo === 'object' ? (stageInfo.stage || 0) : (stageInfo || 0);
          const stLabel = stNum >= 2 ? L('🌟 光輝', '🌟 Radiant') : (stNum === 1 ? L('🐣 幼體', '🐣 Baby') : L('🥚 蛋', '🥚 Egg'));
          const pct = Math.max(0, Math.min(100, typeof stageInfo === 'object' && stageInfo.pct !== undefined ? stageInfo.pct : Math.round(((petXp % 30) / 30) * 100)));
          const perk = isEN() ? (it.perkEn || it.bonusEn || '') : (it.perkZh || it.bonusZh || '');
          petExtraHtml = `<div style="margin-top:4px;font-size:10.5px;color:#cbd5e1;">
            <span style="background:rgba(250,204,21,0.18);color:#fef08a;padding:1px 6px;border-radius:8px;font-weight:700;">${stLabel}</span>
            ${perk ? `<span style="margin-left:4px;color:#93c5fd;">${escHtml(perk)}</span>` : ''}
            <div style="height:5px;background:rgba(255,255,255,0.14);border-radius:4px;margin-top:4px;overflow:hidden;"><div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#38bdf8,#facc15);"></div></div>
          </div>`;
        }
        const btnLabel = eq
          ? L('裝備中','Equipped')
          : (owned ? L('換上','Equip') : (!unlocked ? L('🔒 未解鎖','🔒 Locked') : L('購買','Buy')));
        const btnCls = owned ? 'mini-btn owned' : (isGem ? 'mini-btn gem-btn' : 'mini-btn');
        const btnDisabled = (!owned && (!unlocked || !canAfford)) ? 'disabled' : '';

        html += `<div class="shop-item ${eq?'equipped':''} ${!unlocked?'locked':''}">
          <div class="shop-item-main">
            <span class="shop-swatch" style="background:${swatchBg};">${swatchIcon}</span>
            <div class="shop-meta">
              <b>${escHtml(isEN()?it.en:it.zh)}</b>
              ${pricePill}${lockHtml}${petExtraHtml}
            </div>
          </div>
          <button type="button" class="${btnCls}" data-type="${type}" data-id="${escHtml(it.id)}" ${btnDisabled}>${btnLabel}</button>
        </div>`;
      });
      html += `</div>`;
    }

    html += `<button class="start-btn" id="btn-close-modal">${L('返回冒險','Back')}</button>`;
    modalContent.innerHTML = html;
    modalOverlay.classList.remove('hidden');

    modalContent.querySelectorAll('[data-stab]').forEach(b => {
      b.onclick = () => { sfx.select(); showShopModal(b.dataset.stab); };
    });

    modalContent.querySelectorAll('.mini-btn[data-type]').forEach(b => {
      b.onclick = () => {
        const type = b.dataset.type, id = b.dataset.id;
        const it = findItem(type, id);
        if (!it) return;
        if (type === 'char') {
          const charName = isEN() ? (it.labelEn || it.en || id) : (it.labelZh || it.zh || id);
          let owned = isCharUnlockedSafe(id);
          if (!owned) {
            let res;
            if (typeof unlockChar === 'function') {
              res = unlockChar(id);
            } else {
              const price = it.price || 0;
              if (saveData.coins >= price) {
                saveData.coins -= price;
                if (!Array.isArray(saveData.ownedChars)) saveData.ownedChars = ['mage'];
                if (!saveData.ownedChars.includes(id)) saveData.ownedChars.push(id);
                res = { ok: true };
              } else {
                res = { ok: false, reason: 'coins' };
              }
            }
            if (!res || !res.ok) {
              if (typeof sfx.wrong === 'function') sfx.wrong();
              if (typeof showFairyHint === 'function') showFairyHint(L('金幣不足，快去冒險答題儲金幣啦！', 'Not enough coins! Earn more on your adventure!'), 3.2);
              return;
            }
            owned = true;
            if (typeof sfx.win === 'function') sfx.win();
            else if (typeof sfx.victory === 'function') sfx.victory();
            else sfx.unlock();
            if (typeof showFairyHint === 'function') showFairyHint(L(`🎉 成功解鎖角色「${charName}」！`, `🎉 Unlocked "${charName}"!`), 3.8);
          } else {
            sfx.select();
          }
          if (owned) {
            const ap = getActiveProfileSafe();
            if (ap && typeof updateProfileMeta === 'function') updateProfileMeta(ap.id, { avatarId: id });
          }
          persistSave();
          updateHUD();
          if (typeof applyLanguageUI === 'function') applyLanguageUI();
          showShopModal('chars');
          return;
        }
        const ownedArr = getOwnedArr(type);
        const equipKey = getEquipKey(type);
        let owned = it.id === 'none' || ownedArr.includes(id);
        if (!owned && !checkUnlocked(it)) {
          sfx.wrong();
          showFairyHint(`🔒 ${_shopUnlockText(it)}`, 3.2);
          return;
        }
        const currency = it.currency || 'coins';
        const price = it.price || 0;
        if (!owned) {
          if (currency === 'gems') {
            if (saveData.gems >= price) {
              saveData.gems -= price;
              ownedArr.push(id);
              owned = true;
              sfx.unlock();
            } else {
              sfx.wrong();
              return;
            }
          } else {
            if (saveData.coins >= price) {
              saveData.coins -= price;
              ownedArr.push(id);
              owned = true;
              sfx.unlock();
            } else {
              sfx.wrong();
              return;
            }
          }
        } else {
          sfx.select();
        }
        if (owned) {
          saveData[equipKey] = id;
        }
        persistSave();
        updateHUD();
        showShopModal(safeTab);
      };
    });

    document.getElementById('btn-close-modal').onclick = closeModal;
  }

  function showSpellbookModal(tab = 'badges') {
    modalContent.dataset.modal = 'spellbook';
    let body = '';
    if (tab==='badges') body = `<div class="badge-grid">` + BADGE_CATALOG.map(b => { const got=saveData.badges.includes(b.id); return `<div class="badge-card ${got?'earned':''}"><b>${b.icon} ${isEN()?b.en:b.zh}</b><br/><span style="font-size:11px;color:#cbd5e1;">${got?'✅ ':'🔒 '}${isEN()?b.dEn:b.dZh}</span></div>`; }).join('') + `</div>`;
    else if (tab==='stickers') {
      const cat = (typeof STICKER_CATALOG !== 'undefined' && Array.isArray(STICKER_CATALOG)) ? STICKER_CATALOG : [];
      const ownedSt = saveData.stickers || {};
      const hasSt = (id) => Array.isArray(ownedSt) ? ownedSt.includes(id) : Boolean(ownedSt[id]);
      if (cat.length === 0) {
        body = `<p style="padding:18px 0;color:#93c5fd;">${L('探索各個島嶼即可發現隱藏貼紙！','Explore each island to discover hidden stickers!')}</p>`;
      } else {
        body = `<div class="badge-grid">` + cat.map(s => {
          const got = hasSt(s.id);
          const nm = isEN() ? (s.en || s.nameEn || s.id) : (s.zh || s.nameZh || s.id);
          return `<div class="badge-card ${got?'earned':''}" style="${got?'':'opacity:0.55;filter:grayscale(1);'}"><b>${got ? (s.icon || '🌟') : '❔'} ${escHtml(got ? nm : L('未發現','Locked'))}</b><br/><span style="font-size:11px;color:#cbd5e1;">${got ? '✅ ' + escHtml(isEN()?(s.hintEn||''):(s.hintZh||'')) : '🔒 ' + escHtml(isEN()?(s.world||''):(s.world||''))}</span></div>`;
        }).join('') + `</div>`;
      }
    }
    else if (tab==='wrong') body = saveData.wrongBank.length===0 ? `<p style="padding:18px 0;color:#86efac;">${L('🎉 目前無錯題記錄！','🎉 No mistakes yet!')}</p>` : saveData.wrongBank.slice(0,6).map((w,idx)=>`<div class="stat-row"><div><b>${w.text}</b> <span style="font-size:11px;color:#93c5fd;">(P${w.grade})</span></div><button class="mini-btn" data-widx="${idx}">${L('溫習 (+1💎)','Review (+1💎)')}</button></div>`).join('');
    else if (tab==='bestiary') { const e=Object.entries(saveData.bestiary); body = e.length===0 ? `<p style="padding:18px 0;">${L('未有淨化記錄','No monsters purified yet')}</p>` : e.map(([n,c])=>`<div class="stat-row"><span>👾 <b>${n}</b></span><span style="color:#fde047;">×${c}</span></div>`).join(''); }
    else {
      const d = saveData.daily || {};
      if (!Array.isArray(saveData.dailyClaimedIds)) saveData.dailyClaimedIds = [];
      const tasks = [
        { id: 'fastCasts', label: L('⚡ 閃電施法','⚡ Lightning Casts'), cur: Math.min(3, d.fastCasts || 0), max: 3 },
        { id: 'puzzles',   label: L('🌉 關卡機關解謎','🌉 Stage Puzzles'), cur: Math.min(2, d.puzzles || 0), max: 2 },
        { id: 'minigames', label: L('🎮 趣味小遊戲','🎮 Mini-Games'), cur: Math.min(2, d.minigames || 0), max: 2 }
      ];
      const doneCount = tasks.filter(t => t.cur >= t.max).length;
      const streak = saveData.loginStreak || 1;
      const streakHtml = `<div class="stat-row" style="background:rgba(250,204,21,0.12);border:1px solid rgba(250,204,21,0.35);margin-bottom:8px;">
        <span>🔥 ${L(`連續打卡：<b>${streak}</b> 天`, `Login Streak: <b>${streak}</b> day${streak>1?'s':''}`)}</span>
        <span style="font-size:11.5px;color:#fde047;">${streak >= 7 ? L('🏅 7日貼紙已達成！','🏅 7-Day Sticker Earned!') : L(`再 ${7-streak} 日解鎖特別貼紙`, `${7-streak}d to Bonus Sticker`)}</span>
      </div>`;
      const tasksHtml = tasks.map(t => {
        const done = t.cur >= t.max;
        const claimed = saveData.dailyClaimedIds.includes(t.id);
        const rightHtml = claimed
          ? `<span style="color:#86efac;font-size:12px;">✅ ${L('已領','Claimed')}</span>`
          : (done
            ? `<button type="button" class="mini-btn" data-dclaim="${t.id}">${L('領取 +15 🪙','Claim +15 🪙')}</button>`
            : `<b>${t.cur} / ${t.max}</b>`);
        return `<div class="stat-row"><span>${t.label}</span>${rightHtml}</div>`;
      }).join('');
      const grandClaimed = Boolean(d.rewardClaimed);
      const grandHtml = (doneCount >= 3 && !grandClaimed)
        ? `<button type="button" class="start-btn" id="btn-claim-daily" style="margin-top:8px;">${L('👑 開啟黃金每日寶箱 (+50 🪙 +2 💎)','👑 Open Grand Daily Chest (+50 🪙 +2 💎)')}</button>`
        : (grandClaimed
          ? `<div class="stat-row" style="justify-content:center;color:#86efac;margin-top:8px;"><b>${L('✅ 今日黃金寶箱已領取！','✅ Grand Daily Chest Claimed!')}</b></div>`
          : `<p style="margin-top:8px;color:#93c5fd;">${L(`已完成 ${doneCount}/3 項！全部完成可開啟黃金每日寶箱 (+50 🪙 +2 💎)！`, `${doneCount}/3 done! Finish all 3 to open the Grand Chest (+50 🪙 +2 💎)!`)}</p>`);
      body = streakHtml + tasksHtml + grandHtml;
    }
    const stickerCatLen = (typeof STICKER_CATALOG !== 'undefined' && Array.isArray(STICKER_CATALOG)) ? STICKER_CATALOG.length : 0;
    const stickerOwnedObj = saveData.stickers || {};
    const stickerOwnedCount = Array.isArray(stickerOwnedObj) ? stickerOwnedObj.length : Object.keys(stickerOwnedObj).filter(k => stickerOwnedObj[k]).length;
    modalContent.innerHTML = `<h1>${L('📖 魔法書、徽章與圖鑑','📖 Spellbook & Badges')}</h1>
      <div class="tab-bar">
        <button class="tab-btn ${tab==='badges'?'active':''}" data-t="badges">${L(`🏅 徽章 (${saveData.badges.length}/${BADGE_CATALOG.length})`,`🏅 Badges (${saveData.badges.length}/${BADGE_CATALOG.length})`)}</button>
        <button class="tab-btn ${tab==='stickers'?'active':''}" data-t="stickers">${L(`🌟 貼紙 (${stickerOwnedCount}/${stickerCatLen})`,`🌟 Stickers (${stickerOwnedCount}/${stickerCatLen})`)}</button>
        <button class="tab-btn ${tab==='wrong'?'active':''}" data-t="wrong">${L(`錯題 (${saveData.wrongBank.length})`,`Review (${saveData.wrongBank.length})`)}</button>
        <button class="tab-btn ${tab==='bestiary'?'active':''}" data-t="bestiary">${L('圖鑑','Bestiary')}</button>
        <button class="tab-btn ${tab==='daily'?'active':''}" data-t="daily">${L('每日任務','Daily')}</button>
      </div>${body}<button class="start-btn" style="margin-top:8px;" id="btn-close-modal">${L('關閉','Close')}</button>`;
    modalOverlay.classList.remove('hidden');
    modalContent.querySelectorAll('.tab-btn').forEach(b=>b.onclick=()=>showSpellbookModal(b.dataset.t));
    modalContent.querySelectorAll('[data-widx]').forEach(b=>b.onclick=()=>{const i=parseInt(b.dataset.widx,10);closeModal();startEncounter('wrongReview',i,saveData.wrongBank[i]);});
    modalContent.querySelectorAll('[data-dclaim]').forEach(b=>{
      b.onclick=()=>{
        const tid = b.dataset.dclaim;
        if (!Array.isArray(saveData.dailyClaimedIds)) saveData.dailyClaimedIds = [];
        if (saveData.dailyClaimedIds.includes(tid)) return;
        saveData.dailyClaimedIds.push(tid);
        saveData.coins += 15;
        persistSave(); sfx.coin(); updateHUD();
        showFairyHint(L('🎁 領取任務獎勵 +15 🪙！', '🎁 Task reward claimed! +15 🪙'), 2.6);
        showSpellbookModal('daily');
      };
    });
    const claimBtn = document.getElementById('btn-claim-daily');
    if (claimBtn) {
      claimBtn.onclick = () => {
        if (!saveData.daily || saveData.daily.rewardClaimed) return;
        saveData.daily.rewardClaimed = true;
        saveData.coins += 50;
        saveData.gems += 2;
        if (typeof updateLoginStreak === 'function') updateLoginStreak();
        persistSave();
        sfx.victory();
        updateHUD();
        showFairyHint(L('👑 黃金每日寶箱開啟！+50 🪙 +2 💎','👑 Grand Daily Chest Opened! +50 🪙 +2 💎'), 3.8);
        showSpellbookModal('daily');
      };
    }
    document.getElementById('btn-close-modal').onclick = closeModal;
  }

  function showDashboardModal(viewProfileId = null) {
    modalContent.dataset.modal = 'dashboard';
    const profiles = getProfilesSafe();
    const active = getActiveProfileSafe();
    const targetId = viewProfileId || (active ? active.id : profiles[0].id);
    const target = profiles.find(p => p.id === targetId) || active || profiles[0];
    const targetSave = (active && target.id === active.id) ? saveData : (target.data || saveData);
    const tStats = targetSave.stats || {};
    const entries = Object.entries(tStats);
    const targetName = target.nickname || (targetSave.nickname || safePlayerName());
    const targetAv = getAvatarMeta(target.avatarId);
    const targetGrade = targetSave.grade || target.grade || mathGen.grade;

    let totalRapid = 0, totalGuess = 0, totalTimeout = 0;
    entries.forEach(([, v]) => {
      totalRapid += (v.rapidWrong || 0);
      totalGuess += (v.guessCount || 0);
      totalTimeout += (v.timeoutCount || 0);
    });

    const inputMode = isInputModeOn();
    const selectorHtml = `<div class="report-profile-strip">
      ${profiles.map(p => {
        const av = getAvatarMeta(p.avatarId);
        return `<button type="button" class="report-profile-btn ${p.id === target.id ? 'active' : ''}" data-rep-pid="${escHtml(p.id)}">${av.icon} ${escHtml(p.nickname || L('小魔法師','Mage'))} P${p.grade || 3}</button>`;
      }).join('')}
    </div>`;

    const flagsHtml = `<div class="report-flags-row">
      <div class="report-flag-card"><b>${totalRapid}</b>${L('⚡ 快按錯', '⚡ Rapid Wrong')}</div>
      <div class="report-flag-card"><b>${totalGuess}</b>${L('🎲 重試猜測', '🎲 Retries')}</div>
      <div class="report-flag-card"><b>${totalTimeout}</b>${L('⏰ 超時', '⏰ Timeouts')}</div>
    </div>`;

    const rapidBadgeHtml = totalRapid >= 3
      ? `<div class="rapid-badge">${L('⚡ 偵測到多次快按錯，建議提醒小朋友先讀題', '⚡ Multiple rapid wrong taps detected — gently remind your child to read first')}</div>`
      : '';

    const rows = entries.length === 0
      ? `<p style="padding:14px 0;">${L('未有作答數據，開始冒險答題後會自動統計！','No stats yet—data updates as your child plays!')}</p>`
      : entries.map(([k,v]) => {
          const acc = Math.round(v.correct / Math.max(1, v.total) * 100);
          const avg = (v.totalTime / Math.max(1, v.total)).toFixed(1);
          return `<div class="stat-row"><span>📘 <b>${escHtml(k)}</b> (${v.total})</span><span style="color:${acc>=75?'#86efac':'#fca5a5'};">${L(`正確率 ${acc}% · 平均 ${avg}s`,`${acc}% Acc · Avg ${avg}s`)}</span></div>`;
        }).join('');

    modalContent.innerHTML = `<h1>${L('📊 家長 / 老師學習報告','📊 Parent / Teacher Report')}</h1>
      ${selectorHtml}
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:8px;flex-wrap:wrap;">
        <span style="font-size:12.5px;color:#dbeafe;">${targetAv.icon} <b>${escHtml(targetName)}</b> (P${targetGrade}) · 🪙 ${targetSave.coins || 0} · 🏅 ${(targetSave.badges || []).length}/${BADGE_CATALOG.length}</span>
        <button type="button" class="input-mode-toggle ${inputMode ? 'active' : ''}" id="btn-rep-input-mode">${inputMode ? L('✍️ 輸入模式：開','✍️ Input Mode: ON') : L('✍️ 輸入模式：關','✍️ Input Mode: OFF')}</button>
      </div>
      ${flagsHtml}
      ${rapidBadgeHtml}
      ${rows}
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px;">
        <button class="start-btn" style="background:linear-gradient(135deg,#38bdf8,#0284c7);color:#fff;box-shadow:0 4px 0 #075985;" id="btn-copy-rep">${L('📋 複製報告','📋 Copy Summary')}</button>
        <button class="start-btn" id="btn-close-modal">${L('關閉','Close')}</button>
      </div>`;
    modalOverlay.classList.remove('hidden');

    modalContent.querySelectorAll('[data-rep-pid]').forEach(btn => {
      btn.onclick = () => showDashboardModal(btn.dataset.repPid);
    });
    const repModeBtn = document.getElementById('btn-rep-input-mode');
    if (repModeBtn) repModeBtn.onclick = () => {
      sfx.select();
      toggleInputMode();
      showDashboardModal(target.id);
    };
    document.getElementById('btn-copy-rep').onclick = (e) => {
      const txt = `Math Island 3D | ${targetName} (P${targetGrade}) | Coins: ${targetSave.coins || 0} | Badges: ${(targetSave.badges || []).length}/${BADGE_CATALOG.length} | RapidWrong: ${totalRapid} | Retries: ${totalGuess} | Timeouts: ${totalTimeout}\n`
        + entries.map(([k,v]) => `${k}: ${Math.round(v.correct/Math.max(1,v.total)*100)}% (${v.total} Qs)`).join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(()=>{});
      e.target.textContent = L('✅ 已複製！','✅ Copied!');
    };
    document.getElementById('btn-close-modal').onclick = closeModal;
  }

  function startMemoryMiniGame(altar) {
    let deck = [];
    let isMathPairs = false;
    if (typeof generateMathMatchPairs === 'function') {
      const pairs = generateMathMatchPairs(mathGen.grade, 6);
      if (Array.isArray(pairs) && pairs.length >= 6) {
        isMathPairs = true;
        pairs.slice(0, 6).forEach((pr, idx) => {
          const leftTxt = pr.a !== undefined ? pr.a : (pr.left || pr.expr || String(idx));
          const rightTxt = pr.b !== undefined ? pr.b : (pr.right || pr.val || pr.ans || String(idx));
          deck.push({ pairId: idx, text: String(leftTxt) });
          deck.push({ pairId: idx, text: String(rightTxt) });
        });
      }
    }
    if (!deck.length) {
      ['🌟','🔮','🔥','⚡','💎','🍀'].forEach((s, idx) => {
        deck.push({ pairId: idx, text: s });
        deck.push({ pairId: idx, text: s });
      });
    }
    deck = shuffle(deck);
    let flipped=[], matched=0, lock=false;
    modalContent.innerHTML = `<h1>${isEN()?altar.en:altar.zh}</h1><p>${isMathPairs ? L('配對 6 組算式與答案贏取 <b>+30 🪙 與 +1 💎</b>！','Match all 6 math expression pairs for <b>+30 🪙 & +1 💎</b>!') : L('配對全部 6 組贏取 <b>+30 🪙 與 +1 💎</b>！','Match all 6 pairs for <b>+30 🪙 & +1 💎</b>!')}</p><div class="mem-grid" id="mem-grid"></div><button class="icon-btn" id="btn-close-modal">${L('關閉','Close')}</button>`;
    modalOverlay.classList.remove('hidden');
    const grid = document.getElementById('mem-grid');
    deck.forEach((item, i) => {
      const card=document.createElement('button'); card.className='mem-card'; card.textContent='✨';
      card.style.fontSize = isMathPairs && item.text.length > 3 ? '14px' : '';
      card.onclick=()=>{
        if(lock||card.classList.contains('flipped')||card.classList.contains('matched'))return;
        card.classList.add('flipped');card.textContent=item.text;sfx.tone(520+i*25,0.08,'sine',0.1);flipped.push({card,pairId:item.pairId});
        if(flipped.length===2){lock=true;const[a,b]=flipped;if(a.pairId===b.pairId){a.card.classList.add('matched');b.card.classList.add('matched');matched++;sfx.coin();flipped=[];lock=false;if(matched===6){altar.done=true;if(!saveData.clearedAltars||typeof saveData.clearedAltars!=='object')saveData.clearedAltars={};const aKey=`${state.worldId}_${altar.id}`;const isFirst=!saveData.clearedAltars[aKey];if(isFirst){saveData.clearedAltars[aKey]=true;saveData.coins+=30;saveData.gems++;}else{saveData.coins+=10;}saveData.daily.minigames++;persistSave();updateHUD();sfx.victory();setTimeout(()=>{closeModal();showFairyHint(isFirst?L('記憶大師！贏得 +30 金幣同 1 粒寶石！','Memory Master! +30 Coins & +1 Gem!'):L('重玩通關！獲得 +10 金幣！','Replayed! +10 Coins!'),4.5);},450);}}else{setTimeout(()=>{a.card.classList.remove('flipped');a.card.textContent='✨';b.card.classList.remove('flipped');b.card.textContent='✨';flipped=[];lock=false;},720);}}
      }; grid.appendChild(card);
    });
    document.getElementById('btn-close-modal').onclick = closeModal;
  }

  function startCatcherMiniGame(altar) {
    const rule = (typeof generateCatcherRule === 'function') ? generateCatcherRule(mathGen.grade) : null;
    const ruleText = rule
      ? (isEN() ? (rule.labelEn || rule.en || 'Catch matching numbers!') : (rule.labelZh || rule.zh || '接住符合規則嘅數字！'))
      : L('左右移動接住寶物，避開暗影球！','Move left/right to catch treasures & dodge dark orbs!');
    modalContent.innerHTML = `<h1>${isEN()?altar.en:altar.zh} (15s)</h1><p style="color:#fde047;font-weight:800;">${escHtml(ruleText)}</p><canvas id="catcher-canvas" width="440" height="240"></canvas><div id="catcher-score" style="font-size:16px;font-weight:900;color:#fde047;margin:6px 0;">0</div><button class="icon-btn" id="btn-close-modal">${L('結束','Stop')}</button>`;
    modalOverlay.classList.remove('hidden');
    const c=document.getElementById('catcher-canvas'), ctx=c.getContext('2d');
    let bx=220, score=0, tl=15.0, running=true; const drops=[];
    c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();bx=((e.clientX-r.left)/r.width)*c.width;});
    document.getElementById('btn-close-modal').onclick=()=>{running=false;closeModal();};
    let last=performance.now();
    function tick(now){
      if(!running)return; const dt=Math.min(0.05,(now-last)/1000); last=now; tl-=dt;
      if(Math.random()<dt*3.2) {
        if (rule && Array.isArray(rule.good) && Array.isArray(rule.bad) && rule.good.length && rule.bad.length) {
          const isBad = Math.random() < 0.35;
          const pool = isBad ? rule.bad : rule.good;
          const val = pool[randInt(0, pool.length - 1)];
          drops.push({ x:randInt(30,c.width-30), y:-14, vy:randInt(105,160), bad:isBad, label:String(val) });
        } else {
          drops.push({ x:randInt(24,c.width-24), y:-12, vy:randInt(110,175), bad:Math.random()<0.25, label:'' });
        }
      }
      ctx.clearRect(0,0,c.width,c.height); ctx.fillStyle='#38bdf8'; ctx.beginPath(); ctx.roundRect(bx-34,c.height-28,68,18,9); ctx.fill();
      ctx.fillStyle='#fde047'; ctx.font='bold 16px sans-serif'; ctx.textAlign='center'; ctx.fillText('🎩',bx,c.height-13);
      for(let i=drops.length-1;i>=0;i--){
        const d=drops[i]; d.y+=d.vy*dt;
        if (d.label) {
          ctx.fillStyle = d.bad ? '#475569' : '#0ea5e9';
          ctx.beginPath(); ctx.arc(d.x, d.y, 18, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = d.bad ? '#94a3b8' : '#fef08a'; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(d.label, d.x, d.y); ctx.textBaseline = 'alphabetic';
        } else {
          ctx.font='22px sans-serif'; ctx.fillText(d.bad?'👾':'🌟',d.x,d.y);
        }
        if(d.y>c.height-34&&d.y<c.height-6&&Math.abs(d.x-bx)<40){if(d.bad){score=Math.max(0,score-5);sfx.wrong();}else{score+=5;sfx.coin();}drops.splice(i,1);}
        else if(d.y>c.height+24)drops.splice(i,1);
      }
      document.getElementById('catcher-score').textContent=L(`得分：${score} ｜ 剩餘：${Math.max(0,Math.ceil(tl))}s`,`Score: ${score} | Time: ${Math.max(0,Math.ceil(tl))}s`);
      if(tl<=0){running=false;altar.done=true;if(!saveData.clearedAltars||typeof saveData.clearedAltars!=='object')saveData.clearedAltars={};const aKey=`${state.worldId}_${altar.id}`;const isFirst=!saveData.clearedAltars[aKey];const rw=isFirst?Math.max(15,score):10;if(isFirst){saveData.clearedAltars[aKey]=true;saveData.coins+=rw;saveData.gems++;}else{saveData.coins+=rw;}saveData.daily.minigames++;persistSave();updateHUD();sfx.victory();closeModal();showFairyHint(isFirst?L(`接寶完成！+${rw} 金幣 +1 寶石！`,`Great catch! +${rw} Coins & +1 Gem!`):L(`重玩完成！+${rw} 金幣！`,`Replayed! +${rw} Coins!`),4.5);return;}
      requestAnimationFrame(tick);
    } requestAnimationFrame(tick);
  }

  function startBonusQuiz(ev) {
    if (state.activeEncounter || state.victory) return;
    const eq = (ev && ev.eq) ? ev.eq : mathGen.generate('combat', 4);
    startEncounter('bonusQuiz', ev, eq);
  }

  function openDiceShrineModal(ev) {
    if (ev && (ev.done || ev.rolling)) return;
    if (activeDiceInterval !== null) { clearInterval(activeDiceInterval); activeDiceInterval = null; }
    activeDiceEvent = ev || null;
    modalContent.dataset.modal = 'dice';
    const diceFaces = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    const ways = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
    const probBarsSvg = `<svg viewBox="0 0 264 78" style="width:100%;max-width:290px;margin:4px auto 6px;display:block;background:rgba(15,23,42,0.55);border-radius:8px;padding:4px 0;">
      ${ways.map((w, idx) => {
        const sum = idx + 2;
        const h = w * 8;
        const x = 10 + idx * 22;
        const fill = sum === 7 ? '#facc15' : (sum >= 8 ? '#a855f7' : '#38bdf8');
        return `<rect x="${x}" y="${58 - h}" width="16" height="${h}" rx="3" fill="${fill}" opacity="${sum===7?1:0.82}"/>
          <text x="${x + 8}" y="${54 - h}" text-anchor="middle" fill="#e2e8f0" font-size="8" font-weight="bold">${w}</text>
          <text x="${x + 8}" y="71" text-anchor="middle" fill="#cbd5e1" font-size="9">${sum}</text>`;
      }).join('')}
    </svg>`;
    let rolling = false;
    modalContent.innerHTML = `
      <h1>${L('🎲 幸運骰子神龕','🎲 Lucky Dice Shrine')}</h1>
      <p>${L('估中兩粒骰仔嘅總和（單/雙 或 大/小），贏取 <b>+15～35 🪙</b>！估錯唔會扣金幣！','Guess the sum of two dice (Odd/Even or High/Low) to win <b>+15–35 🪙</b>! Zero penalty on miss!')}</p>
      <div class="dice-row">
        <div class="dice-box" id="dice-a">⚄</div>
        <div class="dice-box" id="dice-b">⚂</div>
      </div>
      <div style="font-size:11px;color:#93c5fd;margin-top:2px;">${L('📊 兩粒骰仔總和機率分佈（7 最易出現 6/36 = 1/6，2 同 12 最少 1/36）','📊 2d6 Sum Probability (7 is most likely: 6/36 = 1/6; 2 & 12 rarest: 1/36)')}</div>
      ${probBarsSvg}
      <div id="dice-result" style="min-height:24px;font-weight:800;font-size:14px;color:#fde047;margin-bottom:6px;"></div>
      <div class="dice-choice-grid" id="dice-choices">
        <button type="button" class="start-btn" style="font-size:14px;padding:9px 10px;" data-guess="odd">${L('單數 (Odd)','Odd')}</button>
        <button type="button" class="start-btn" style="font-size:14px;padding:9px 10px;background:linear-gradient(135deg,#38bdf8,#0284c7);color:#fff;box-shadow:0 4px 0 #075985;" data-guess="even">${L('雙數 (Even)','Even')}</button>
        <button type="button" class="start-btn" style="font-size:14px;padding:9px 10px;background:linear-gradient(135deg,#a855f7,#7e22ce);color:#fff;box-shadow:0 4px 0 #581c87;" data-guess="high">${L('大 (≥ 8)','High (≥ 8)')}</button>
        <button type="button" class="start-btn" style="font-size:14px;padding:9px 10px;background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;box-shadow:0 4px 0 #14532d;" data-guess="low">${L('小 (≤ 7)','Low (≤ 7)')}</button>
      </div>
      <button type="button" class="icon-btn" id="btn-close-modal" style="margin-top:6px;">${L('關閉','Close')}</button>
    `;
    modalOverlay.classList.remove('hidden');
    const dieA = document.getElementById('dice-a');
    const dieB = document.getElementById('dice-b');
    const resEl = document.getElementById('dice-result');
    const choiceBtns = modalContent.querySelectorAll('[data-guess]');
    const markEventDone = () => {
      if (!ev) return;
      ev.done = true;
      ev.rolling = false;
      if (Array.isArray(state.bonusEvents)) {
        const bi = state.bonusEvents.indexOf(ev);
        if (bi >= 0) state.bonusEvents.splice(bi, 1);
      }
    };
    choiceBtns.forEach(btn => {
      btn.onclick = () => {
        if (rolling || (ev && (ev.done || ev.rolling))) return;
        rolling = true;
        if (ev) ev.rolling = true;
        if (activeDiceInterval !== null) { clearInterval(activeDiceInterval); activeDiceInterval = null; }
        const guess = btn.dataset.guess;
        choiceBtns.forEach(b => { b.disabled = true; b.style.opacity = '0.55'; });
        dieA.classList.add('rolling');
        dieB.classList.add('rolling');
        resEl.textContent = L('🎲 擲骰中...','🎲 Rolling...');
        if (typeof sfx.dice === 'function') sfx.dice();
        else sfx.select();
        let ticks = 0;
        activeDiceInterval = setInterval(() => {
          dieA.textContent = diceFaces[randInt(1, 6)];
          dieB.textContent = diceFaces[randInt(1, 6)];
          ticks++;
          if (ticks >= 8) {
            clearInterval(activeDiceInterval);
            activeDiceInterval = null;
            rolling = false;
            const a = randInt(1, 6), b = randInt(1, 6), sum = a + b;
            dieA.textContent = diceFaces[a];
            dieB.textContent = diceFaces[b];
            dieA.classList.remove('rolling');
            dieB.classList.remove('rolling');
            const won = (guess === 'odd' && sum % 2 === 1)
              || (guess === 'even' && sum % 2 === 0)
              || (guess === 'high' && sum >= 8)
              || (guess === 'low' && sum <= 7);
            if (won) {
              const reward = randInt(15, 35);
              saveData.coins += reward;
              persistSave();
              updateHUD();
              sfx.victory();
              resEl.style.color = '#86efac';
              resEl.textContent = L(`🎉 ${a} + ${b} = ${sum}！估中咗！+${reward} 🪙`, `🎉 ${a} + ${b} = ${sum}! Winner! +${reward} 🪙`);
              spawnParticles(state.player.x, state.player.y+1.4, state.player.z, [1,0.9,0.25], 24, 6.2);
              spawnWorldPop(state.player.x, state.player.y+2.2, state.player.z, `🎲 +${reward} 🪙`, '#fef08a');
            } else {
              sfx.select();
              resEl.style.color = '#fde047';
              resEl.textContent = L(`😊 ${a} + ${b} = ${sum}！差少少，下次一定估中！（唔扣金幣）`, `😊 ${a} + ${b} = ${sum}! So close — try again next shrine! (No coins lost)`);
            }
            markEventDone();
          }
        }, 70);
      };
    });
    document.getElementById('btn-close-modal').onclick = () => {
      if (activeDiceInterval !== null) { clearInterval(activeDiceInterval); activeDiceInterval = null; }
      if (ev && !ev.done) ev.rolling = false;
      closeModal();
    };
  }

