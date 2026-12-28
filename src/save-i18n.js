  // =========================================================================
  // 1. PERSISTENT SAVE DATA, 4 WORLDS & BILINGUAL I18N
  // =========================================================================
  const SAVE_KEY = 'math_island_3d_v6_save';
  const defaultSave = () => ({
    lang: 'zh', grade: 3, coins: 30, gems: 0, worldId: 'sky',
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
      if (!saveData.daily || saveData.daily.date !== new Date().toDateString()) {
        saveData.daily = { date: new Date().toDateString(), fastCasts: 0, puzzles: 0, minigames: 0 };
      }
    }
  } catch (e) {}
  function persistSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData)); } catch (e) {} }

  const isEN = () => saveData.lang === 'en';
  const L = (zh, en) => isEN() ? en : zh;

  const WORLDS = [
    { id:'sky',     icon:'☁️', zh:'第 1 關：晨曦浮空島',   en:'Stage 1: Sky Meadow',      subZh:'符文石台拼合斷橋',       subEn:'Stepping-Pad Bridge' },
    { id:'pyramid', icon:'🏜️', zh:'第 2 關：黃金金字塔',   en:'Stage 2: Golden Pyramid',  subZh:'三層攀爬＋魔法彈跳風陣', subEn:'3-Tier Climb + Jump Pads' },
    { id:'lava',    icon:'🌋', zh:'第 3 關：熔岩齒輪要塞', en:'Stage 3: Lava Fortress',   subZh:'火山環島＋旋轉石齒輪',   subEn:'Volcano Ring + Spinning Gears' },
    { id:'ocean',   icon:'🌊', zh:'第 4 關：星辰海底神殿', en:'Stage 4: Sunken Temple',   subZh:'十字神殿＋水母渡輪',     subEn:'Cross Plaza + Jellyfish Ferry' },
    { id:'balance', icon:'⚖️', zh:'第 5 關：星光天平天空城', en:'Stage 5: Balance Citadel', subZh:'3D 天平配重＋星光彩虹橋', subEn:'3D Balance Scale + Star Bridge' }
  ];

  const BADGE_CATALOG = [
    { id:'sky_hero', icon:'☁️', zh:'雲端守護者', en:'Sky Guardian', dZh:'淨化第 1 關暗影大法師', dEn:'Purified Stage 1 Shadow Archmage' },
    { id:'pyramid_hero', icon:'🏜️', zh:'金字塔探險家', en:'Pyramid Explorer', dZh:'登頂第 2 關並擊敗獅身人面王', dEn:'Conquered Stage 2 Golden Pyramid' },
    { id:'lava_hero', icon:'🌋', zh:'熔岩征服者', en:'Volcano Champion', dZh:'穿越旋轉齒輪並擊敗炎魔齒輪王', dEn:'Cleared Stage 3 Lava Gear Fortress' },
    { id:'ocean_hero', icon:'🌊', zh:'星海海神徽章', en:'Tidal Master', dZh:'解封第 4 關星辰海底神殿', dEn:'Restored Stage 4 Sunken Temple' },
    { id:'balance_hero', icon:'⚖️', zh:'星平衡守護者', en:'Equilibrium Keeper', dZh:'平衡天平並擊敗平衡星神', dEn:'Balanced the Scale & defeated Equilibrium Astral' },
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

