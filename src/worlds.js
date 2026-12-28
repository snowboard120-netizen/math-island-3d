  // =========================================================================
  // 6. FOUR COMPLETELY DISTINCT 3D WORLDS STATE
  // =========================================================================
  const state = {
    started: false, victory: false,
    worldId: saveData.worldId || 'sky', // 'sky' | 'pyramid' | 'lava' | 'ocean' | 'balance'
    hearts: 3, maxHearts: 3, time: 0, timeScale: 1.0,
    camYaw: 0, camPitch: 0.44, camDist: 12.2, camPos: [0,6,12], hintTimer: 0,
    shake: 0, shakeSeed: 1337, kickOffset: [0,0],
    player: { x:0,y:0,z:5,vx:0,vy:0,vz:0,yaw:Math.PI,grounded:true,coyoteTimer:0,jumpBufTimer:0,walkPhase:0,castAnim:0,safeX:0,safeY:0,safeZ:5,targetPos:null },
    fairy: { x:1.2, y:2.0, z:5 },
    stageUnlocked: false, bridgeAnim: 0, bridgePuzzle: null,
    pads: [
      { x:-3.2, z:-6.5, val:'0', active:false, hold:0, triggered:false },
      { x: 0.0, z:-7.2, val:'0', active:false, hold:0, triggered:false },
      { x: 3.2, z:-6.5, val:'0', active:false, hold:0, triggered:false }
    ],
    // Stage-specific interactive locks (Pyramid Obelisks / Lava Valves / Ocean Twin Corals)
    locks: [],
    // Stage 2: Wind Jump Boost Pads
    jumpPads: [],
    // Stage 3: Rotating Lava Gears
    gears: [
      { cx:-7.2, cz:-12.5, r:4.4, ang:0, spd: 0.55 },
      { cx: 7.2, cz:-12.5, r:4.4, ang:1, spd:-0.55 }
    ],
    // Stage 4: Moving Jellyfish Ferry
    jellyPlat: { x:0, y:0, z:-15.5, prevX:0, prevZ:-15.5 },
    // Stage 5: 3D Balance Scale Puzzle
    balance: { target: 15, current: 0, tilt: 0, solved: false, placed: [], orbs: [], resetPad: { x:0, z:-2.0 } },

    sprint: { active:false, timer:0, collected:0, total:8, stars:[], ringX:0, ringZ:8.2 },
    boss: { active:true, zh:'', en:'', x:0, y:0, z:-37, hp:3, maxHp:3, eq:null, introShown:false },
    monsters: [], chests: [], altars: [], pickups: [], orbs: [], particles: [], ambientMotes: [],
    activeEncounter: null
  };
  for (let i=0;i<28;i++) state.ambientMotes.push({ x:randInt(-28,28), y:randInt(-4,16), z:randInt(-42,14), r:0.2+Math.random()*0.35, spd:0.7+Math.random()*1.1 });

  const SKY_TREES = [{x:-8,y:0,z:-1.5,s:1.2},{x:-8.2,y:0,z:4.5,s:1.05},{x:7.8,y:0,z:2.8,s:1.25},{x:7.2,y:0,z:-4.2,s:1.05},{x:-7,y:0,z:-27.5,s:1.2},{x:7.2,y:0,z:-27.8,s:1.15}];
  const CLOUDS = [{x:-24,y:-3,z:-8,s:4.5,spd:0.25},{x:26,y:-1,z:-18,s:5.2,spd:0.18},{x:-20,y:4,z:-42,s:6.0,spd:0.22},{x:22,y:2,z:12,s:4.0,spd:0.2}];

  function applyLanguageUI() {
    document.documentElement.lang = isEN() ? 'en' : 'zh-Hant';
    document.getElementById('btn-lang').textContent = isEN() ? '🌐 中文' : '🌐 EN';
    const mapSel = document.getElementById('map-select');
    mapSel.innerHTML = WORLDS.map(w => `<option value="${w.id}" ${state.worldId===w.id?'selected':''}>${w.icon} ${isEN()?w.en:w.zh}</option>`).join('');
    const gSel = document.getElementById('grade-select');
    gSel.innerHTML = [2,3,4,5,6].map(g => {
      const sec = 30 - (g - 2)*2, zh = ['','','小二','小三','小四','小五','小六'][g];
      return `<option value="${g}" ${mathGen.grade===g?'selected':''}>${L(`${zh} P${g} (${sec}s)`,`P${g} / G${g} (${sec}s)`)}</option>`;
    }).join('');
    populateTopics();
    document.getElementById('btn-sound').textContent = sfx.enabled ? L('🔊 音效','🔊 SFX') : L('🔇 靜音','🔇 Mute');
    document.getElementById('btn-shop').textContent = L('🛍️ 商店','🛍️ Shop');
    document.getElementById('btn-book').textContent = L('📖 魔法書','📖 Book');
    document.getElementById('dash-btn-label').textContent = L('🔒 家長報告','🔒 Parent');
    document.getElementById('btn-reset').textContent = L('↻ 重來','↻ Reset');
    document.getElementById('btn-jump').textContent = L('跳躍','Jump');
    document.getElementById('combat-keys-hint').textContent = L('按數字鍵 1–4 或點擊施法','Press 1–4 or Click');
    document.getElementById('controls-help').innerHTML = L('<b>點擊地面</b> 移動　<b>WASD</b> 跑步　<b>空白鍵</b> 跳躍　<b>F</b> 互動　<b>拖曳</b> 轉視角','<b>Click Ground</b> Walk　<b>WASD</b> Move　<b>Space</b> Jump　<b>F</b> Interact　<b>Drag</b> Camera');

    if (!state.stageUnlocked && state.worldId === 'sky') setupBridgePuzzle();
    if (!state.stageUnlocked && state.worldId === 'balance') setupBalancePuzzle();
    state.locks.forEach(l => { if(!l.unlocked) l.eq = mathGen.generate('combat',4); });
    state.monsters.forEach(m => { if(m.alive) m.eq = mathGen.generate('combat',4); });
    state.boss.eq = mathGen.generate('combat',4);
    updateHUD(); updateQuest();
  }

  function populateTopics() {
    const sel = document.getElementById('topic-select'), prev = mathGen.topic;
    sel.innerHTML = '';
    GRADE_TOPICS[mathGen.grade].forEach(t => { const o=document.createElement('option'); o.value=t.id; o.textContent=isEN()?t.en:t.zh; sel.appendChild(o); });
    sel.value = GRADE_TOPICS[mathGen.grade].some(t=>t.id===prev) ? prev : 'all'; mathGen.topic = sel.value;
  }

  // =========================================================================
  // 7. INIT EACH OF THE 4 DISTINCT WORLDS
  // =========================================================================
  function initWorld(worldId = state.worldId, showStory = false) {
    state.worldId = worldId; saveData.worldId = worldId; persistSave();
    state.victory = false; state.hearts = 3; state.timeScale = 1.0; state.activeEncounter = null;
    state.sprint.active = false; document.getElementById('sprint-hud').classList.remove('active');
    closeCombatUI();
    state.stageUnlocked = false; state.bridgeAnim = 0; state.locks = []; state.jumpPads = [];
    state.pickups = []; state.orbs = []; state.particles = [];

    if (worldId === 'sky') {
      // STAGE 1: SKY MEADOW ISLAND (Classic Stepping-Pad Bridge)
      Object.assign(state.player, { x:0,y:0,z:5,vx:0,vy:0,vz:0,yaw:Math.PI,grounded:true,safeX:0,safeY:0,safeZ:5,targetPos:null });
      setupBridgePuzzle();
      state.sprint.ringX = 0; state.sprint.ringZ = 8.4;
      state.boss = { active:true, zh:'暗影大法師', en:'Shadow Archmage', x:0, y:0.65, z:-37.2, hp:3, maxHp:3, eq:mathGen.generate('combat',4), introShown:false };
      state.monsters = [
        { id:'s1', zh:'暗影史萊姆', en:'Shadow Slime', kind:'slime', x:5.2, y:0, z:-0.5, homeX:5.2, homeZ:-0.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:0 },
        { id:'s2', zh:'紫影小惡魔', en:'Shadow Imp', kind:'imp', x:-4.0, y:0, z:-27.2, homeX:-4.0, homeZ:-27.2, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:2 },
        { id:'s3', zh:'遺跡守衛怪', en:'Ruin Guardian', kind:'slime', x:4.0, y:0, z:-30.5, homeX:4.0, homeZ:-30.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:4 }
      ];
      state.chests = [{id:'sc1',x:-6.5,y:1.4,z:3.5,opened:false,openAnim:0},{id:'sc2',x:-7.5,y:0,z:-33.5,opened:false,openAnim:0}];
      state.altars = [{id:'mem',x:-5.8,z:-3.2,zh:'🧩 記憶符文配對陣',en:'🧩 Rune Memory Match',done:false}];
      if (showStory) playDialogue([
        { avatar:'✨', nameZh:'星光小精靈', nameEn:'Starlight Fairy', zh:'歡迎來到第 1 關「☁️ 晨曦浮空島」！站上石門前正確數字石台就能拼合斷橋！', en:'Welcome to Stage 1: Sky Meadow! Stand on the right number pad to assemble the bridge!' }
      ]);
    }
    else if (worldId === 'pyramid') {
      // STAGE 2: GOLDEN PYRAMID LABYRINTH (Square Desert Courtyard + 3-Tier Pyramid Climb + Wind Jump Pads!)
      Object.assign(state.player, { x:0,y:0,z:12,vx:0,vy:0,vz:0,yaw:Math.PI,grounded:true,safeX:0,safeY:0,safeZ:12,targetPos:null });
      state.sprint.ringX = -9.5; state.sprint.ringZ = 10.5;
      state.locks = [
        { id:'p_ob1', zh:'太陽方尖碑 (啟動 1 層彈跳風陣)', en:'Sun Obelisk (Tier 1 Jump Pad)', x:-7.5, y:0, z:3.5, unlocked:false, eq:mathGen.generate('combat',4), boostIdx:0 },
        { id:'p_ob2', zh:'星月方尖碑 (啟動 2 層彈跳風陣)', en:'Moon Obelisk (Tier 2 Jump Pad)', x: 6.0, y:1.8, z:-6.0, unlocked:false, eq:mathGen.generate('combat',4), boostIdx:1 }
      ];
      state.jumpPads = [
        { x: 0, y: 0.1, z: 2.2, vy: 11.2, vz: -5.5, active: false, labelZh:'🌪️ 1 層彈跳風陣', labelEn:'🌪️ Tier 1 Boost' },
        { x: 0, y: 1.9, z: -3.2, vy: 11.4, vz: -5.5, active: false, labelZh:'🌪️ 登頂彈跳風陣', labelEn:'🌪️ Summit Boost' }
      ];
      state.boss = { active:true, zh:'獅身人面算術王', en:'Sphinx Guardian', x:0, y:3.6, z:-10.5, hp:3, maxHp:3, eq:mathGen.generate('combat',4), introShown:false };
      state.monsters = [
        { id:'p1', zh:'黃金木乃伊', en:'Golden Mummy', kind:'mummy', x:7.5, y:0, z:5.5, homeX:7.5, homeZ:5.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:0 },
        { id:'p2', zh:'沙漠聖甲蟲', en:'Desert Scarab', kind:'scarab', x:-5.5, y:1.8, z:-6.0, homeX:-5.5, homeZ:-6.0, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:1.7 }
      ];
      state.chests = [{id:'pc1',x:9.8,y:0,z:11.0,opened:false,openAnim:0},{id:'pc2',x:-6.2,y:1.8,z:-12.5,opened:false,openAnim:0}];
      state.altars = [{id:'catch',x:9.5,z:1.5,zh:'🌟 綠洲星光接寶戰',en:'🌟 Oasis Star Catcher',done:false}];
      if (showStory) playDialogue([
        { avatar:'🏜️', nameZh:'星光小精靈', nameEn:'Starlight Fairy', zh:'歡迎來到第 2 關「黃金金字塔」！這座巨型三層金字塔高聳入雲！', en:'Welcome to Stage 2: Golden Pyramid! A giant 3-tier pyramid towers ahead!' },
        { avatar:'🧙', nameZh:'見習魔法使', nameEn:'Apprentice Mage', zh:'好高呀！解開「太陽方尖碑」啟動魔法彈跳風陣，就能一飛沖天登上金字塔頂端！', en:'Unlock the Sun & Moon Obelisks to power up the Wind Jump Pads and launch to the summit!' }
      ]);
    }
    else if (worldId === 'lava') {
      // STAGE 3: LAVA GEAR FORTRESS (Triangle Obsidian Islands + 2 Spinning Lava Gears + Central Forge!)
      Object.assign(state.player, { x:0,y:0,z:6,vx:0,vy:0,vz:0,yaw:Math.PI,grounded:true,safeX:0,safeY:0,safeZ:6,targetPos:null });
      state.sprint.ringX = 0; state.sprint.ringZ = 9.5;
      state.locks = [
        { id:'lv_l', zh:'西側冷卻閥門', en:'West Cooling Valve', x:-12.5, y:0, z:-19.5, unlocked:false, eq:mathGen.generate('combat',4) },
        { id:'lv_r', zh:'東側冷卻閥門', en:'East Cooling Valve', x: 12.5, y:0, z:-19.5, unlocked:false, eq:mathGen.generate('combat',4) }
      ];
      state.boss = { active:true, zh:'炎魔齒輪王', en:'Inferno Gear King', x:0, y:0.6, z:-28.5, hp:3, maxHp:3, eq:mathGen.generate('combat',4), introShown:false };
      state.monsters = [
        { id:'l1', zh:'熔岩火球怪', en:'Magma Imp', kind:'magma', x:-10.0, y:0, z:-23.5, homeX:-10.0, homeZ:-23.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:0 },
        { id:'l2', zh:'黑曜石巨人', en:'Obsidian Golem', kind:'golem', x:10.0, y:0, z:-23.5, homeX:10.0, homeZ:-23.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:2.2 }
      ];
      state.chests = [{id:'lc1',x:-14.5,y:0,z:-24.5,opened:false,openAnim:0},{id:'lc2',x:14.5,y:0,z:-24.5,opened:false,openAnim:0}];
      state.altars = [{id:'mem',x:5.8,z:2.5,zh:'🔥 熔岩符文記憶陣',en:'🔥 Forge Rune Match',done:false}];
      if (showStory) playDialogue([
        { avatar:'🌋', nameZh:'星光小精靈', nameEn:'Starlight Fairy', zh:'好熱啊！我們到了第 3 關「熔岩齒輪要塞」！腳下是滾燙的岩漿海！', en:'Whoa, it is hot! Welcome to Stage 3: Lava Gear Fortress above a molten lake!' },
        { avatar:'🧙', nameZh:'見習魔法使', nameEn:'Apprentice Mage', zh:'看！左右兩邊有「旋轉巨型石齒輪」！跳上齒輪前往東西兩島打開冷卻閥門，就能直通炎魔核心！', en:'Ride the spinning Stone Gears to both side islands, open the Cooling Valves, and face the Inferno King!' }
      ]);
    }
    else if (worldId === 'ocean') {
      // STAGE 4: STARLIGHT SUNKEN TEMPLE (Cross-Shaped Atlantis Plaza + Twin Coral Locks + Moving Jellyfish Ferry!)
      Object.assign(state.player, { x:0,y:0,z:6,vx:0,vy:0,vz:0,yaw:Math.PI,grounded:true,safeX:0,safeY:0,safeZ:6,targetPos:null });
      state.sprint.ringX = 0; state.sprint.ringZ = 9.2;
      state.locks = [
        { id:'cl_l', zh:'西翼粉紅珊瑚鎖', en:'West Pink Coral Lock', x:-12.0, y:1.2, z:-1.0, unlocked:false, eq:mathGen.generate('combat',4) },
        { id:'cl_r', zh:'東翼青藍珊瑚鎖', en:'East Cyan Coral Lock', x: 12.0, y:1.2, z:-1.0, unlocked:false, eq:mathGen.generate('combat',4) }
      ];
      state.boss = { active:true, zh:'潮汐海龍王', en:'Tidal Leviathan', x:0, y:0.65, z:-34.5, hp:3, maxHp:3, eq:mathGen.generate('combat',4), introShown:false };
      state.monsters = [
        { id:'o1', zh:'深海墨魚怪', en:'Deep Ink Squid', kind:'squid', x:-9.0, y:1.2, z:-1.0, homeX:-9.0, homeZ:-1.0, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:0 },
        { id:'o2', zh:'電光水母怪', en:'Volt Jellyfish', kind:'jelly', x: 9.0, y:1.2, z:-1.0, homeX: 9.0, homeZ:-1.0, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:1.8 },
        { id:'o3', zh:'珊瑚守衛', en:'Coral Guard', kind:'squid', x: 0.0, y:0.0, z:-26.5, homeX: 0.0, homeZ:-26.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:3.4 }
      ];
      state.chests = [{id:'oc1',x:-14.0,y:1.2,z:-1.0,opened:false,openAnim:0},{id:'oc2',x:14.0,y:1.2,z:-1.0,opened:false,openAnim:0}];
      state.altars = [{id:'catch',x:5.2,z:4.8,zh:'🐠 泡泡星光接寶戰',en:'🐠 Bubble Star Catcher',done:false}];
      if (showStory) playDialogue([
        { avatar:'🌊', nameZh:'星光小精靈', nameEn:'Starlight Fairy', zh:'歡迎來到第 4 關「星辰海底神殿」！這是一座十字形亞特蘭提斯廣場！', en:'Welcome to Stage 4: Starlight Sunken Temple—a cross-shaped Atlantis plaza!' },
        { avatar:'🧙', nameZh:'見習魔法使', nameEn:'Apprentice Mage', zh:'先探索東西兩側的珊瑚長翼解開雙水晶鎖，就能召喚「漂浮水母渡輪」渡海挑戰海龍王！', en:'Unlock both West & East Coral Wings to summon the Jellyfish Ferry across the trench!' }
      ]);
    }
    else {
      // STAGE 5: STARLIGHT BALANCE CITADEL (Giant 3D Tilt Scale + Weight Orb Pedestals + Rainbow Star Bridge!)
      Object.assign(state.player, { x:0,y:0,z:6.5,vx:0,vy:0,vz:0,yaw:Math.PI,grounded:true,safeX:0,safeY:0,safeZ:6.5,targetPos:null });
      setupBalancePuzzle();
      state.sprint.ringX = 0; state.sprint.ringZ = 9.8;
      state.boss = { active:true, zh:'平衡星神', en:'Equilibrium Astral', x:0, y:0.65, z:-34.0, hp:3, maxHp:3, eq:mathGen.generate('combat',4), introShown:false };
      state.monsters = [
        { id:'b1', zh:'星象石像', en:'Star Golem', kind:'golem', x:-6.8, y:0, z:-28.0, homeX:-6.8, homeZ:-28.0, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:0 },
        { id:'b2', zh:'稜鏡蝙蝠', en:'Prism Bat', kind:'imp', x:6.8, y:0, z:-28.0, homeX:6.8, homeZ:-28.0, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:2.1 }
      ];
      state.chests = [{id:'bc1',x:-8.6,y:0,z:4.8,opened:false,openAnim:0},{id:'bc2',x:8.6,y:0,z:-32.0,opened:false,openAnim:0}];
      state.altars = [{id:'mem',x:8.0,z:4.8,zh:'⚖️ 星秤記憶試煉',en:'⚖️ Astral Memory Trial',done:false}];
      if (showStory) playDialogue([
        { avatar:'⚖️', nameZh:'星光小精靈', nameEn:'Starlight Fairy', zh:'歡迎來到全新第 5 關「星光天平天空城」！前方有一座巨大的 3D 魔法天平！', en:'Welcome to Stage 5: Balance Citadel! A giant 3D magic balance scale awaits!' },
        { avatar:'🧙', nameZh:'見習魔法使', nameEn:'Apprentice Mage', zh:'按 F 收集發光砝碼放上右邊秤盤，讓左右重量完全相等，就能升起「星光彩虹橋」挑戰平衡星神！', en:'Press F on the glowing weight orbs to balance both pans and raise the Rainbow Star Bridge!' }
      ]);
    }
    applyLanguageUI();
  }

  function setupBridgePuzzle() {
    state.bridgePuzzle = mathGen.generate('puzzle', 3);
    state.pads.forEach((p, i) => { p.val = state.bridgePuzzle.choices[i]; p.active = false; p.hold = 0; p.triggered = false; });
  }

  function setupBalancePuzzle() {
    const sets = {
      2: [2, 3, 5],
      3: [2, 5, 7],
      4: [3, 6, 8],
      5: [4, 7, 11],
      6: [5, 9, 13]
    };
    const weights = sets[mathGen.grade] || sets[3];
    // Pick a guaranteed-solvable target sum from 2 to 4 orbs
    const nA = randInt(1, 2), nB = randInt(1, 2), nC = randInt(0, 1);
    const target = nA * weights[0] + nB * weights[1] + nC * weights[2];
    const colors = [[1.0,0.45,0.65], [0.35,0.92,1.0], [1.0,0.85,0.22]];
    state.balance = {
      target,
      current: 0,
      tilt: 0.28,
      solved: false,
      placed: [],
      resetPad: { x: 0, z: 1.4 },
      orbs: weights.map((val, i) => ({
        id: 'worb_' + i,
        val,
        x: [-5.2, 0.0, 5.2][i],
        z: [-3.2, -4.6, -3.2][i],
        color: colors[i]
      }))
    };
  }

  function startStarlightSprint() {
    const p = state.player;
    const spots = [
      {x:p.x-5, y:0.8, z:p.z-3}, {x:p.x+5, y:0.8, z:p.z-3}, {x:p.x-3, y:0.8, z:p.z-7}, {x:p.x+3, y:0.8, z:p.z-7},
      {x:p.x-6, y:0.8, z:p.z+1}, {x:p.x+6, y:0.8, z:p.z+1}, {x:p.x,   y:0.8, z:p.z-9}, {x:p.x,   y:0.8, z:p.z-1}
    ].map(s => { const gh = getGroundHeight(s.x, s.z); return { x:s.x, y:(gh>-50?gh:0)+0.85, z:s.z, got:false }; });
    state.sprint.active = true; state.sprint.timer = 25.0; state.sprint.collected = 0; state.sprint.total = spots.length;
    state.sprint.stars = spots;
    document.getElementById('sprint-hud').classList.add('active'); sfx.unlock();
    showFairyHint(L('3D 追逐星光開始！25 秒內收集 8 顆發光星星！', '3D Starlight Sprint! Collect 8 glowing stars in 25s!'), 3.2);
  }

