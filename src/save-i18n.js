  // =========================================================================
  // 1. PERSISTENT SAVE DATA, 4 WORLDS & BILINGUAL I18N
  // =========================================================================
  const SAVE_KEY = 'math_island_3d_v6_save';
  const defaultSave = () => ({
    lang: 'zh', grade: 3, coins: 30, gems: 0, worldId: 'sky',
    nickname: '',
    equippedHat: 'blue', equippedWand: 'ice',
    ownedHats: ['blue'], ownedWands: ['ice'],
    badges: [], bestiary: {}, wrongBank: [], stats: {},
    daily: { date: new Date().toDateString(), fastCasts: 0, puzzles: 0, minigames: 0 }
  });
  let saveData = defaultSave();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      saveData = Object.assign(defaultSave(), JSON.parse(raw));
      if (typeof saveData.nickname !== 'string') saveData.nickname = '';
      if (!saveData.daily || saveData.daily.date !== new Date().toDateString()) {
        saveData.daily = { date: new Date().toDateString(), fastCasts: 0, puzzles: 0, minigames: 0 };
      }
    }
  } catch (e) {}
  function persistSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData)); } catch (e) {} }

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
    { id:'citadel',   icon:'🌌', zh:'第 10 關：星穹質數殿',  en:'Stage 10: Prime Citadel',    subZh:'星象軌道環＋穹頂終極殿', subEn:'Orbital Ring + Grand Dome' }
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
    { id:'blue', zh:'見習藍星帽', en:'Apprentice Blue Hat', price:0, color:[0.18,0.50,0.88] },
    { id:'fire', zh:'烈焰魔法帽', en:'Flame Wizard Hat', price:40, color:[0.88,0.22,0.18] },
    { id:'forest', zh:'森林精靈帽', en:'Forest Elf Hat', price:60, color:[0.16,0.72,0.36] },
    { id:'coral', zh:'深海珊瑚帽', en:'Coral Reef Hat', price:80, color:[0.95,0.42,0.56] },
    { id:'royal', zh:'黃金法老帽', en:'Golden Pharaoh Crown', price:100, color:[0.95,0.76,0.15] }
  ];
  const SHOP_WANDS = [
    { id:'ice', zh:'冰晶魔杖', en:'Ice Crystal Wand', price:0, color:[0.40,0.90,1.0] },
    { id:'sun', zh:'太陽火球杖', en:'Solar Flare Wand', price:45, color:[1.0,0.55,0.15] },
    { id:'pearl', zh:'深海珍珠杖', en:'Ocean Pearl Wand', price:65, color:[0.35,1.0,0.82] },
    { id:'thunder', zh:'閃電星光杖', en:'Thunderbolt Wand', price:85, color:[1.0,0.92,0.25] },
    { id:'rainbow', zh:'紫晶幻彩杖', en:'Prism Star Wand', price:110, color:[0.82,0.42,1.0] }
  ];

