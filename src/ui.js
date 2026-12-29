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
        uiVignette=document.getElementById('bullet-vignette'), uiActionPrompt=document.getElementById('action-prompt');

  function safePlayerName() {
    return typeof getPlayerName === 'function' ? getPlayerName() : ((saveData.nickname && saveData.nickname.trim()) || L('小魔法師', 'Young Mage'));
  }

  function updateHUD() {
    const pName = safePlayerName();
    if (uiPlayer) {
      uiPlayer.textContent = `🧙 ${pName}`;
      uiPlayer.title = L('修改暱稱 / 主選單', 'Edit Nickname / Menu');
    }
    if (uiBtnHome) uiBtnHome.title = L('主選單', 'Main Menu');
    uiHearts.textContent = '❤️'.repeat(state.hearts) + '🤍'.repeat(Math.max(0, state.maxHearts - state.hearts));
    uiCoins.textContent = saveData.coins; uiGems.textContent = saveData.gems;
    uiCombo.textContent = L(`🔥 連擊 ${mathGen.streak}/3${mathGen.streak>=3?' 🌟大招！':''}`, `🔥 Combo ${mathGen.streak}/3${mathGen.streak>=3?' 🌟ULT!':''}`);
  }

  if (uiPlayer) uiPlayer.onclick = () => { sfx.select(); showStartModal(); };
  if (uiBtnHome) uiBtnHome.onclick = () => { sfx.select(); showStartModal(); };

  function updateQuest() {
    const w = state.worldId, doneLocks = state.locks.filter(l=>l.unlocked).length, totalLocks = state.locks.length || 2;
    const wIdx = Math.max(0, WORLDS.findIndex(x => x.id === w));
    const wMeta = WORLDS[wIdx] || WORLDS[0];
    const nextMeta = WORLDS[(wIdx + 1) % WORLDS.length];
    if (w === 'sky') {
      if (!state.stageUnlocked) { uiQuestTitle.textContent=L('☁️ 第 1 關：晨曦浮空島','☁️ Stage 1: Sky Meadow'); uiQuestDesc.textContent=L('站上石門前正確數字石台 0.5 秒拼合斷橋！','Stand on the matching number pad (0.5s) to build the bridge!'); }
      else if (state.boss.active) { uiQuestTitle.textContent=L(`☁️ 第 1 關 Boss：暗影大法師 (${state.boss.hp}/3)`,`☁️ Stage 1 Boss: Archmage (${state.boss.hp}/3)`); uiQuestDesc.textContent=L('過橋擊退暗影怪並破除水晶塔 3 層護盾！','Cross the bridge and break 3 shields at the north tower!'); }
      else { uiQuestTitle.textContent=L('🏆 第 1 關通關！','🏆 Stage 1 Cleared!'); uiQuestDesc.textContent=L('前往第 2 關「🏜️ 黃金金字塔」！','Head to Stage 2: Golden Pyramid!'); }
    } else if (w === 'pyramid') {
      if (doneLocks < totalLocks) { uiQuestTitle.textContent=L(`🏜️ 第 2 關：攀登黃金金字塔 (${doneLocks}/${totalLocks} 方尖碑)`,`🏜️ Stage 2: Golden Pyramid (${doneLocks}/${totalLocks} Obelisks)`); uiQuestDesc.textContent=L('解開方尖碑啟動「🌪️ 魔法彈跳風陣」，一躍登上金字塔頂端！','Unlock Obelisks to power up Wind Jump Pads and leap to the summit!'); }
      else if (state.boss.active) { uiQuestTitle.textContent=L(`🦁 金字塔頂端：獅身人面王 (${state.boss.hp}/3)`,`🦁 Summit Boss: Sphinx (${state.boss.hp}/3)`); uiQuestDesc.textContent=L('搭上 2 層彈跳風陣登頂挑戰獅身人面算術王！','Ride the Tier 2 Boost Pad to the top and challenge the Sphinx!'); }
      else { uiQuestTitle.textContent=L('🏆 第 2 關通關！','🏆 Stage 2 Cleared!'); uiQuestDesc.textContent=L('前往第 3 關「🌋 熔岩齒輪要塞」！','Head to Stage 3: Lava Fortress!'); }
    } else if (w === 'lava') {
      if (!state.stageUnlocked) { uiQuestTitle.textContent=L(`🌋 第 3 關：熔岩齒輪要塞 (${doneLocks}/${totalLocks} 閥門)`,`🌋 Stage 3: Lava Fortress (${doneLocks}/${totalLocks} Valves)`); uiQuestDesc.textContent=L('踏上左右「旋轉巨型石齒輪」前往兩島打開冷卻閥門！','Ride the spinning Stone Gears to open West & East Cooling Valves!'); }
      else if (state.boss.active) { uiQuestTitle.textContent=L(`🔥 火山核心：炎魔齒輪王 (${state.boss.hp}/3)`,`🔥 Core Boss: Inferno King (${state.boss.hp}/3)`); uiQuestDesc.textContent=L('黑曜石橋已冷卻！前往北端核心挑戰炎魔齒輪王！','Obsidian bridge cooled! Cross to face the Inferno Gear King!'); }
      else { uiQuestTitle.textContent=L('🏆 第 3 關通關！','🏆 Stage 3 Cleared!'); uiQuestDesc.textContent=L('前往第 4 關「🌊 星辰海底神殿」！','Head to Stage 4: Sunken Temple!'); }
    } else if (w === 'ocean') {
      if (!state.stageUnlocked) { uiQuestTitle.textContent=L(`🌊 第 4 關：十字星辰神殿 (${doneLocks}/${totalLocks} 珊瑚鎖)`,`🌊 Stage 4: Sunken Temple (${doneLocks}/${totalLocks} Crystals)`); uiQuestDesc.textContent=L('探索東西兩翼解開雙珊瑚鎖，召喚漂浮水母渡輪！','Unlock West & East Coral Wings to summon the Jellyfish Ferry!'); }
      else if (state.boss.active) { uiQuestTitle.textContent=L(`🐉 深海祭壇：潮汐海龍王 (${state.boss.hp}/3)`,`🐉 Boss: Tidal Leviathan (${state.boss.hp}/3)`); uiQuestDesc.textContent=L('搭上發光水母渡輪北上，連破 3 層潮汐護盾！','Ride the glowing Jellyfish Ferry north and defeat the Leviathan!'); }
      else { uiQuestTitle.textContent=L('🏆 第 4 關通關！','🏆 Stage 4 Cleared!'); uiQuestDesc.textContent=L('前往第 5 關「⚖️ 星光天平天空城」！','Head to Stage 5: Balance Citadel!'); }
    } else if (w === 'balance') {
      const b = state.balance;
      if (!b.solved) { uiQuestTitle.textContent=L(`⚖️ 第 5 關：星光天平 (${b.current} / ${b.target})`,`⚖️ Stage 5: Balance Scale (${b.current} / ${b.target})`); uiQuestDesc.textContent=L('按 F 拾取發光砝碼放上右盤，讓天平完全平衡！','Press F on glowing weight orbs until both pans balance!'); }
      else if (state.boss.active) { uiQuestTitle.textContent=L(`✨ 星辰聖壇：平衡星神 (${state.boss.hp}/3)`,`✨ Boss: Equilibrium Astral (${state.boss.hp}/3)`); uiQuestDesc.textContent=L('星光彩虹橋已升起！過橋挑戰平衡星神！','Rainbow Star Bridge raised! Cross to face Equilibrium Astral!'); }
      else { uiQuestTitle.textContent=L(`🏆 第 5 關通關！`,`🏆 Stage 5 Cleared!`); uiQuestDesc.textContent=L(`前往「${nextMeta.icon} ${nextMeta.zh}」！`,`Head to ${nextMeta.icon} ${nextMeta.en}!`); }
    } else {
      if (!state.stageUnlocked && state.locks.length > 0) {
        uiQuestTitle.textContent = `${wMeta.icon} ${isEN()?wMeta.en:wMeta.zh} (${doneLocks}/${totalLocks})`;
        uiQuestDesc.textContent = L(`解開 ${totalLocks} 個魔法機關，啟動通往 Boss 嘅道路！`, `Unlock all ${totalLocks} seals to open the path to the Boss!`);
      } else if (state.boss.active) {
        uiQuestTitle.textContent = `${wMeta.icon} Boss: ${isEN()?state.boss.en:state.boss.zh} (${state.boss.hp}/3)`;
        uiQuestDesc.textContent = L('前往聖壇連破 3 層護盾！', 'Head to the sanctum and break all 3 shields!');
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

  function startEncounter(type, target, customEq = null) {
    if (state.activeEncounter || state.victory) return;
    const eq = customEq || (type==='monster' ? target.eq : (type==='lock' ? target.eq : state.boss.eq));
    const maxTime = mathGen.getBulletTimeSeconds();
    const pName = safePlayerName();
    state.activeEncounter = { type, target, eq, timer:maxTime, maxTime, startAt:performance.now() };
    state.timeScale = 0.22; uiVignette.classList.add('active');

    if (type==='monster') uiCombatTag.textContent = L(`⏱️ 慢動作鎖定：${target.zh}`, `⏱️ Bullet-Time: ${target.en}`);
    else if (type==='lock') uiCombatTag.textContent = L(`🔮 解開機關：${target.zh}`, `🔮 Unlock: ${target.en}`);
    else if (type==='boss') uiCombatTag.textContent = L(`👑 Boss：${state.boss.zh} (${state.boss.hp}/3)`, `👑 Boss: ${state.boss.en} (${state.boss.hp}/3)`);
    else uiCombatTag.textContent = L('📖 錯題溫習挑戰', '📖 Spellbook Review');

    uiCombatEq.textContent = eq.text;
    if (eq.diagram) { uiCombatDiag.innerHTML = eq.diagram; uiCombatDiag.style.display = 'block'; } else uiCombatDiag.style.display = 'none';
    if (type==='boss') {
      uiCombatSub.textContent = mathGen.streak >= 3
        ? L(`🌟 ${pName}，星辰流星雨就緒！雙倍金幣暴擊！`, `🌟 ${pName}, Starlight Ult ready! Double Bonus!`)
        : L(`👑 ${pName}，迎戰 ${state.boss.zh}！限時 ${maxTime} 秒！`, `👑 ${pName}, challenge ${state.boss.en}! ${maxTime}s limit!`);
    } else {
      uiCombatSub.textContent = mathGen.streak >= 3 ? L('🌟 星辰流星雨已就緒！雙倍金幣暴擊！','🌟 Starlight Ultimate Ready! Double Bonus!') : L(`限時 ${maxTime} 秒：越快答對金幣 Bonus 越多！`,`${maxTime}s Limit — Answer fast for Bonus Coins!`);
    }
    uiTimerFill.style.width = '100%'; uiTimerSec.textContent = maxTime + 's';
    uiAnswerGrid.innerHTML = '';
    eq.choices.forEach((val, idx) => {
      const btn = document.createElement('button'); btn.className='ans-btn'; btn.innerHTML=`<span class="kbd">${idx+1}</span>${val}`;
      btn.onclick = () => submitEncounterAnswer(val); uiAnswerGrid.appendChild(btn);
    });
    uiCombatPanel.classList.add('active'); sfx.cast();
  }
  function closeCombatUI() { state.activeEncounter=null; state.timeScale=1.0; uiVignette.classList.remove('active'); uiCombatPanel.classList.remove('active'); }

  function recordTopicStat(topic, correct, sec) {
    if (!saveData.stats[topic]) saveData.stats[topic] = { correct:0, total:0, totalTime:0 };
    saveData.stats[topic].total++; if (correct) saveData.stats[topic].correct++; saveData.stats[topic].totalTime += sec; persistSave();
  }

  function submitEncounterAnswer(val) {
    const enc = state.activeEncounter; if (!enc) return;
    const elapsed = Math.max(0.5, (performance.now()-enc.startAt)/1000), ratio = enc.timer / enc.maxTime;
    if (String(val) === String(enc.eq.ans)) {
      recordTopicStat(enc.eq.topic, true, elapsed); mathGen.streak++; state.player.castAnim = 0.55;
      let bonus = 0, speedMsg = '';
      if (ratio >= 0.65) { bonus=20; speedMsg=L('⚡ 閃電施法！+20 🪙','⚡ Lightning Cast! +20 🪙'); saveData.daily.fastCasts++; if(saveData.daily.fastCasts>=3) awardBadge('speed_mage'); }
      else if (ratio >= 0.35) { bonus=10; speedMsg=L('✨ 精準施法！+10 🪙','✨ Quick Cast! +10 🪙'); }
      const isUlt = mathGen.streak >= 3;
      if (isUlt) { bonus+=15; mathGen.streak=0; speedMsg=L(`🌟 星辰流星雨！+${bonus} 🪙`,`🌟 Starlight Ult! +${bonus} 🪙`); }
      saveData.coins += bonus;
      const wandCol = (SHOP_WANDS.find(w=>w.id===saveData.equippedWand)||SHOP_WANDS[0]).color;

      if (enc.type === 'wrongReview') { saveData.wrongBank.splice(enc.target,1); saveData.gems++; sfx.unlock(); closeCombatUI(); awardBadge('wrong_slayer'); }
      else if (enc.type === 'lock') {
        const lk = enc.target; lk.unlocked = true; saveData.coins += 20; saveData.daily.puzzles++; sfx.unlock(); addCameraKick(0.28);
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
          state.boss.eq = mathGen.generate('combat',4); closeCombatUI(); setTimeout(()=>startEncounter('boss',null), 650);
        } else {
          state.boss.active = false; saveData.bestiary[state.boss.zh+' / '+state.boss.en]=(saveData.bestiary[state.boss.zh+' / '+state.boss.en]||0)+1;
          saveData.coins += 75; saveData.gems += 2; sfx.victory(); addCameraKick(0.9);
          spawnParticles(state.boss.x, state.boss.y+3, state.boss.z, [1,0.9,0.2], 45, 8); closeCombatUI();
          const badgeMap = {sky:'sky_hero', pyramid:'pyramid_hero', lava:'lava_hero', ocean:'ocean_hero', balance:'balance_hero', clockwork:'clockwork_hero', frost:'frost_hero', harbor:'harbor_hero', skyline:'skyline_hero', citadel:'citadel_hero'};
          if (badgeMap[state.worldId]) awardBadge(badgeMap[state.worldId]);
          setTimeout(showVictoryModal, 900);
        }
      }
      persistSave(); updateHUD(); updateQuest();
    } else {
      recordTopicStat(enc.eq.topic, false, elapsed); mathGen.streak=0; sfx.wrong(); addCameraKick(0.35);
      if (enc.type!=='wrongReview' && !saveData.wrongBank.some(w=>w.text===enc.eq.text)) { saveData.wrongBank.unshift({...enc.eq, grade:mathGen.grade}); if(saveData.wrongBank.length>20) saveData.wrongBank.pop(); persistSave(); }
      showFairyHint(enc.eq.hint, 5.5);
      if (state.hearts > 1) { state.hearts--; spawnWorldPop(state.player.x,state.player.y+2.2,state.player.z,L('💥 唔緊要，睇提示再試！','💥 Check the hint & try again!'),'#fca5a5'); }
      else spawnWorldPop(state.player.x,state.player.y+2.2,state.player.z,L('🛡️ 星光護盾保護咗你！','🛡️ Starlight Shield saved you!'),'#93c5fd');
      enc.timer = Math.min(enc.maxTime, enc.timer+5.0); updateHUD();
    }
  }

  // =========================================================================
  // 10. MODALS (10-World Picker, Victory Progression, Shop, Spellbook, Parent Report, Mini-Games)
  // =========================================================================
  const modalOverlay=document.getElementById('modal-overlay'), modalContent=document.getElementById('modal-content');
  function closeModal() { modalOverlay.classList.add('hidden'); }

  function showStartModal() {
    const curName = (typeof saveData.nickname === 'string' && saveData.nickname.trim()) ? saveData.nickname.trim() : safePlayerName();
    modalContent.innerHTML = `
      <div class="lang-switch-bar">
        <button class="lang-pill ${!isEN()?'active':''}" id="m-lang-zh">繁體中文</button>
        <button class="lang-pill ${isEN()?'active':''}" id="m-lang-en">English</button>
      </div>
      <h1>${L('✨ 魔法數學島：符文解密','✨ Math Island 3D: Rune Quest')}</h1>
      <p>${L(`${WORLDS.length} 座截然不同的 3D 冒險世界，搭配 P2–P6 數學題庫！`,`${WORLDS.length} completely unique 3D worlds with P2–P6 math!`)}</p>
      <div class="nickname-bar">
        <span style="font-size:15px;">🧙</span>
        <input id="nickname-input" type="text" maxlength="12" value="${curName.replace(/"/g, '&quot;')}" placeholder="${L('輸入你的小魔法師暱稱','Enter your wizard nickname')}" autocomplete="off" />
        <button type="button" id="btn-rand-name">${L('🎲 隨機','🎲 Random')}</button>
      </div>
      <div class="world-picks">
        ${WORLDS.map(w => `<div class="world-pick ${state.worldId===w.id?'selected':''}" data-w="${w.id}"><b>${w.icon} ${isEN()?w.en:w.zh}</b><span>${isEN()?w.subEn:w.subZh}</span></div>`).join('')}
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
    document.getElementById('m-lang-zh').onclick = () => { saveData.lang='zh'; persistSave(); applyLanguageUI(); showStartModal(); };
    document.getElementById('m-lang-en').onclick = () => { saveData.lang='en'; persistSave(); applyLanguageUI(); showStartModal(); };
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
    state.victory = true;
    const idx = WORLDS.findIndex(w => w.id === state.worldId);
    const nextW = WORLDS[(idx + 1) % WORLDS.length];
    const pName = safePlayerName();
    const isLast = idx === WORLDS.length - 1;
    modalContent.innerHTML = `
      <h1>🏆 ${isLast ? L(`全 ${WORLDS.length} 關制霸！`, `All ${WORLDS.length} Stages Mastered!`) : L(`${WORLDS[idx].zh} 通關！`,`${WORLDS[idx].en} Cleared!`)}</h1>
      <p>${L(`恭喜你，<b>${pName}</b>！已收集 <b>${saveData.badges.length} / ${BADGE_CATALOG.length}</b> 枚成就徽章！`,`Bravo, <b>${pName}</b>! Badges: <b>${saveData.badges.length} / ${BADGE_CATALOG.length}</b>!`)}<br/>🪙 <b>${saveData.coins}</b>　｜　💎 <b>${saveData.gems}</b></p>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <button class="start-btn" id="btn-next-stage">${nextW.icon} ${L(`下一關：${nextW.zh}`,`Next: ${nextW.en}`)}</button>
        <button class="start-btn" style="background:linear-gradient(135deg,#38bdf8,#0284c7);color:#fff;box-shadow:0 4px 0 #075985;" id="btn-replay-stage">${L('↻ 重玩本關','↻ Replay Stage')}</button>
      </div>`;
    modalOverlay.classList.remove('hidden');
    document.getElementById('btn-next-stage').onclick = () => { closeModal(); initWorld(nextW.id, false); };
    document.getElementById('btn-replay-stage').onclick = () => { closeModal(); initWorld(state.worldId, false); };
  }

  function showShopModal() {
    let html = `<h1>${L('🛍️ 魔法裝備商店','🛍️ Magic Gear Shop')}</h1><p>${L(`目前金幣：<b>${saveData.coins} 🪙</b>`,`Coins: <b>${saveData.coins} 🪙</b>`)}</p><div style="text-align:left;font-weight:800;color:#fde047;margin:6px 0;">${L('🎩 魔法帽造型','🎩 Wizard Hats')}</div><div class="shop-grid">`;
    SHOP_HATS.forEach(h => { const owned=saveData.ownedHats.includes(h.id),eq=saveData.equippedHat===h.id; html+=`<div class="shop-item ${eq?'equipped':''}"><div><b>${isEN()?h.en:h.zh}</b><br/><span style="font-size:11px;color:#93c5fd;">${owned?L('已擁有','Owned'):h.price+' 🪙'}</span></div><button class="mini-btn ${owned?'owned':''}" data-type="hat" data-id="${h.id}" ${!owned&&saveData.coins<h.price?'disabled':''}>${eq?L('裝備中','Equipped'):(owned?L('換上','Equip'):L('購買','Buy'))}</button></div>`; });
    html += `</div><div style="text-align:left;font-weight:800;color:#7dd3fc;margin:6px 0;">${L('🪄 屬性魔杖特效','🪄 Magic Wands')}</div><div class="shop-grid">`;
    SHOP_WANDS.forEach(w => { const owned=saveData.ownedWands.includes(w.id),eq=saveData.equippedWand===w.id; html+=`<div class="shop-item ${eq?'equipped':''}"><div><b>${isEN()?w.en:w.zh}</b><br/><span style="font-size:11px;color:#93c5fd;">${owned?L('已擁有','Owned'):w.price+' 🪙'}</span></div><button class="mini-btn ${owned?'owned':''}" data-type="wand" data-id="${w.id}" ${!owned&&saveData.coins<w.price?'disabled':''}>${eq?L('裝備中','Equipped'):(owned?L('換上','Equip'):L('購買','Buy'))}</button></div>`; });
    html += `</div><button class="start-btn" id="btn-close-modal">${L('返回冒險','Back')}</button>`;
    modalContent.innerHTML = html; modalOverlay.classList.remove('hidden');
    modalContent.querySelectorAll('.mini-btn').forEach(b => { b.onclick = () => { const type=b.dataset.type,id=b.dataset.id; if(type==='hat'){const it=SHOP_HATS.find(x=>x.id===id);if(!saveData.ownedHats.includes(id)&&saveData.coins>=it.price){saveData.coins-=it.price;saveData.ownedHats.push(id);sfx.unlock();}saveData.equippedHat=id;}else{const it=SHOP_WANDS.find(x=>x.id===id);if(!saveData.ownedWands.includes(id)&&saveData.coins>=it.price){saveData.coins-=it.price;saveData.ownedWands.push(id);sfx.unlock();}saveData.equippedWand=id;} persistSave();updateHUD();showShopModal(); }; });
    document.getElementById('btn-close-modal').onclick = closeModal;
  }

  function showSpellbookModal(tab = 'badges') {
    let body = '';
    if (tab==='badges') body = `<div class="badge-grid">` + BADGE_CATALOG.map(b => { const got=saveData.badges.includes(b.id); return `<div class="badge-card ${got?'earned':''}"><b>${b.icon} ${isEN()?b.en:b.zh}</b><br/><span style="font-size:11px;color:#cbd5e1;">${got?'✅ ':'🔒 '}${isEN()?b.dEn:b.dZh}</span></div>`; }).join('') + `</div>`;
    else if (tab==='wrong') body = saveData.wrongBank.length===0 ? `<p style="padding:18px 0;color:#86efac;">${L('🎉 目前無錯題記錄！','🎉 No mistakes yet!')}</p>` : saveData.wrongBank.slice(0,6).map((w,idx)=>`<div class="stat-row"><div><b>${w.text}</b> <span style="font-size:11px;color:#93c5fd;">(P${w.grade})</span></div><button class="mini-btn" data-widx="${idx}">${L('溫習 (+1💎)','Review (+1💎)')}</button></div>`).join('');
    else if (tab==='bestiary') { const e=Object.entries(saveData.bestiary); body = e.length===0 ? `<p style="padding:18px 0;">${L('未有淨化記錄','No monsters purified yet')}</p>` : e.map(([n,c])=>`<div class="stat-row"><span>👾 <b>${n}</b></span><span style="color:#fde047;">×${c}</span></div>`).join(''); }
    else { const d=saveData.daily; body=`<div class="stat-row"><span>${L('⚡ 閃電施法','⚡ Lightning Casts')}</span><b>${Math.min(3,d.fastCasts)} / 3</b></div><div class="stat-row"><span>${L('🌉 關卡機關解謎','🌉 Stage Puzzles')}</span><b>${Math.min(2,d.puzzles)} / 2</b></div><div class="stat-row"><span>${L('🎮 趣味小遊戲','🎮 Mini-Games')}</span><b>${Math.min(2,d.minigames)} / 2</b></div>`; }
    modalContent.innerHTML = `<h1>${L('📖 魔法書、徽章與圖鑑','📖 Spellbook & Badges')}</h1>
      <div class="tab-bar">
        <button class="tab-btn ${tab==='badges'?'active':''}" data-t="badges">${L(`🏅 徽章 (${saveData.badges.length}/${BADGE_CATALOG.length})`,`🏅 Badges (${saveData.badges.length}/${BADGE_CATALOG.length})`)}</button>
        <button class="tab-btn ${tab==='wrong'?'active':''}" data-t="wrong">${L(`錯題 (${saveData.wrongBank.length})`,`Review (${saveData.wrongBank.length})`)}</button>
        <button class="tab-btn ${tab==='bestiary'?'active':''}" data-t="bestiary">${L('圖鑑','Bestiary')}</button>
        <button class="tab-btn ${tab==='daily'?'active':''}" data-t="daily">${L('每日任務','Daily')}</button>
      </div>${body}<button class="start-btn" style="margin-top:8px;" id="btn-close-modal">${L('關閉','Close')}</button>`;
    modalOverlay.classList.remove('hidden');
    modalContent.querySelectorAll('.tab-btn').forEach(b=>b.onclick=()=>showSpellbookModal(b.dataset.t));
    modalContent.querySelectorAll('[data-widx]').forEach(b=>b.onclick=()=>{const i=parseInt(b.dataset.widx,10);closeModal();startEncounter('wrongReview',i,saveData.wrongBank[i]);});
    document.getElementById('btn-close-modal').onclick = closeModal;
  }

  function showDashboardModal() {
    const entries = Object.entries(saveData.stats);
    const rows = entries.length===0 ? `<p style="padding:14px 0;">${L('未有作答數據，開始冒險答題後會自動統計！','No stats yet—data updates as your child plays!')}</p>`
      : entries.map(([k,v])=>{const acc=Math.round(v.correct/Math.max(1,v.total)*100),avg=(v.totalTime/Math.max(1,v.total)).toFixed(1); return `<div class="stat-row"><span>📘 <b>${k}</b> (${v.total})</span><span style="color:${acc>=75?'#86efac':'#fca5a5'};">${L(`正確率 ${acc}% · 平均 ${avg}s`,`${acc}% Acc · Avg ${avg}s`)}</span></div>`;}).join('');
    modalContent.innerHTML = `<h1>${L('📊 家長 / 老師學習報告','📊 Parent / Teacher Report')}</h1><p>${L('已通過家長鎖驗證！即時追蹤各課題表現：','Track accuracy & response speed by topic:')}</p>${rows}
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px;">
        <button class="start-btn" style="background:linear-gradient(135deg,#38bdf8,#0284c7);color:#fff;box-shadow:0 4px 0 #075985;" id="btn-copy-rep">${L('📋 複製報告','📋 Copy Summary')}</button>
        <button class="start-btn" id="btn-close-modal">${L('關閉','Close')}</button>
      </div>`;
    modalOverlay.classList.remove('hidden');
    document.getElementById('btn-copy-rep').onclick = (e) => {
      const txt = `Math Island 3D (P${saveData.grade}) | Coins: ${saveData.coins} | Badges: ${saveData.badges.length}/${BADGE_CATALOG.length}\n` + entries.map(([k,v])=>`${k}: ${Math.round(v.correct/Math.max(1,v.total)*100)}% (${v.total} Qs)`).join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(()=>{});
      e.target.textContent = L('✅ 已複製！','✅ Copied!');
    };
    document.getElementById('btn-close-modal').onclick = closeModal;
  }

  function startMemoryMiniGame(altar) {
    const syms = shuffle(['🌟','🔮','🔥','⚡','💎','🍀','🌟','🔮','🔥','⚡','💎','🍀']);
    let flipped=[], matched=0, lock=false;
    modalContent.innerHTML = `<h1>${isEN()?altar.en:altar.zh}</h1><p>${L('配對全部 6 組贏取 <b>+30 🪙 與 +1 💎</b>！','Match all 6 pairs for <b>+30 🪙 & +1 💎</b>!')}</p><div class="mem-grid" id="mem-grid"></div><button class="icon-btn" id="btn-close-modal">${L('關閉','Close')}</button>`;
    modalOverlay.classList.remove('hidden');
    const grid = document.getElementById('mem-grid');
    syms.forEach((sym, i) => {
      const card=document.createElement('button'); card.className='mem-card'; card.textContent='✨';
      card.onclick=()=>{
        if(lock||card.classList.contains('flipped')||card.classList.contains('matched'))return;
        card.classList.add('flipped');card.textContent=sym;sfx.tone(520+i*25,0.08,'sine',0.1);flipped.push({card,sym});
        if(flipped.length===2){lock=true;const[a,b]=flipped;if(a.sym===b.sym){a.card.classList.add('matched');b.card.classList.add('matched');matched++;sfx.coin();flipped=[];lock=false;if(matched===6){altar.done=true;saveData.coins+=30;saveData.gems++;saveData.daily.minigames++;persistSave();updateHUD();sfx.victory();setTimeout(()=>{closeModal();showFairyHint(L('記憶大師！贏得 +30 金幣同 1 粒寶石！','Memory Master! +30 Coins & +1 Gem!'),4.5);},450);}}else{setTimeout(()=>{a.card.classList.remove('flipped');a.card.textContent='✨';b.card.classList.remove('flipped');b.card.textContent='✨';flipped=[];lock=false;},600);}}
      }; grid.appendChild(card);
    });
    document.getElementById('btn-close-modal').onclick = closeModal;
  }

  function startCatcherMiniGame(altar) {
    modalContent.innerHTML = `<h1>${isEN()?altar.en:altar.zh} (15s)</h1><p>${L('左右移動接住寶物，避開暗影球！','Move left/right to catch treasures & dodge dark orbs!')}</p><canvas id="catcher-canvas" width="440" height="240"></canvas><div id="catcher-score" style="font-size:16px;font-weight:900;color:#fde047;margin:6px 0;">0</div><button class="icon-btn" id="btn-close-modal">${L('結束','Stop')}</button>`;
    modalOverlay.classList.remove('hidden');
    const c=document.getElementById('catcher-canvas'), ctx=c.getContext('2d');
    let bx=220, score=0, tl=15.0, running=true; const drops=[];
    c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();bx=((e.clientX-r.left)/r.width)*c.width;});
    document.getElementById('btn-close-modal').onclick=()=>{running=false;closeModal();};
    let last=performance.now();
    function tick(now){
      if(!running)return; const dt=Math.min(0.05,(now-last)/1000); last=now; tl-=dt;
      if(Math.random()<dt*3.2) drops.push({x:randInt(24,c.width-24),y:-12,vy:randInt(110,175),bad:Math.random()<0.25});
      ctx.clearRect(0,0,c.width,c.height); ctx.fillStyle='#38bdf8'; ctx.beginPath(); ctx.roundRect(bx-34,c.height-28,68,18,9); ctx.fill();
      ctx.fillStyle='#fde047'; ctx.font='bold 16px sans-serif'; ctx.textAlign='center'; ctx.fillText('🎩',bx,c.height-13);
      for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.y+=d.vy*dt;ctx.font='22px sans-serif';ctx.fillText(d.bad?'👾':'🌟',d.x,d.y);if(d.y>c.height-34&&d.y<c.height-6&&Math.abs(d.x-bx)<38){if(d.bad){score=Math.max(0,score-5);sfx.wrong();}else{score+=5;sfx.coin();}drops.splice(i,1);}else if(d.y>c.height+20)drops.splice(i,1);}
      document.getElementById('catcher-score').textContent=L(`得分：${score} ｜ 剩餘：${Math.max(0,Math.ceil(tl))}s`,`Score: ${score} | Time: ${Math.max(0,Math.ceil(tl))}s`);
      if(tl<=0){running=false;altar.done=true;const rw=Math.max(15,score);saveData.coins+=rw;saveData.gems++;saveData.daily.minigames++;persistSave();updateHUD();sfx.victory();closeModal();showFairyHint(L(`接寶完成！+${rw} 金幣 +1 寶石！`,`Great catch! +${rw} Coins & +1 Gem!`),4.5);return;}
      requestAnimationFrame(tick);
    } requestAnimationFrame(tick);
  }

