  // =========================================================================
  // 6. TEN DISTINCT 3D WORLDS STATE + RECURRING NPC COMPANIONS
  // =========================================================================
  const state = {
    started: false, victory: false,
    worldId: saveData.worldId || 'sky', // sky | pyramid | lava | ocean | balance | clockwork | frost | harbor | skyline | citadel
    hearts: 3, maxHearts: 3, time: 0, timeScale: 1.0,
    camYaw: 0, camPitch: 0.44, camDist: 12.2, camPos: [0, 6, 12], hintTimer: 0,
    shake: 0, shakeSeed: 1337, kickOffset: [0, 0],
    player: { x:0, y:0, z:5, vx:0, vy:0, vz:0, yaw:Math.PI, grounded:true, coyoteTimer:0, jumpBufTimer:0, walkPhase:0, castAnim:0, safeX:0, safeY:0, safeZ:5, targetPos:null },
    fairy: { x:1.2, y:2.0, z:5 },
    stageUnlocked: false, bridgeAnim: 0, bridgePuzzle: null,
    pads: [
      { x:-3.2, z:-6.5, val:'0', active:false, hold:0, triggered:false },
      { x: 0.0, z:-7.2, val:'0', active:false, hold:0, triggered:false },
      { x: 3.2, z:-6.5, val:'0', active:false, hold:0, triggered:false }
    ],
    locks: [],
    jumpPads: [],
    gears: [
      { cx:-7.2, cz:-12.5, r:4.4, ang:0, spd: 0.55 },
      { cx: 7.2, cz:-12.5, r:4.4, ang:1, spd:-0.55 }
    ],
    jellyPlat: { x:0, y:0, z:-15.5, prevX:0, prevZ:-15.5 },
    balance: { target: 15, current: 0, tilt: 0, solved: false, placed: [], orbs: [], resetPad: { x:0, z:-2.0 } },
    npcs: [],
    sprint: { active:false, timer:0, collected:0, total:8, stars:[], ringX:0, ringZ:8.2 },
    boss: { active:true, zh:'', en:'', x:0, y:0, z:-37, hp:3, maxHp:3, eq:null, introShown:false },
    monsters: [], chests: [], altars: [], pickups: [], orbs: [], particles: [], ambientMotes: [],
    activeEncounter: null
  };
  for (let i = 0; i < 28; i++) state.ambientMotes.push({ x:randInt(-28,28), y:randInt(-4,16), z:randInt(-42,14), r:0.2+Math.random()*0.35, spd:0.7+Math.random()*1.1 });

  const SKY_TREES = [{x:-8,y:0,z:-1.5,s:1.2},{x:-8.2,y:0,z:4.5,s:1.05},{x:7.8,y:0,z:2.8,s:1.25},{x:7.2,y:0,z:-4.2,s:1.05},{x:-7,y:0,z:-27.5,s:1.2},{x:7.2,y:0,z:-27.8,s:1.15}];
  const CLOUDS = [{x:-24,y:-3,z:-8,s:4.5,spd:0.25},{x:26,y:-1,z:-18,s:5.2,spd:0.18},{x:-20,y:4,z:-42,s:6.0,spd:0.22},{x:22,y:2,z:12,s:4.0,spd:0.2}];

  // 6 recurring anime-style NPC companion templates
  const NPC_PROFILES = {
    eirin: {
      portraitId:'eirin', avatar:'🎀', gender:'girl', nameZh:'艾琳', nameEn:'Eirin',
      hairColor:[0.96,0.48,0.68], skinColor:[1.0,0.88,0.80], outfitColor:[0.25,0.45,0.92], accentColor:[1.0,0.88,0.32], eyeColor:[0.35,0.72,1.0],
      hairStyle:'twintails', accessory:'star', accent:'#f472b6', pitch:720
    },
    zixuan: {
      portraitId:'zixuan', avatar:'🧣', gender:'boy', nameZh:'子軒', nameEn:'Zixuan',
      hairColor:[0.18,0.28,0.52], skinColor:[0.98,0.86,0.76], outfitColor:[0.16,0.62,0.88], accentColor:[0.98,0.92,0.48], eyeColor:[0.24,0.52,0.92],
      hairStyle:'swept', accessory:'scarf', accent:'#38bdf8', pitch:560
    },
    qingxue: {
      portraitId:'qingxue', avatar:'🌙', gender:'girl', nameZh:'晴雪', nameEn:'Qingxue',
      hairColor:[0.72,0.62,0.95], skinColor:[1.0,0.90,0.84], outfitColor:[0.36,0.24,0.72], accentColor:[0.58,0.94,1.0], eyeColor:[0.62,0.42,0.96],
      hairStyle:'long', accessory:'ribbon', accent:'#c084fc', pitch:690
    },
    yaoxing: {
      portraitId:'yaoxing', avatar:'🥽', gender:'boy', nameZh:'耀星', nameEn:'Yaoxing',
      hairColor:[0.48,0.28,0.16], skinColor:[0.96,0.82,0.70], outfitColor:[0.90,0.58,0.18], accentColor:[0.98,0.94,0.45], eyeColor:[0.95,0.68,0.18],
      hairStyle:'goggles', accessory:'goggles', accent:'#facc15', pitch:540
    },
    hailan: {
      portraitId:'hailan', avatar:'🐚', gender:'girl', nameZh:'海藍', nameEn:'Hailan',
      hairColor:[0.20,0.76,0.78], skinColor:[1.0,0.88,0.80], outfitColor:[0.14,0.46,0.64], accentColor:[1.0,0.62,0.76], eyeColor:[0.18,0.82,0.86],
      hairStyle:'bob', accessory:'pearl', accent:'#2dd4bf', pitch:740
    },
    yuchen: {
      portraitId:'yuchen', avatar:'⭐', gender:'boy', nameZh:'羽晨', nameEn:'Yuchen',
      hairColor:[0.92,0.38,0.24], skinColor:[0.98,0.85,0.75], outfitColor:[0.22,0.32,0.48], accentColor:[1.0,0.76,0.26], eyeColor:[0.95,0.48,0.22],
      hairStyle:'spiky', accessory:'cape', accent:'#fb923c', pitch:520
    }
  };

  function makeNPC(profileKey, id, x, y, z, yaw, lines) {
    const p = NPC_PROFILES[profileKey] || NPC_PROFILES.eirin;
    return {
      id, x, y, z, yaw,
      gender: p.gender,
      portraitId: p.portraitId,
      nameZh: p.nameZh, nameEn: p.nameEn,
      hairColor: p.hairColor.slice(),
      skinColor: p.skinColor.slice(),
      outfitColor: p.outfitColor.slice(),
      accentColor: p.accentColor.slice(),
      eyeColor: p.eyeColor.slice(),
      hairStyle: p.hairStyle,
      accessory: p.accessory,
      accent: p.accent,
      pitch: p.pitch,
      talked: false, waveTimer: 0, blinkTimer: 1.2 + Math.random() * 1.4,
      lines: lines.map(ln => ({
        portraitId: p.portraitId,
        avatar: p.avatar,
        nameZh: p.nameZh,
        nameEn: p.nameEn,
        accent: p.accent,
        pitch: p.pitch,
        zh: ln.zh,
        en: ln.en
      }))
    };
  }

  function applyLanguageUI() {
    document.documentElement.lang = isEN() ? 'en' : 'zh-Hant';
    document.getElementById('btn-lang').textContent = isEN() ? '🌐 中文' : '🌐 EN';
    const mapSel = document.getElementById('map-select');
    mapSel.innerHTML = WORLDS.map(w => `<option value="${w.id}" ${state.worldId === w.id ? 'selected' : ''}>${w.icon} ${isEN() ? w.en : w.zh}</option>`).join('');
    const gSel = document.getElementById('grade-select');
    gSel.innerHTML = [2,3,4,5,6].map(g => {
      const sec = 30 - (g - 2) * 2, zh = ['','','小二','小三','小四','小五','小六'][g];
      return `<option value="${g}" ${mathGen.grade === g ? 'selected' : ''}>${L(`${zh} P${g} (${sec}s)`, `P${g} / G${g} (${sec}s)`)}</option>`;
    }).join('');
    populateTopics();
    document.getElementById('btn-sound').textContent = sfx.enabled ? L('🔊 音效', '🔊 SFX') : L('🔇 靜音', '🔇 Mute');
    document.getElementById('btn-shop').textContent = L('🛍️ 商店', '🛍️ Shop');
    document.getElementById('btn-book').textContent = L('📖 魔法書', '📖 Book');
    document.getElementById('dash-btn-label').textContent = L('🔒 家長報告', '🔒 Parent');
    document.getElementById('btn-reset').textContent = L('↻ 重來', '↻ Reset');
    document.getElementById('btn-jump').textContent = L('跳躍', 'Jump');
    document.getElementById('combat-keys-hint').textContent = L('按數字鍵 1–4 或點擊施法', 'Press 1–4 or Click');
    const ch = document.getElementById('controls-help');
    if (ch) ch.innerHTML = '';

    if (!state.stageUnlocked && state.worldId === 'sky') setupBridgePuzzle();
    if (!state.stageUnlocked && state.worldId === 'balance') setupBalancePuzzle();
    state.locks.forEach(l => { if (!l.unlocked) l.eq = mathGen.generate('combat', 4); });
    state.monsters.forEach(m => { if (m.alive) m.eq = mathGen.generate('combat', 4); });
    state.boss.eq = mathGen.generate('combat', 4);
    updateHUD(); updateQuest();
  }

  function populateTopics() {
    const sel = document.getElementById('topic-select'), prev = mathGen.topic;
    sel.innerHTML = '';
    GRADE_TOPICS[mathGen.grade].forEach(t => {
      const o = document.createElement('option');
      o.value = t.id;
      o.textContent = isEN() ? t.en : t.zh;
      sel.appendChild(o);
    });
    sel.value = GRADE_TOPICS[mathGen.grade].some(t => t.id === prev) ? prev : 'all';
    mathGen.topic = sel.value;
  }

  // =========================================================================
  // 7. INIT EACH OF THE 10 DISTINCT WORLDS
  // =========================================================================
  function initWorld(worldId = state.worldId, showStory = false) {
    state.worldId = worldId; saveData.worldId = worldId; persistSave();
    state.victory = false; state.hearts = 3; state.timeScale = 1.0; state.activeEncounter = null;
    state.sprint.active = false;
    const sh = document.getElementById('sprint-hud');
    if (sh) sh.classList.remove('active');
    closeCombatUI();
    state.stageUnlocked = false; state.bridgeAnim = 0; state.locks = []; state.jumpPads = [];
    state.npcs = []; state.pickups = []; state.orbs = []; state.particles = [];
    state.monsters = []; state.chests = []; state.altars = [];

    if (worldId === 'sky') {
      // STAGE 1: SKY MEADOW ISLAND
      Object.assign(state.player, { x:0, y:0, z:5, vx:0, vy:0, vz:0, yaw:Math.PI, grounded:true, safeX:0, safeY:0, safeZ:5, targetPos:null });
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
      state.npcs = [
        makeNPC('eirin', 'sky_eirin', -3.5, 0, 4.2, 0.5, [
          { zh:'嗨 {player}！我數過雲朵啦，今天有 7 朵長得像雪糕！', en:'Hey {player}! I counted 7 clouds today that look like ice cream!' },
          { zh:'站上石門前正確數字石台 0.5 秒，斷橋就會飛出來啦～', en:'Stand on the matching number pad ahead for 0.5s to assemble the bridge!' }
        ]),
        makeNPC('zixuan', 'sky_zixuan', 3.5, 0, 4.2, -0.5, [
          { zh:'{player}，答快啲會有閃電施法 bonus，夠買超型魔法帽！', en:'{player}, fast answers give Lightning Cast bonus coins for cool hats!' }
        ])
      ];
    }
    else if (worldId === 'pyramid') {
      // STAGE 2: GOLDEN PYRAMID LABYRINTH
      Object.assign(state.player, { x:0, y:0, z:12, vx:0, vy:0, vz:0, yaw:Math.PI, grounded:true, safeX:0, safeY:0, safeZ:12, targetPos:null });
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
      state.npcs = [
        makeNPC('yaoxing', 'pyr_yaoxing', -3.8, 0, 10.6, 0.4, [
          { zh:'哇 {player}！我個護目鏡入晒沙喇，幫我記住先解左邊太陽方尖碑！', en:'Whoa {player}, sand in my goggles! Unlock the Sun Obelisk on the left first!' }
        ]),
        makeNPC('qingxue', 'pyr_qingxue', 3.8, 0, 10.6, -0.4, [
          { zh:'彈跳風陣啟動後會「嗖」一聲飛上金字塔頂，小心唔好笑甩頂帽呀 {player}！', en:'Once powered, the Wind Jump Pads launch you sky-high—hold onto your hat, {player}!' }
        ])
      ];
    }
    else if (worldId === 'lava') {
      // STAGE 3: LAVA GEAR FORTRESS
      Object.assign(state.player, { x:0, y:0, z:6, vx:0, vy:0, vz:0, yaw:Math.PI, grounded:true, safeX:0, safeY:0, safeZ:6, targetPos:null });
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
      state.npcs = [
        makeNPC('hailan', 'lava_hailan', -3.6, 0, 5.0, 0.5, [
          { zh:'{player}，我帶咗水屬性珍珠，但呢度熱到我都想食刨冰～', en:'{player}, even my ocean pearls are sweating—I really want shaved ice!' }
        ]),
        makeNPC('yaoxing', 'lava_yaoxing', 3.6, 0, 5.0, -0.5, [
          { zh:'左右旋轉巨型石齒輪超好玩！分別去開兩個冷卻閥門就過到橋！', en:'Ride the spinning Stone Gears on both sides to open the Cooling Valves!' }
        ])
      ];
    }
    else if (worldId === 'ocean') {
      // STAGE 4: STARLIGHT SUNKEN TEMPLE
      Object.assign(state.player, { x:0, y:0, z:6, vx:0, vy:0, vz:0, yaw:Math.PI, grounded:true, safeX:0, safeY:0, safeZ:6, targetPos:null });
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
      state.npcs = [
        makeNPC('hailan', 'oc_hailan', -3.5, 0, 5.0, 0.5, [
          { zh:'歡迎來到我嘅秘密花園 {player}！兩邊珊瑚鎖解開就叫到水母渡輪！', en:'Welcome to my sunken garden, {player}! Unlock both coral wings to call the Jellyfish Ferry!' }
        ]),
        makeNPC('qingxue', 'oc_qingxue', 3.5, 0, 5.0, -0.5, [
          { zh:'水母渡輪軟綿綿好似彈床咁，{player} 記住企穩啲呀！', en:'The Jellyfish Ferry bounces like a cloud pillow—stay steady, {player}!' }
        ])
      ];
    }
    else if (worldId === 'balance') {
      // STAGE 5: STARLIGHT BALANCE CITADEL
      Object.assign(state.player, { x:0, y:0, z:6.5, vx:0, vy:0, vz:0, yaw:Math.PI, grounded:true, safeX:0, safeY:0, safeZ:6.5, targetPos:null });
      setupBalancePuzzle();
      state.sprint.ringX = 0; state.sprint.ringZ = 9.8;
      state.boss = { active:true, zh:'平衡星神', en:'Equilibrium Astral', x:0, y:0.65, z:-34.0, hp:3, maxHp:3, eq:mathGen.generate('combat',4), introShown:false };
      state.monsters = [
        { id:'b1', zh:'星象石像', en:'Star Golem', kind:'golem', x:-6.8, y:0, z:-28.0, homeX:-6.8, homeZ:-28.0, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:0 },
        { id:'b2', zh:'稜鏡蝙蝠', en:'Prism Bat', kind:'imp', x:6.8, y:0, z:-28.0, homeX:6.8, homeZ:-28.0, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:2.1 }
      ];
      state.chests = [{id:'bc1',x:-8.6,y:0,z:4.8,opened:false,openAnim:0},{id:'bc2',x:8.6,y:0,z:-32.0,opened:false,openAnim:0}];
      state.altars = [{id:'mem',x:8.0,z:4.8,zh:'⚖️ 星秤記憶試煉',en:'⚖️ Astral Memory Trial',done:false}];
      state.npcs = [
        makeNPC('yuchen', 'bal_yuchen', -3.8, 0, 5.4, 0.5, [
          { zh:'{player}，我覺得天平左邊好重，原來係放咗成堆數學奇蹟！', en:'{player}, the left pan is super heavy—must be full of math secrets!' }
        ]),
        makeNPC('eirin', 'bal_eirin', 3.8, 0, 5.4, -0.5, [
          { zh:'行近發光砝碼按 F，湊夠目標數字就能升起星光彩虹橋！', en:'Walk up to the glowing weight orbs and press F to raise the Rainbow Star Bridge!' }
        ])
      ];
    }
    else if (worldId === 'clockwork') {
      // STAGE 6: CLOCKWORK BELFRY ISLAND
      // Terrain: South plaza (0,12) r=10.5 y=0; Wings (±14,2) r=4.6 y=1.0; North belfry (0,-14) r=9.6 y=1.4
      Object.assign(state.player, { x:0, y:0, z:14, vx:0, vy:0, vz:0, yaw:Math.PI, grounded:true, safeX:0, safeY:0, safeZ:14, targetPos:null });
      state.sprint.ringX = 0; state.sprint.ringZ = 17.5;
      state.locks = [
        { id:'cw_l', zh:'西側黃銅鐘鎖', en:'West Brass Clock Lock', x:-14.0, y:1.0, z:2.0, unlocked:false, eq:mathGen.generate('combat',4) },
        { id:'cw_r', zh:'東側黃銅鐘鎖', en:'East Brass Clock Lock', x: 14.0, y:1.0, z:2.0, unlocked:false, eq:mathGen.generate('combat',4) }
      ];
      state.boss = { active:true, zh:'時光鐘神', en:'Chronos Pendulum', x:0, y:1.4, z:-15.5, hp:3, maxHp:3, eq:mathGen.generate('combat',4), introShown:false };
      state.monsters = [
        { id:'cw_m1', zh:'發條小兵', en:'Clockwork Imp', kind:'imp', x:-4.5, y:1.4, z:-11.5, homeX:-4.5, homeZ:-11.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:0 },
        { id:'cw_m2', zh:'銅鐘守衛', en:'Brass Golem', kind:'golem', x: 4.5, y:1.4, z:-11.5, homeX: 4.5, homeZ:-11.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:2.4 }
      ];
      state.chests = [{id:'cw_c1',x:-7.5,y:0,z:10.5,opened:false,openAnim:0},{id:'cw_c2',x:7.5,y:1.4,z:-15.5,opened:false,openAnim:0}];
      state.altars = [{id:'mem',x:6.5,z:14.5,zh:'🕰️ 鐘樓記憶陣',en:'🕰️ Belfry Memory Match',done:false}];
      state.npcs = [
        makeNPC('yaoxing', 'cw_yaoxing', -3.8, 0, 12.2, 0.5, [
          { zh:'嘀嗒嘀嗒！{player}，這座鐘樓島會準時報時，唔會遲到！', en:'Tick-tock! {player}, this belfry island is always right on time!' }
        ]),
        makeNPC('eirin', 'cw_eirin', 3.8, 0, 12.2, -0.5, [
          { zh:'沿黃銅橋去東西兩翼解開鐘鎖，北邊鐘樓門就會打開啦～', en:'Cross the brass bridges to unlock both dial wings and open the north belfry!' }
        ])
      ];
    }
    else if (worldId === 'frost') {
      // STAGE 7: MIRROR FROST PALACE
      // Terrain: South (0,13) r=10 y=0; Wings (±13.5,0) r=5.2 y=0.8; Pond (0,0) r=6.5; North (0,-14.5) r=9.5 y=0.6
      Object.assign(state.player, { x:0, y:0, z:15, vx:0, vy:0, vz:0, yaw:Math.PI, grounded:true, safeX:0, safeY:0, safeZ:15, targetPos:null });
      state.sprint.ringX = 0; state.sprint.ringZ = 18.2;
      state.locks = [
        { id:'fr_l', zh:'西翼冰稜鏡鎖', en:'West Prism Lock', x:-13.5, y:0.8, z:0.0, unlocked:false, eq:mathGen.generate('combat',4) },
        { id:'fr_r', zh:'東翼雪晶鏡鎖', en:'East Prism Lock', x: 13.5, y:0.8, z:0.0, unlocked:false, eq:mathGen.generate('combat',4) }
      ];
      state.boss = { active:true, zh:'霜鏡女王', en:'Prism Frost Queen', x:0, y:0.6, z:-15.5, hp:3, maxHp:3, eq:mathGen.generate('combat',4), introShown:false };
      state.monsters = [
        { id:'fr_m1', zh:'冰晶史萊姆', en:'Frost Slime', kind:'slime', x:-10.5, y:0.8, z:1.5, homeX:-10.5, homeZ:1.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:0 },
        { id:'fr_m2', zh:'霜雪小精怪', en:'Glacier Imp', kind:'imp', x: 10.5, y:0.8, z:1.5, homeX: 10.5, homeZ:1.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:1.6 },
        { id:'fr_m3', zh:'冰鏡守衛', en:'Mirror Golem', kind:'golem', x: 0.0, y:0.6, z:-10.0, homeX: 0.0, homeZ:-10.0, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:3.1 }
      ];
      state.chests = [{id:'fr_c1',x:-15.5,y:0.8,z:-1.5,opened:false,openAnim:0},{id:'fr_c2',x:15.5,y:0.8,z:-1.5,opened:false,openAnim:0}];
      state.altars = [{id:'catch',x:6.2,z:15.0,zh:'❄️ 雪晶星光接寶戰',en:'❄️ Snow Star Catcher',done:false}];
      state.npcs = [
        makeNPC('qingxue', 'fr_qingxue', -3.6, 0, 13.0, 0.5, [
          { zh:'哇 {player}，冰面靚到好似鏡咁，我連自己個髮帶都照到閃閃發光！', en:'Ooh {player}, the mirror ice is so shiny my ribbon sparkles!' }
        ]),
        makeNPC('zixuan', 'fr_zixuan', 3.6, 0, 13.0, -0.5, [
          { zh:'解開東西兩邊冰稜鏡鎖，冰橋就會連過中間冰湖去見霜鏡女王！', en:'Unlock both Prism Locks to raise the crystal bridge over the frozen pond!' }
        ])
      ];
    }
    else if (worldId === 'harbor') {
      // STAGE 8: GEOMETRIC TRADE HARBOR
      // Terrain: South dock (0,13.5) r=10.5 y=0; U-piers x=±12.5 z=-10..10 w=5 y=0.5; North lighthouse (0,-14) r=9.8 y=0.8
      Object.assign(state.player, { x:0, y:0, z:15, vx:0, vy:0, vz:0, yaw:Math.PI, grounded:true, safeX:0, safeY:0, safeZ:15, targetPos:null });
      state.sprint.ringX = 0; state.sprint.ringZ = 18.5;
      state.locks = [
        { id:'hb_l', zh:'西碼頭貨鎖', en:'West Cargo Lock', x:-12.5, y:0.5, z:-2.5, unlocked:false, eq:mathGen.generate('combat',4) },
        { id:'hb_r', zh:'東碼頭貨鎖', en:'East Cargo Lock', x: 12.5, y:0.5, z:-2.5, unlocked:false, eq:mathGen.generate('combat',4) }
      ];
      state.boss = { active:true, zh:'巨艦貨王', en:'Kraken Merchant', x:0, y:0.8, z:-15.5, hp:3, maxHp:3, eq:mathGen.generate('combat',4), introShown:false };
      state.monsters = [
        { id:'hb_m1', zh:'海港墨魚怪', en:'Dock Squid', kind:'squid', x:-12.5, y:0.5, z:4.0, homeX:-12.5, homeZ:4.0, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:0 },
        { id:'hb_m2', zh:'貨箱水母怪', en:'Harbor Jelly', kind:'jelly', x: 12.5, y:0.5, z:4.0, homeX: 12.5, homeZ:4.0, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:2.0 }
      ];
      state.chests = [
        {id:'hb_c1',x:-12.5,y:0.5,z:-7.8,opened:false,openAnim:0},
        {id:'hb_c2',x: 12.5,y:0.5,z:-7.8,opened:false,openAnim:0},
        {id:'hb_c3',x: -7.2,y:0.8,z:-14.8,opened:false,openAnim:0}
      ];
      state.altars = [{id:'mem',x:6.8,z:15.2,zh:'⚓ 商港記憶試煉',en:'⚓ Harbor Memory Match',done:false}];
      state.npcs = [
        makeNPC('hailan', 'hb_hailan', -3.8, 0, 13.2, 0.5, [
          { zh:'海風吹得好舒服呀 {player}！兩邊棧橋都有寶箱同貨鎖等你探索！', en:'What a lovely sea breeze, {player}! Both piers have cargo locks and chests!' }
        ]),
        makeNPC('yaoxing', 'hb_yaoxing', 3.8, 0, 13.2, -0.5, [
          { zh:'我啱啱幫燈塔計完角度，貨船唔會撞埋嚟，{player} 安心出發啦！', en:'I checked the lighthouse math—clear sailing ahead, {player}!' }
        ])
      ];
    }
    else if (worldId === 'skyline') {
      // STAGE 9: WINDMILL FRACTION VALLEY
      // Terrain: South (0,13.5) r=10.5 y=0; Mid (0,1.5) r=7.8 y=1.0; Wings (±13.5,1.5) r=4.8 y=1.0; North summit (0,-14) r=9.5 y=2.0
      Object.assign(state.player, { x:0, y:0, z:15, vx:0, vy:0, vz:0, yaw:Math.PI, grounded:true, safeX:0, safeY:0, safeZ:15, targetPos:null });
      state.sprint.ringX = 0; state.sprint.ringZ = 18.5;
      state.locks = [
        { id:'sl_l', zh:'西側風車印記', en:'West Windmill Seal', x:-13.5, y:1.0, z:1.5, unlocked:false, eq:mathGen.generate('combat',4) },
        { id:'sl_r', zh:'東側風車印記', en:'East Windmill Seal', x: 13.5, y:1.0, z:1.5, unlocked:false, eq:mathGen.generate('combat',4) }
      ];
      state.boss = { active:true, zh:'風暴磨坊主', en:'Gale Weaver', x:0, y:2.0, z:-15.5, hp:3, maxHp:3, eq:mathGen.generate('combat',4), introShown:false };
      state.monsters = [
        { id:'sl_m1', zh:'旋風小妖', en:'Breeze Imp', kind:'imp', x:-4.8, y:1.0, z:1.5, homeX:-4.8, homeZ:1.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:0 },
        { id:'sl_m2', zh:'麥田史萊姆', en:'Meadow Slime', kind:'slime', x: 4.8, y:1.0, z:1.5, homeX: 4.8, homeZ:1.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:1.5 },
        { id:'sl_m3', zh:'磨坊石像', en:'Mill Golem', kind:'golem', x: 0.0, y:2.0, z:-10.5, homeX: 0.0, homeZ:-10.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:3.0 }
      ];
      state.chests = [{id:'sl_c1',x:-7.0,y:0,z:12.2,opened:false,openAnim:0},{id:'sl_c2',x:6.8,y:2.0,z:-15.0,opened:false,openAnim:0}];
      state.altars = [{id:'catch',x:6.4,z:15.0,zh:'🌾 風谷星光接寶戰',en:'🌾 Valley Star Catcher',done:false}];
      state.npcs = [
        makeNPC('yuchen', 'sl_yuchen', -3.6, 0, 13.0, 0.5, [
          { zh:'嘩！條披風吹到飄晒起嚟啦 {player}，好似超級數學英雄！', en:'Whoa, my cape is flying like a math superhero, {player}!' }
        ]),
        makeNPC('eirin', 'sl_eirin', 3.6, 0, 13.0, -0.5, [
          { zh:'上到中層平台再行去左右風車，解開兩個印記就能登上山頂磨坊！', en:'Climb to the mid terrace, unlock both windmill seals, then head to the summit!' }
        ])
      ];
    }
    else {
      // STAGE 10: ULTIMATE ASTROLABE CITADEL
      // Terrain: South (0,14) r=10 y=0; Wings (±14.5,1.0) r=5.2 y=0.6; Mid (0,2.0) r=5.5 y=0.6; North dome (0,-14.5) r=10.5 y=1.2
      Object.assign(state.player, { x:0, y:0, z:15.5, vx:0, vy:0, vz:0, yaw:Math.PI, grounded:true, safeX:0, safeY:0, safeZ:15.5, targetPos:null });
      state.sprint.ringX = 0; state.sprint.ringZ = 19.0;
      state.locks = [
        { id:'ct_l', zh:'西軌星盤鎖', en:'West Astrolabe Lock', x:-14.5, y:0.6, z:1.0, unlocked:false, eq:mathGen.generate('combat',4) },
        { id:'ct_r', zh:'東軌星盤鎖', en:'East Astrolabe Lock', x: 14.5, y:0.6, z:1.0, unlocked:false, eq:mathGen.generate('combat',4) },
        { id:'ct_c', zh:'中樞星環鎖', en:'Central Orbital Lock', x:  0.0, y:0.6, z:2.0, unlocked:false, eq:mathGen.generate('combat',4) }
      ];
      state.boss = { active:true, zh:'原初數王', en:'Prime Sovereign', x:0, y:1.2, z:-16.0, hp:5, maxHp:5, eq:mathGen.generate('combat',4), introShown:false };
      state.monsters = [
        { id:'ct_m1', zh:'星塵法靈', en:'Astral Imp', kind:'imp', x:-12.5, y:0.6, z:3.0, homeX:-12.5, homeZ:3.0, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:0 },
        { id:'ct_m2', zh:'星環石像', en:'Orbit Golem', kind:'golem', x: 12.5, y:0.6, z:3.0, homeX: 12.5, homeZ:3.0, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:1.9 },
        { id:'ct_m3', zh:'穹頂守衛', en:'Dome Sentinel', kind:'golem', x: 0.0, y:1.2, z:-10.5, homeX: 0.0, homeZ:-10.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:3.6 }
      ];
      state.chests = [
        {id:'ct_c1',x:-7.2,y:0,z:13.5,opened:false,openAnim:0},
        {id:'ct_c2',x: 7.2,y:0,z:13.5,opened:false,openAnim:0},
        {id:'ct_c3',x:-7.5,y:1.2,z:-15.0,opened:false,openAnim:0}
      ];
      state.altars = [{id:'mem',x:6.4,z:16.0,zh:'✨ 終極星圖記憶陣',en:'✨ Astrolabe Memory Trial',done:false}];
      state.npcs = [
        makeNPC('qingxue', 'ct_qingxue', -3.6, 0, 13.5, 0.5, [
          { zh:'終點就喺前面喇 {player}！解開 3 個星盤鎖就能挑戰原初數王！', en:'This is the grand finale, {player}! Unlock all 3 Astrolabe Seals to face the Prime Sovereign!' }
        ]),
        makeNPC('yuchen', 'ct_yuchen', 3.6, 0, 13.5, -0.5, [
          { zh:'原初數王有 5 層護盾！我相信 {player} 一定做得到，加油！', en:'The Prime Sovereign has 5 shields—I know you can beat it, {player}!' }
        ])
      ];
    }

    // Keep optional showStory behavior strictly off by default
    if (showStory && state.npcs.length > 0 && state.npcs[0].lines) {
      playDialogue(state.npcs[0].lines);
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
