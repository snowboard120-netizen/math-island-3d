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
    carnival: {
      stamps: { tile: false, blocks: false, market: false },
      stampCount: 0,
      finaleUnlocked: false,
      tileGrid: [],
      tileRule: { zh: '', en: '' },
      tileNeeded: 0,
      tileFound: 0,
      blockSlots: [],
      blockTarget: 6,
      blockDesc: { zh: '', en: '' },
      marketItems: [],
      cart: [],
      cartTarget: 20,
      cartDiscount: 1.0,
      cartSum: 0,
      checkoutPos: { x: 0, z: 6.2 },
      clearPos: { x: 0, z: 11.2 },
      rings: [],
      ringNextIdx: 0,
      ringsDone: false,
      ringDesc: { zh: '', en: '' },
      gates: [],
      gatePhase: 0,
      gateStartVal: 0,
      gateTargetVal: 0,
      gateActive: false,
      gateCooldown: 0,
      gateBeamTimer: 0,
      gateBeamTarget: { x: 0, y: 2.2, z: -22.5 },
      cheerTimer: 0,
      lanterns: []
    },
    npcs: [],
    sprint: { active:false, timer:0, collected:0, total:8, stars:[], ringX:0, ringZ:8.2 },
    boss: { active:true, zh:'', en:'', x:0, y:0, z:-37, hp:3, maxHp:3, eq:null, introShown:false },
    monsters: [], chests: [], altars: [], pickups: [], orbs: [], particles: [], ambientMotes: [],
    toyNodes: [], sticker: null,
    bonusEvents: [], bonusSpawnTimer: 22.0, speedBoostTimer: 0,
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
      hairStyle:'twintails', accessory:'star', accent:'#f472b6', pitch:720,
      hatReactZh:'哇！你頂新帽好可愛，閃閃發光咁！', hatReactEn:'Whoa! Your hat is super cute and sparkly!',
      petReactZh:'你隻小寵物好得意呀，我可唔可以同佢打招呼？', petReactEn:'Your little pet is adorable! Can I say hi?'
    },
    zixuan: {
      portraitId:'zixuan', avatar:'🧣', gender:'boy', nameZh:'子軒', nameEn:'Zixuan',
      hairColor:[0.18,0.28,0.52], skinColor:[0.98,0.86,0.76], outfitColor:[0.16,0.62,0.88], accentColor:[0.98,0.92,0.48], eyeColor:[0.24,0.52,0.92],
      hairStyle:'swept', accessory:'scarf', accent:'#38bdf8', pitch:560,
      hatReactZh:'型喎！戴住呢頂帽好似高階魔法師咁！', hatReactEn:'Nice! You look like a master mage in that hat!',
      petReactZh:'帶埋寵物一齊冒險，解題速度一定 double up！', petReactEn:'With a pet buddy along, your math speed will double!'
    },
    qingxue: {
      portraitId:'qingxue', avatar:'🌙', gender:'girl', nameZh:'晴雪', nameEn:'Qingxue',
      hairColor:[0.72,0.62,0.95], skinColor:[1.0,0.90,0.84], outfitColor:[0.36,0.24,0.72], accentColor:[0.58,0.94,1.0], eyeColor:[0.62,0.42,0.96],
      hairStyle:'long', accessory:'ribbon', accent:'#c084fc', pitch:690,
      hatReactZh:'呢頂帽嘅顏色同星光好襯呀～', hatReactEn:'That hat color matches the starlight so well!',
      petReactZh:'佢好似好鍾意跟住你，感覺好溫暖！', petReactEn:'It loves following you—so cozy!'
    },
    yaoxing: {
      portraitId:'yaoxing', avatar:'🥽', gender:'boy', nameZh:'耀星', nameEn:'Yaoxing',
      hairColor:[0.48,0.28,0.16], skinColor:[0.96,0.82,0.70], outfitColor:[0.90,0.58,0.18], accentColor:[0.98,0.94,0.45], eyeColor:[0.95,0.68,0.18],
      hairStyle:'goggles', accessory:'goggles', accent:'#facc15', pitch:540,
      hatReactZh:'你頂帽同我副護目鏡一樣咁有型！', hatReactEn:'Your hat is as cool as my goggles!',
      petReactZh:'哇！佢識唔識幫我搵寶箱呀？', petReactEn:'Whoa! Can your pet help spot treasure chests?'
    },
    hailan: {
      portraitId:'hailan', avatar:'🐚', gender:'girl', nameZh:'海藍', nameEn:'Hailan',
      hairColor:[0.20,0.76,0.78], skinColor:[1.0,0.88,0.80], outfitColor:[0.14,0.46,0.64], accentColor:[1.0,0.62,0.76], eyeColor:[0.18,0.82,0.86],
      hairStyle:'bob', accessory:'pearl', accent:'#2dd4bf', pitch:740,
      hatReactZh:'你頂帽喺日光下面閃得似海面浪花咁！', hatReactEn:'Your hat sparkles like ocean waves in the sun!',
      petReactZh:'你隻夥伴咁乖，一定好鍾意聽海浪聲！', petReactEn:'What a sweet pet—it must love the sea breeze!'
    },
    yuchen: {
      portraitId:'yuchen', avatar:'⭐', gender:'boy', nameZh:'羽晨', nameEn:'Yuchen',
      hairColor:[0.92,0.38,0.24], skinColor:[0.98,0.85,0.75], outfitColor:[0.22,0.32,0.48], accentColor:[1.0,0.76,0.26], eyeColor:[0.95,0.48,0.22],
      hairStyle:'spiky', accessory:'cape', accent:'#fb923c', pitch:520,
      hatReactZh:'哇！新帽氣場滿分，準備好挑戰 Boss 未？', hatReactEn:'Awesome hat! Ready to take on the Boss?',
      petReactZh:'有佢陪住你，我哋一定無敵啦！', petReactEn:'With your pet beside you, we are unstoppable!'
    },
    fairy: {
      id:'fairy', gender:'girl', nameZh:'小精靈', nameEn:'Fairy', portraitId:'fairy',
      hairColor:[0.62,0.90,1.0], skinColor:[1.0,0.88,0.78], outfitColor:[0.28,0.78,0.92], accentColor:[1.0,0.72,0.88], eyeColor:[0.24,0.68,0.92],
      hairStyle:'bob', accessory:'star', accent:'#38bdf8', pitch:760,
      hatReactZh:'星光灑喺你頂新帽度好夢幻呀！', hatReactEn:'Starlight looks magical on your hat!',
      petReactZh:'多咗一位好朋友一齊飛，好開心！', petReactEn:'So happy to have another friend along!'
    },
    mage: {
      id:'mage', gender:'boy', nameZh:'小法師', nameEn:'Mage', portraitId:'mage',
      hairColor:[0.26,0.22,0.18], skinColor:[1.0,0.85,0.70], outfitColor:[0.18,0.50,0.88], accentColor:[1.0,0.86,0.22], eyeColor:[0.14,0.20,0.36],
      hairStyle:'swept', accessory:'cape', accent:'#60a5fa', pitch:540,
      hatReactZh:'呢頂帽真係充滿魔法力量！', hatReactEn:'That hat is full of magic power!',
      petReactZh:'記住答啱題目，佢就會慢慢進化呀！', petReactEn:'Answer questions to help your pet evolve!'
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
      hatReactZh: p.hatReactZh || '',
      hatReactEn: p.hatReactEn || '',
      petReactZh: p.petReactZh || '',
      petReactEn: p.petReactEn || '',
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
    state.toyNodes = []; state.sticker = null;
    state.bonusEvents = []; state.bonusSpawnTimer = 22.0; state.speedBoostTimer = 0;
    resetCarnivalState();

    if (worldId === 'sky') {
      // STAGE 1: SKY MEADOW ISLAND
      Object.assign(state.player, { x:0, y:0, z:5, vx:0, vy:0, vz:0, yaw:Math.PI, grounded:true, safeX:0, safeY:0, safeZ:5, targetPos:null });
      setupBridgePuzzle();
      state.sprint.ringX = 0; state.sprint.ringZ = 8.4;
      state.sticker = { id:'sticker_sky', x:6.8, y:0, z:5.8, nameZh:'雲端紙鶴貼紙', nameEn:'Sky Crane Sticker' };
      state.boss = { active:true, zh:'暗影大法師', en:'Shadow Archmage', x:0, y:0.65, z:-37.2, hp:3, maxHp:3, eq:mathGen.generate('combat',4), introShown:false };
      state.monsters = [
        { id:'s1', zh:'暗影史萊姆', en:'Shadow Slime', kind:'slime', x:5.2, y:0, z:-0.5, homeX:5.2, homeZ:-0.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:0 },
        { id:'s2', zh:'紫影小惡魔', en:'Shadow Imp', kind:'imp', x:-4.0, y:0, z:-27.2, homeX:-4.0, homeZ:-27.2, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:2 },
        { id:'s3', zh:'遺跡守衛怪', en:'Ruin Guardian', kind:'slime', x:4.0, y:0, z:-30.5, homeX:4.0, homeZ:-30.5, alive:true, defeatedAnim:0, knockVx:0, knockVz:0, eq:mathGen.generate('combat',4), bobPhase:4 }
      ];
      state.chests = [{id:'sc1',x:-6.5,y:1.4,z:3.5,opened:false,openAnim:0},{id:'sc2',x:-7.5,y:0,z:-33.5,opened:false,openAnim:0}];
      state.altars = [{id:'mem',x:-5.8,z:-3.2,zh:'🧩 記憶符文配對陣',en:'🧩 Rune Memory Match',done:false}];
      state.npcs = [
        makeNPC('eirin', 'sky_eirin', -3.2, 0, 2.2, 0.5, [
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
      state.sticker = { id:'sticker_pyramid', x:-10.8, y:0, z:-13.5, nameZh:'太陽甲蟲貼紙', nameEn:'Sun Scarab Sticker' };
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
      state.sticker = { id:'sticker_lava', x:-4.2, y:0, z:8.8, nameZh:'熔岩火花貼紙', nameEn:'Magma Spark Sticker' };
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
      state.sticker = { id:'sticker_ocean', x:-5.6, y:0, z:3.4, nameZh:'珍珠貝殼貼紙', nameEn:'Pearl Shell Sticker' };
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
      state.sticker = { id:'sticker_balance', x:7.4, y:0, z:-2.8, nameZh:'星秤羽毛貼紙', nameEn:'Feather Scale Sticker' };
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
      state.sticker = { id:'sticker_clockwork', x:-15.2, y:1.0, z:0.0, nameZh:'金幣齒輪貼紙', nameEn:'Brass Gear Sticker' };
      state.toyNodes = [
        { kind:'clock_pad', x: 0.0, y:0.0, z: 7.5, label:'12', val:12, active:false },
        { kind:'clock_pad', x: 4.5, y:0.0, z:12.0, label:'3',  val:3,  active:false },
        { kind:'clock_pad', x: 0.0, y:0.0, z:16.5, label:'6',  val:6,  active:false },
        { kind:'clock_pad', x:-4.5, y:0.0, z:12.0, label:'9',  val:9,  active:false }
      ];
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
      state.sticker = { id:'sticker_frost', x:-6.8, y:0, z:16.5, nameZh:'極光冰花貼紙', nameEn:'Aurora Crystal Sticker' };
      state.toyNodes = [
        { kind:'ice_tile', x:-3.2, y:0.0, z: 9.8, label:'2', val:2, active:false },
        { kind:'ice_tile', x: 3.2, y:0.0, z: 9.8, label:'4', val:4, active:false },
        { kind:'ice_tile', x:-3.2, y:0.0, z:16.2, label:'6', val:6, active:false },
        { kind:'ice_tile', x: 3.2, y:0.0, z:16.2, label:'8', val:8, active:false }
      ];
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
      state.sticker = { id:'sticker_harbor', x:12.5, y:0.5, z:-9.2, nameZh:'燈塔船票貼紙', nameEn:'Harbor Ticket Sticker' };
      state.toyNodes = [
        { kind:'cargo_pad', x:-5.0, y:0.0, z:10.5, label:'3t', val:3, active:false },
        { kind:'cargo_pad', x: 0.0, y:0.0, z: 9.5, label:'5t', val:5, active:false },
        { kind:'cargo_pad', x: 5.0, y:0.0, z:10.5, label:'2t', val:2, active:false }
      ];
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
      state.sticker = { id:'sticker_skyline', x:13.5, y:1.0, z:-1.2, nameZh:'風車蒲公英貼紙', nameEn:'Windmill Seed Sticker' };
      state.toyNodes = [
        { kind:'wind_ring', x:-3.2, y:1.0, z: 1.5, label:'1/4', val:0.25, active:false },
        { kind:'wind_ring', x: 0.0, y:1.0, z:-1.8, label:'1/2', val:0.50, active:false },
        { kind:'wind_ring', x: 3.2, y:1.0, z: 1.5, label:'3/4', val:0.75, active:false }
      ];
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
    else if (worldId === 'citadel') {
      // STAGE 10: ULTIMATE ASTROLABE CITADEL
      // Terrain: South (0,14) r=10 y=0; Wings (±14.5,1.0) r=5.2 y=0.6; Mid (0,2.0) r=5.5 y=0.6; North dome (0,-14.5) r=10.5 y=1.2
      Object.assign(state.player, { x:0, y:0, z:15.5, vx:0, vy:0, vz:0, yaw:Math.PI, grounded:true, safeX:0, safeY:0, safeZ:15.5, targetPos:null });
      state.sprint.ringX = 0; state.sprint.ringZ = 19.0;
      state.sticker = { id:'sticker_citadel', x:6.8, y:1.2, z:-17.2, nameZh:'質數星盤貼紙', nameEn:'Prime Astrolabe Sticker' };
      state.toyNodes = [
        { kind:'prime_stone', x:-4.2, y:0.0, z:11.2, label:'2', val:2, active:false },
        { kind:'prime_stone', x:-1.4, y:0.0, z: 9.4, label:'3', val:3, active:false },
        { kind:'prime_stone', x: 1.4, y:0.0, z: 9.4, label:'5', val:5, active:false },
        { kind:'prime_stone', x: 4.2, y:0.0, z:11.2, label:'7', val:7, active:false }
      ];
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
    else if (worldId === 'carnival') {
      // STAGE 11: STARLIGHT LANTERN CARNIVAL (Zero-Popup Toybox Sandbox!)
      Object.assign(state.player, { x:0, y:0, z:14.2, vx:0, vy:0, vz:0, yaw:Math.PI, grounded:true, safeX:0, safeY:0, safeZ:14.2, targetPos:null });
      // BUG-09: keep >3.5u clearance between spawn (0, 14.2) and sprint ring (5.4, 13.0)
      state.sprint.ringX = 5.4; state.sprint.ringZ = 13.0;
      state.sticker = { id:'sticker_carnival', x:7.8, y:0, z:9.8, nameZh:'祭典狐面貼紙', nameEn:'Festival Mask Sticker' };
      state.boss = { active:true, defeated:false, zh:'燈籠小丑王', en:'Lantern Jester', x:0, y:0.8, z:-23.5, hp:3, maxHp:3, eq:mathGen.generate('combat',4), introShown:false };
      state.locks = [];
      state.monsters = [];
      state.chests = [];
      state.altars = [];
      state.npcs = [
        makeNPC('eirin', 'cv_eirin', -7.2, 0, 5.6, 0.6, [
          { zh:'歡迎來到星海燈籠祭典 {player}！左邊係「跳跳磚」試煉，踩中正確數字就會亮金色呀！', en:'Welcome to the Lantern Carnival, {player}! Try the Tile Hop on the west—step on the right numbers!' },
          { zh:'只要喺玩具工坊集齊 2 枚印章，北邊彩虹跑道就會開放啦～', en:'Collect any 2 Toybox stamps to unlock the north Rainbow Track!' }
        ]),
        makeNPC('yuchen', 'cv_yuchen', 7.2, 0, 5.6, -0.6, [
          { zh:'右邊係「積木疊疊樂」！行近方格按 F 增減積木，湊啱總數就贏到印章喇 {player}！', en:'East side is the 3D Block Builder! Press F on each pad to match the target total, {player}!' }
        ]),
        makeNPC('hailan', 'cv_hailan', -7.4, 0, 11.0, 0.9, [
          { zh:'{player}，夜市小攤有好多可愛紀念品，行近按 F 放入購物籃，再去結帳台剛好湊夠數！', en:'Pick cute treats at the stalls with F, then step onto the Checkout mat with the exact total, {player}!' }
        ])
      ];
      setupCarnival();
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

  function resetCarnivalState() {
    state.carnival = {
      stamps: { tile: false, blocks: false, market: false },
      stampCount: 0,
      finaleUnlocked: false,
      tileGrid: [],
      tileRule: { zh: '', en: '' },
      tileNeeded: 0,
      tileFound: 0,
      blockSlots: [],
      blockTarget: 6,
      blockDesc: { zh: '', en: '' },
      marketItems: [],
      cart: [],
      cartTarget: 20,
      cartDiscount: 1.0,
      cartSum: 0,
      checkoutPos: { x: 0, z: 6.2 },
      clearPos: { x: 0, z: 11.2 },
      rings: [],
      ringNextIdx: 0,
      ringsDone: false,
      ringDesc: { zh: '', en: '' },
      gates: [],
      gatePhase: 0,
      gateStartVal: 0,
      gateTargetVal: 0,
      gateActive: false,
      gateCooldown: 0,
      gateBeamTimer: 0,
      gateBeamTarget: { x: 0, y: 2.2, z: -22.5 },
      cheerTimer: 0,
      lanterns: [],
      _checkoutCooldown: 0,
      _ringCooldown: 0
    };
  }

  function setupCarnival() {
    resetCarnivalState();
    const c = state.carnival;
    const g = mathGen.grade || 3;

    // 1. West Zone A: 3x3 Tile Hop centered around (-11.5, 2.0), spacing 2.4
    const tileNeeded = g <= 3 ? randInt(3, 4) : randInt(3, 5);
    let ruleZh = '', ruleEn = '';
    const okVals = [];
    const badVals = [];
    const used = new Set();
    const pickUnique = (pool, target, count) => {
      const copy = pool.filter(v => !used.has(v));
      while (target.length < count && copy.length > 0) {
        const idx = randInt(0, copy.length - 1);
        const val = copy.splice(idx, 1)[0];
        used.add(val);
        target.push(val);
      }
    };

    if (g <= 3) {
      const mChoices = g <= 2 ? [2, 5] : [3, 4, 5];
      const mult = mChoices[randInt(0, mChoices.length - 1)];
      ruleZh = `踏上「${mult} 的倍數」磚塊！`;
      ruleEn = `Step on multiples of ${mult}!`;
      const goodPool = [];
      const badPool = [];
      for (let v = 2; v <= mult * 10; v++) {
        if (v % mult === 0) goodPool.push(v);
        else badPool.push(v);
      }
      pickUnique(goodPool, okVals, tileNeeded);
      pickUnique(badPool, badVals, 9 - tileNeeded);
    } else if (g === 4 || Math.random() < 0.5) {
      const mult = g <= 4 ? 6 : 7;
      ruleZh = `踏上「${mult} 的倍數」磚塊！`;
      ruleEn = `Step on multiples of ${mult}!`;
      const goodPool = [];
      const badPool = [];
      for (let v = 6; v <= mult * 10; v++) {
        if (v % mult === 0) goodPool.push(v);
        else badPool.push(v);
      }
      pickUnique(goodPool, okVals, tileNeeded);
      pickUnique(badPool, badVals, 9 - tileNeeded);
    } else {
      ruleZh = '踏上「質數」磚塊！';
      ruleEn = 'Step on PRIME number tiles!';
      const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
      const comps = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25, 26, 27, 28];
      pickUnique(primes, okVals, tileNeeded);
      pickUnique(comps, badVals, 9 - tileNeeded);
    }

    const tileEntries = [
      ...okVals.map(v => ({ val: v, ok: true })),
      ...badVals.map(v => ({ val: v, ok: false }))
    ];
    for (let i = tileEntries.length - 1; i > 0; i--) {
      const j = randInt(0, i);
      [tileEntries[i], tileEntries[j]] = [tileEntries[j], tileEntries[i]];
    }
    c.tileGrid = tileEntries.map((entry, idx) => {
      const row = Math.floor(idx / 3);
      const col = idx % 3;
      return {
        x: -11.5 + (col - 1) * 2.4,
        z: 2.0 + (row - 1) * 2.4,
        val: entry.val,
        ok: entry.ok,
        stepped: false,
        dropY: 0,
        label: String(entry.val)
      };
    });
    c.tileRule = { zh: ruleZh, en: ruleEn };
    c.tileNeeded = okVals.length;
    c.tileFound = 0;

    // 2. East Zone B: 3D Block Builder around (11.5, 2.0), 4 slots in 2x2 spacing 2.6
    const slotCoords = [
      { x: 10.2, z: 0.7, color: [1.0, 0.45, 0.56] },
      { x: 12.8, z: 0.7, color: [0.35, 0.85, 1.0] },
      { x: 10.2, z: 3.3, color: [1.0, 0.82, 0.25] },
      { x: 12.8, z: 3.3, color: [0.42, 0.92, 0.58] }
    ];
    c.blockSlots = slotCoords.map(s => ({ x: s.x, z: s.z, count: 0, max: 3, color: s.color }));
    c.blockTarget = g <= 3 ? randInt(4, 7) : g <= 5 ? randInt(6, 9) : randInt(7, 10);
    c.blockDesc = {
      zh: `疊出總共 ${c.blockTarget} 個積木！`,
      en: `Stack exactly ${c.blockTarget} blocks!`
    };

    // 3. South-Center Zone A: Market Cart (4 stalls + checkout + clear)
    const stallMeta = [
      { id: 'lantern', x: -4.8, z: 8.8, icon: '🏮', nameZh: '小燈籠', nameEn: 'Lantern', color: [1.0, 0.42, 0.32] },
      { id: 'dango',   x: -2.2, z: 10.6, icon: '🍡', nameZh: '糖葫蘆', nameEn: 'Dango',   color: [1.0, 0.62, 0.78] },
      { id: 'mask',    x:  2.2, z: 10.6, icon: '🦊', nameZh: '狐狸面具', nameEn: 'Fox Mask', color: [1.0, 0.80, 0.28] },
      { id: 'tea',     x:  4.8, z: 8.8, icon: '🧋', nameZh: '星光奶茶', nameEn: 'Star Tea', color: [0.42, 0.86, 0.98] }
    ];
    const priceSet = g >= 6 ? [5, 10, 15, 20] : g <= 3 ? [3, 4, 6, 8] : [4, 5, 7, 9];
    c.marketItems = stallMeta.map((m, i) => ({
      id: m.id,
      x: m.x,
      z: m.z,
      icon: m.icon,
      nameZh: m.nameZh,
      nameEn: m.nameEn,
      price: priceSet[i],
      color: m.color
    }));
    c.cart = [];
    c.cartSum = 0;
    c.cartDiscount = g >= 6 ? 0.8 : 1.0;
    const pickCount = randInt(2, 3);
    let rawTarget = 0;
    for (let i = 0; i < pickCount; i++) {
      rawTarget += c.marketItems[randInt(0, c.marketItems.length - 1)].price;
    }
    c.cartTarget = Math.round(rawTarget * c.cartDiscount);
    c.checkoutPos = { x: 0, z: 6.2 };
    c.clearPos = { x: 0, z: 11.2 };

    // 4. North Finale C: 3 Sequence Rings along z = -7.2, -10.4, -13.6
    let seqVals, seqLabels, seqZh, seqEn;
    if (g <= 3) {
      const step = [2, 3, 5][randInt(0, 2)];
      const start = randInt(1, 3) * step;
      seqVals = [start, start + step, start + step * 2];
      seqLabels = seqVals.map(String);
      seqZh = `由小到大穿過數列光環（+${step}）：${seqLabels.join(' → ')}`;
      seqEn = `Pass rings in order (+${step}): ${seqLabels.join(' → ')}`;
    } else if (Math.random() < 0.5) {
      const start = randInt(2, 4);
      seqVals = [start, start * 2, start * 4];
      seqLabels = seqVals.map(String);
      seqZh = `由小到大穿過倍增光環（×2）：${seqLabels.join(' → ')}`;
      seqEn = `Pass rings in order (×2): ${seqLabels.join(' → ')}`;
    } else {
      seqVals = [0.25, 0.5, 0.75];
      seqLabels = ['1/4', '1/2', '3/4'];
      seqZh = '由小到大穿過分數光環：1/4 → 1/2 → 3/4';
      seqEn = 'Pass fraction rings in order: 1/4 → 1/2 → 3/4';
    }
    const ringZ = [-7.2, -10.4, -13.6];
    const ringX = [-2.0, 0.0, 2.0];
    const ringColors = [
      [1.0, 0.55, 0.35],
      [0.35, 0.90, 1.0],
      [1.0, 0.88, 0.25]
    ];
    const orderIdxPool = [0, 1, 2];
    for (let i = orderIdxPool.length - 1; i > 0; i--) {
      const j = randInt(0, i);
      [orderIdxPool[i], orderIdxPool[j]] = [orderIdxPool[j], orderIdxPool[i]];
    }
    c.rings = ringZ.map((rz, slotIdx) => {
      const oIdx = orderIdxPool[slotIdx];
      return {
        x: ringX[slotIdx],
        z: rz,
        val: seqVals[oIdx],
        orderIdx: oIdx,
        passed: false,
        label: seqLabels[oIdx],
        color: ringColors[oIdx]
      };
    });
    c.ringNextIdx = 0;
    c.ringsDone = false;
    c.ringDesc = { zh: seqZh, en: seqEn };

    // 5. Decorative floating lanterns
    c.lanterns = [];
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const rad = i % 2 === 0 ? 11.2 : 14.5;
      c.lanterns.push({
        x: Math.cos(angle) * rad,
        y: 3.4 + (i % 3) * 1.1,
        z: 4.5 + Math.sin(angle) * (rad * 0.95) - (i > 9 ? 10 : 0),
        phase: i * 0.7,
        color: i % 3 === 0 ? [1.0, 0.45, 0.35] : i % 3 === 1 ? [1.0, 0.82, 0.28] : [1.0, 0.58, 0.78]
      });
    }

    if (typeof updateQuest === 'function') updateQuest();
  }

  function setupCarnivalGateRound() {
    const c = state.carnival;
    const g = mathGen.grade || 3;
    const applyOp = (a, op, b) => op === '+' ? a + b : op === '-' ? a - b : a * b;
    let startVal = 0, targetVal = 0, gatesData = [];
    const specialRoll = g >= 3 ? Math.random() : 1.0;

    if (specialRoll < 0.18) {
      // Fraction gate round: e.g. 1/2 of 12 = 6
      const dens = g <= 4 ? [2, 4] : [2, 4, 5];
      const den = dens[randInt(0, dens.length - 1)];
      const num = den === 2 ? 1 : randInt(1, den - 1);
      const base = den * randInt(2, 6);
      startVal = base;
      targetVal = (base * num) / den;
      gatesData = [{ op: 'frac', val: targetVal, label: `${num}/${den}`, isCorrect: true }];
      const used = new Set([`${num}/${den}`]);
      const cands = ['1/2', '1/3', '1/4', '2/3', '3/4', '1/5', '2/5', '3/5', '4/5'];
      for (const lbl of shuffle(cands)) {
        if (gatesData.length >= 3) break;
        if (used.has(lbl)) continue;
        const [n2, d2] = lbl.split('/').map(Number);
        if (Math.abs((base * n2) / d2 - targetVal) < 0.01) continue;
        used.add(lbl);
        gatesData.push({ op: 'frac', val: (base * n2) / d2, label: lbl, isCorrect: false });
      }
      c.gateModeDesc = { zh: `${startVal} 的幾分之幾 = ${targetVal}？`, en: `Which fraction of ${startVal} = ${targetVal}?` };
    } else if (specialRoll < 0.32 && g >= 4) {
      // Angle gate round: straight line 180° - a° = target°
      const a = [30, 45, 60, 75, 90, 120][randInt(0, 5)];
      startVal = 180;
      targetVal = 180 - a;
      gatesData = [{ op: '-', val: a, label: `-${a}°`, isCorrect: true }];
      const used = new Set([a]);
      for (const d of shuffle([20, 30, 40, 45, 50, 60, 75, 80, 90, 100, 120])) {
        if (gatesData.length >= 3) break;
        if (used.has(d)) continue;
        used.add(d);
        gatesData.push({ op: '-', val: d, label: `-${d}°`, isCorrect: false });
      }
      c.gateModeDesc = { zh: `平角 180° 減去哪個角 = ${targetVal}°？`, en: `180° minus which angle = ${targetVal}°?` };
    } else if (specialRoll < 0.46 && g >= 5) {
      // Discount gate round: 100 × 0.8 = 80
      const base = [20, 40, 50, 60, 80, 100][randInt(0, 5)];
      const disc = [10, 20, 25, 50][randInt(0, 3)];
      startVal = base;
      targetVal = Math.round(base * (100 - disc) / 100);
      gatesData = [{ op: 'disc', val: disc, label: `-${disc}%`, isCorrect: true }];
      const used = new Set([disc]);
      for (const d of shuffle([10, 20, 25, 30, 40, 50])) {
        if (gatesData.length >= 3) break;
        if (used.has(d)) continue;
        used.add(d);
        gatesData.push({ op: 'disc', val: d, label: `-${d}%`, isCorrect: false });
      }
      c.gateModeDesc = { zh: `$${startVal} 折扣後變 $${targetVal}，減幾多%？`, en: `$${startVal} on sale becomes $${targetVal}. Off %?` };
    } else if (specialRoll < 0.60 && g >= 5) {
      // Simple linear equation gate: x + a = targetVal or 2x = targetVal
      const x = randInt(3, 10);
      const a = randInt(2, 9);
      startVal = x;
      targetVal = x * 2 + a;
      gatesData = [{ op: 'eq', val: x, label: `2x+${a}`, isCorrect: true }];
      const used = new Set([gatesData[0].label]);
      for (const [k, b] of shuffle([[2, a + 2], [2, Math.max(1, a - 1)], [3, a], [2, a + 4], [1, a + x]])) {
        if (gatesData.length >= 3) break;
        if (k * x + b === targetVal) continue;
        const lbl = k === 1 ? `x+${b}` : `${k}x+${b}`;
        if (used.has(lbl)) continue;
        used.add(lbl);
        gatesData.push({ op: 'eq', val: k * x + b, label: lbl, isCorrect: false });
      }
      c.gateModeDesc = { zh: `當 x=${x}，哪個算式 = ${targetVal}？`, en: `If x=${x}, which equals ${targetVal}?` };
    } else {
      // Classic arithmetic gate round (+, -, ×)
      startVal = g <= 3 ? randInt(3, 12) : randInt(4, 15);
      const ops = g <= 2 ? ['+', '-'] : ['+', '-', '×'];
      const rightOp = ops[randInt(0, ops.length - 1)];
      const rightVal = rightOp === '×'
        ? randInt(2, g <= 3 ? 4 : 5)
        : rightOp === '-'
          ? randInt(1, Math.min(8, Math.max(1, startVal - 1)))
          : randInt(2, g <= 3 ? 9 : 14);
      targetVal = applyOp(startVal, rightOp, rightVal);

      gatesData = [{ op: rightOp, val: rightVal, label: `${rightOp}${rightVal}`, isCorrect: true }];
      const usedLabels = new Set([`${rightOp}${rightVal}`]);
      let safety = 0;
      while (gatesData.length < 3 && safety < 40) {
        safety++;
        const op = ops[randInt(0, ops.length - 1)];
        const val = op === '×'
          ? randInt(2, 5)
          : op === '-'
            ? randInt(1, Math.max(2, startVal - 1))
            : randInt(1, 14);
        const lbl = `${op}${val}`;
        if (usedLabels.has(lbl)) continue;
        if (applyOp(startVal, op, val) === targetVal) continue;
        usedLabels.add(lbl);
        gatesData.push({ op, val, label: lbl, isCorrect: false });
      }
      while (gatesData.length < 3) {
        const val = rightVal + gatesData.length + 1;
        gatesData.push({ op: '+', val, label: `+${val}`, isCorrect: false });
      }
      c.gateModeDesc = { zh: `${startVal} 經過哪道門變成 ${targetVal}？`, en: `Which gate turns ${startVal} into ${targetVal}?` };
    }

    for (let i = gatesData.length - 1; i > 0; i--) {
      const j = randInt(0, i);
      [gatesData[i], gatesData[j]] = [gatesData[j], gatesData[i]];
    }
    const lanes = [-3.4, 0.0, 3.4];
    const gateColors = [
      [1.0, 0.48, 0.56],
      [0.36, 0.86, 1.0],
      [1.0, 0.84, 0.30]
    ];
    c.gateStartVal = startVal;
    c.gateTargetVal = targetVal;
    c.gates = gatesData.map((gd, i) => ({
      lane: i,
      x: lanes[i],
      z: -21.8,
      op: gd.op,
      val: gd.val,
      label: gd.label,
      isCorrect: gd.isCorrect,
      color: gateColors[i]
    }));
    c.gateCooldown = 0;
    if (typeof updateQuest === 'function') updateQuest();
  }

  function awardCarnivalStamp(key) {
    const c = state.carnival;
    if (!c || c.stamps[key]) return;
    c.stamps[key] = true;
    c.stampCount = (c.stamps.tile ? 1 : 0) + (c.stamps.blocks ? 1 : 0) + (c.stamps.market ? 1 : 0);
    c.cheerTimer = 1.6;
    saveData.coins += 25;
    saveData.daily.puzzles++;
    persistSave();
    addCameraKick(0.32);

    const names = {
      tile:   L('跳跳磚印章', 'Tile Hop Stamp'),
      blocks: L('積木疊疊樂印章', 'Block Builder Stamp'),
      market: L('夜市小攤印章', 'Market Cart Stamp')
    };
    spawnWorldPop(state.player.x, state.player.y + 2.1, state.player.z, `💮 ${names[key]} +25 🪙`, '#fef08a');
    spawnParticles(state.player.x, state.player.y + 1.2, state.player.z, [1, 0.88, 0.25], 26, 6.2);
    if (typeof sfx.firework === 'function') sfx.firework();
    else sfx.unlock();

    if (c.stampCount >= 2 && !c.finaleUnlocked) {
      c.finaleUnlocked = true;
      state.stageUnlocked = true;
      spawnParticles(0, 1.5, -6.5, [0.45, 0.92, 1.0], 30, 6.5);
      showFairyHint(L('🌈 集齊 2 枚印章！北邊彩虹跑道已開放，穿過光環挑戰燈籠小丑王吧！', '🌈 2 stamps collected! North Rainbow Track unlocked—run the rings to face the Lantern Jester!'), 5.5);
    } else if (c.stampCount === 3) {
      awardBadge('toybox_master');
    } else {
      showFairyHint(L(`太厲害了！已集齊 ${c.stampCount}/2 枚印章，再拿 1 枚就解鎖北邊跑道！`, `Awesome! ${c.stampCount}/2 stamps—grab 1 more to unlock the Rainbow Track!`), 4.5);
    }
    if (typeof updateHUD === 'function') updateHUD();
    if (typeof updateQuest === 'function') updateQuest();
  }

  let _bonusEventSeq = 1;
  function spawnRandomBonusEvent() {
    if (!state.bonusEvents) state.bonusEvents = [];
    if (state.bonusEvents.length >= 2) return null;

    const baseX = (state.player && Number.isFinite(state.player.safeX)) ? state.player.safeX : state.player.x;
    const baseZ = (state.player && Number.isFinite(state.player.safeZ)) ? state.player.safeZ : state.player.z;

    let spot = null;
    for (let attempt = 0; attempt < 16; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 4.5 + Math.random() * 6.0;
      const x = baseX + Math.cos(angle) * dist;
      const z = baseZ + Math.sin(angle) * dist;
      const gh = getGroundHeight(x, z);
      if (gh <= -50) continue;
      if (state.boss && state.boss.active && Math.hypot(x - state.boss.x, z - state.boss.z) < 3.5) continue;
      if (state.locks && state.locks.some(l => Math.hypot(x - l.x, z - l.z) < 2.8)) continue;
      if (state.npcs && state.npcs.some(n => Math.hypot(x - n.x, z - n.z) < 2.6)) continue;
      if (state.bonusEvents.some(e => Math.hypot(x - e.x, z - e.z) < 3.5)) continue;
      if (state.worldId === 'carnival' && state.carnival) {
        const c = state.carnival;
        if (c.tileGrid && c.tileGrid.some(t => Math.hypot(x - t.x, z - t.z) < 2.2)) continue;
        if (c.blockSlots && c.blockSlots.some(s => Math.hypot(x - s.x, z - s.z) < 2.2)) continue;
        if (c.marketItems && c.marketItems.some(m => Math.hypot(x - m.x, z - m.z) < 2.4)) continue;
        if (c.checkoutPos && Math.hypot(x - c.checkoutPos.x, z - c.checkoutPos.z) < 2.4) continue;
        if (c.clearPos && Math.hypot(x - c.clearPos.x, z - c.clearPos.z) < 2.2) continue;
        if (c.rings && c.rings.some(r => Math.hypot(x - r.x, z - r.z) < 2.5)) continue;
        if (c.gates && c.gates.some(g => Math.hypot(x - g.x, z - g.z) < 2.5)) continue;
      }
      spot = { x, z, gh };
      break;
    }
    if (!spot) return null;

    const { x, z, gh } = spot;
    const id = 'bev_' + (_bonusEventSeq++);
    const types = ['bubble', 'golden_chest', 'fairy_quiz', 'dice_shrine', 'hop_ring'];
    const type = types[Math.floor(Math.random() * types.length)];
    let ev = null;

    if (type === 'bubble') {
      ev = { id, type: 'bubble', x, y: gh + 1.3, z, ttl: 26 };
    } else if (type === 'golden_chest') {
      ev = { id, type: 'golden_chest', x, y: gh, z, ttl: 38 };
    } else if (type === 'fairy_quiz') {
      ev = { id, type: 'fairy_quiz', x, y: gh, z, ttl: 30 };
    } else if (type === 'dice_shrine') {
      ev = { id, type: 'dice_shrine', x, y: gh, z, ttl: 35 };
    } else if (type === 'hop_ring') {
      const r = 2.0;
      const rot = Math.random() * Math.PI * 2;
      const coords = [];
      let allSafe = true;
      for (let i = 0; i < 4; i++) {
        const a = rot + (i / 4) * Math.PI * 2;
        const sx = x + Math.cos(a) * r;
        const sz = z + Math.sin(a) * r;
        const sgh = getGroundHeight(sx, sz);
        if (sgh <= -50) { allSafe = false; break; }
        coords.push({ x: sx, z: sz });
      }
      if (!allSafe) {
        ev = { id, type: 'bubble', x, y: gh + 1.3, z, ttl: 26 };
      } else {
        const g = (typeof mathGen !== 'undefined' && mathGen && mathGen.grade) ? mathGen.grade : 3;
        const pool = g <= 3
          ? [
              [{ val: 2, label: '2' }, { val: 4, label: '4' }, { val: 6, label: '6' }, { val: 8, label: '8' }],
              [{ val: 3, label: '3' }, { val: 6, label: '6' }, { val: 9, label: '9' }, { val: 12, label: '12' }]
            ]
          : [
              [{ val: 0.25, label: '1/4' }, { val: 0.5, label: '1/2' }, { val: 0.75, label: '3/4' }, { val: 1, label: '1' }],
              [{ val: 5, label: '5' }, { val: 10, label: '10' }, { val: 15, label: '15' }, { val: 20, label: '20' }]
            ];
        const seq = pool[Math.floor(Math.random() * pool.length)];
        const order = [0, 1, 2, 3];
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [order[i], order[j]] = [order[j], order[i]];
        }
        const stones = coords.map((pt, slotIdx) => {
          const idx = order[slotIdx];
          return {
            idx,
            x: pt.x,
            z: pt.z,
            val: seq[idx].val,
            label: seq[idx].label,
            stepped: false
          };
        });
        ev = { id, type: 'hop_ring', x, y: gh, z, ttl: 36, nextIdx: 0, stones, _wrongCd: 0 };
      }
    }

    if (ev) state.bonusEvents.push(ev);
    return ev;
  }


