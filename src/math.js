  // =========================================================================
  // 4. BILINGUAL P2–P6 MATH GENERATOR + SVG DIAGRAMS
  // =========================================================================
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[randInt(0, arr.length - 1)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { const t = b; b = a % b; a = t; } return a || 1; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  const fmtFrac = (n, d) => { const g = gcd(n, d); const nn = n / g, dd = d / g; return dd === 1 ? String(nn) : `${nn}/${dd}`; };
  const isPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const isNumericAnswer = (ans) => /^-?\d+(\.\d+)?$/.test(String(ans).trim());

  const GRADE_TOPICS = {
    2: [
      { id:'all',      zh:'全部小二課題',   en:'All P2 Topics' },
      { id:'addsub',   zh:'兩位數加減',     en:'2-Digit Add/Sub' },
      { id:'mul2',     zh:'基礎乘法',       en:'Multiplication' },
      { id:'ops',      zh:'運算符號混合',   en:'Mixed Operators' },
      { id:'time2',    zh:'時鐘與經過時間', en:'Time & Clocks' },
      { id:'money2',   zh:'港元與找贖',     en:'HKD Money & Change' },
      { id:'compare2', zh:'比大小與位值',   en:'Compare & Place Value' },
      { id:'pattern2', zh:'數列與圖形規律', en:'Number Patterns' },
      { id:'length2',  zh:'厘米與米',       en:'cm & m' },
      { id:'weight2',  zh:'克與公斤',       en:'g & kg' },
      { id:'shape2',   zh:'圖形邊與角',     en:'Sides & Corners' }
    ],
    3: [
      { id:'all',       zh:'全部小三課題',   en:'All P3 Topics' },
      { id:'addsub3',   zh:'三位數加減',     en:'3-Digit Add/Sub' },
      { id:'muldiv3',   zh:'乘除法與餘數',   en:'Mul/Div/Remainder' },
      { id:'frac3',     zh:'同分母分數',     en:'Like Fractions' },
      { id:'perim3',    zh:'長方形周界',     en:'Perimeter' },
      { id:'angle3',    zh:'角的認識',       en:'Angles' },
      { id:'unit3',     zh:'單位換算',       en:'Units & Elapsed Time' },
      { id:'pattern3',  zh:'等差與倍數規律', en:'Patterns' },
      { id:'money3',    zh:'購物計算與找贖', en:'Shopping & Change' },
      { id:'capacity3', zh:'升與毫升',       en:'L & mL' },
      { id:'fraccmp3',  zh:'分數比大小與等值', en:'Fraction Compare' }
    ],
    4: [
      { id:'all',      zh:'全部小四課題',     en:'All P4 Topics' },
      { id:'mixed4',   zh:'四則混合運算',     en:'Mixed Ops' },
      { id:'factor4',  zh:'公因數與公倍數',   en:'HCF & LCM' },
      { id:'area4',    zh:'長方形面積',       en:'Rectangle Area' },
      { id:'dec4',     zh:'小數加減',         en:'Decimals Add/Sub' },
      { id:'chart4',   zh:'棒形圖閱讀',       en:'Bar Charts' },
      { id:'mult4',    zh:'質數與倍數',       en:'Primes & Multiples' },
      { id:'angle4',   zh:'角度計算',         en:'Angle Sums' },
      { id:'time4',    zh:'24小時制與行程',   en:'24h Time' },
      { id:'pattern4', zh:'平方數與規律',     en:'Squares & Patterns' },
      { id:'perim4',   zh:'正方形與複合周界', en:'Square & Perimeter' }
    ],
    5: [
      { id:'all',      zh:'全部小五課題', en:'All P5 Topics' },
      { id:'frac5',    zh:'異分母分數',   en:'Unlike Fractions' },
      { id:'dec5',     zh:'小數乘除',     en:'Decimal Mul/Div' },
      { id:'area5',    zh:'多邊形面積',   en:'Polygon Area' },
      { id:'vol5',     zh:'立體體積',     en:'Volume (Cuboid)' },
      { id:'alg5',     zh:'簡易方程',     en:'Simple Equations' },
      { id:'percent5', zh:'百分數與小數', en:'Percent ↔ Decimal' },
      { id:'ratio5',   zh:'簡易比與縮放', en:'Simple Ratios' },
      { id:'avg5',     zh:'平均數基礎',   en:'Averages' },
      { id:'time5',    zh:'時間加減',     en:'Time Intervals' }
    ],
    6: [
      { id:'all',      zh:'全部小六課題', en:'All P6 Topics' },
      { id:'pct6',     zh:'百分數與折扣', en:'Percentages' },
      { id:'avg6',     zh:'平均數',       en:'Averages' },
      { id:'speed6',   zh:'速率行程',     en:'Speed / Dist / Time' },
      { id:'ratio6',   zh:'比與比例分配', en:'Ratios' },
      { id:'angle6',   zh:'角度計算',     en:'Angle Equations' },
      { id:'alg6',     zh:'兩步方程',     en:'2-Step Equations' },
      { id:'circle6',  zh:'圓周與圓面積', en:'Circle π≈3.14' },
      { id:'pct_chg6', zh:'百分率增減',   en:'Percent Change' },
      { id:'prob6',    zh:'簡易機率',     en:'Simple Probability' },
      { id:'net6',     zh:'柱體表面積',   en:'Surface Area' }
    ]
  };

  function makeNumChoices(ans, count = 4, spread = 8) {
    const clean = Math.round(ans);
    const set = new Set([clean]);
    const cands = [clean + 1, clean - 1, clean + 2, clean - 2, clean + 10, clean - 10, clean + 5, clean - 5, clean * 2];
    for (const c of shuffle(cands)) {
      if (set.size >= count) break;
      if (c > 0 && Number.isFinite(c) && c !== clean) set.add(c);
    }
    let guard = 0;
    while (set.size < count && guard < 80) {
      guard++;
      const cand = Math.max(0, clean + randInt(-spread, spread));
      if (cand !== clean && !set.has(cand)) set.add(cand);
    }
    let extra = clean + 1;
    while (set.size < count) { if (!set.has(extra)) set.add(extra); extra++; }
    return shuffle([...set]);
  }

  function makeStrChoices(ansStr, dists, count = 4) {
    const a = String(ansStr);
    const set = new Set([a]);
    for (const d of shuffle(dists || [])) {
      if (set.size >= count) break;
      const s = String(d);
      if (s && s !== 'NaN' && s !== 'undefined' && s !== 'null' && s !== a) set.add(s);
    }
    let fallback = 1;
    while (set.size < count) {
      const f = `${fallback}`;
      if (!set.has(f)) set.add(f);
      fallback++;
    }
    return shuffle([...set]);
  }

  // ---- Compact Inline SVG Diagram Helpers ----
  function svgRect(w, h) {
    return `<svg width="142" height="76" viewBox="0 0 142 76"><rect x="16" y="12" width="76" height="44" fill="#38bdf8" fill-opacity="0.3" stroke="#fde047" stroke-width="2.5" rx="4"/><text x="54" y="69" fill="#fef08a" font-size="12" font-weight="bold" text-anchor="middle">${w}</text><text x="98" y="38" fill="#7dd3fc" font-size="12" font-weight="bold">${h}</text></svg>`;
  }

  function svgTriangle(b, h) {
    return `<svg width="148" height="76" viewBox="0 0 148 76"><polygon points="16,58 96,58 60,12" fill="#a855f7" fill-opacity="0.32" stroke="#fde047" stroke-width="2.5"/><line x1="60" y1="12" x2="60" y2="58" stroke="#7dd3fc" stroke-width="2" stroke-dasharray="3,3"/><text x="56" y="71" fill="#fef08a" font-size="11" font-weight="bold" text-anchor="middle">${L(`底 ${b}cm`, `Base ${b}cm`)}</text><text x="68" y="38" fill="#7dd3fc" font-size="11" font-weight="bold">${L(`高 ${h}cm`, `H ${h}cm`)}</text></svg>`;
  }

  function svgAngleTriangle(a, b) {
    return `<svg width="156" height="86" viewBox="0 0 156 86"><polygon points="22,68 134,68 82,14" fill="#38bdf8" fill-opacity="0.22" stroke="#fde047" stroke-width="2.5" stroke-linejoin="round"/><path d="M 42 68 A 20 20 0 0 0 36 53" fill="#f472b6" fill-opacity="0.38" stroke="#f9a8d4" stroke-width="1.5"/><path d="M 116 68 A 18 18 0 0 1 121 55" fill="#34d399" fill-opacity="0.38" stroke="#6ee7b7" stroke-width="1.5"/><path d="M 70 26 A 16 16 0 0 0 94 26" fill="#c084fc" fill-opacity="0.42" stroke="#d8b4fe" stroke-width="1.5"/><text x="48" y="61" fill="#fbcfe8" font-size="11" font-weight="bold">${a}°</text><text x="108" y="61" fill="#a7f3d0" font-size="11" font-weight="bold" text-anchor="end">${b}°</text><text x="82" y="38" fill="#fef08a" font-size="12" font-weight="bold" text-anchor="middle">?°</text><text x="78" y="81" fill="#cbd5e1" font-size="9.5" text-anchor="middle">${L('三角形內角和 = 180°', 'Angle sum = 180°')}</text></svg>`;
  }

  function svgParallelogram(b, h) {
    return `<svg width="152" height="76" viewBox="0 0 152 76"><polygon points="28,56 106,56 122,16 44,16" fill="#34d399" fill-opacity="0.28" stroke="#fde047" stroke-width="2.5"/><line x1="44" y1="16" x2="44" y2="56" stroke="#7dd3fc" stroke-width="2" stroke-dasharray="3,3"/><text x="67" y="70" fill="#fef08a" font-size="11" font-weight="bold" text-anchor="middle">${L(`底 ${b}cm`, `Base ${b}cm`)}</text><text x="50" y="39" fill="#7dd3fc" font-size="11" font-weight="bold">${L(`高 ${h}cm`, `H ${h}cm`)}</text></svg>`;
  }

  function svgTrapezium(top, bot, h) {
    return `<svg width="156" height="80" viewBox="0 0 156 80"><polygon points="34,18 92,18 112,58 18,58" fill="#f472b6" fill-opacity="0.28" stroke="#fde047" stroke-width="2.5"/><line x1="34" y1="18" x2="34" y2="58" stroke="#7dd3fc" stroke-width="2" stroke-dasharray="3,3"/><text x="63" y="13" fill="#fef08a" font-size="10.5" font-weight="bold" text-anchor="middle">${top}cm</text><text x="65" y="72" fill="#fef08a" font-size="10.5" font-weight="bold" text-anchor="middle">${bot}cm</text><text x="41" y="42" fill="#7dd3fc" font-size="10.5" font-weight="bold">${h}cm</text></svg>`;
  }

  function svgFractionBar(num, den) {
    const safeDen = Math.max(1, den);
    const totalW = 148, x0 = 6, y0 = 14, h = 28, cell = totalW / safeDen;
    let cells = '';
    for (let i = 0; i < safeDen; i++) {
      const filled = i < num;
      cells += `<rect x="${(x0 + i * cell).toFixed(1)}" y="${y0}" width="${cell.toFixed(1)}" height="${h}" fill="${filled ? '#38bdf8' : '#1e293b'}" fill-opacity="${filled ? '0.88' : '0.45'}" stroke="#fde047" stroke-width="1.6"/>`;
    }
    return `<svg width="160" height="58" viewBox="0 0 160 58">${cells}<text x="80" y="54" fill="#fef08a" font-size="11" font-weight="bold" text-anchor="middle">${num} / ${safeDen}</text></svg>`;
  }

  function svgFractionPie(num, den) {
    const safeDen = Math.max(2, den), cx = 46, cy = 40, r = 30;
    let slices = '';
    for (let i = 0; i < safeDen; i++) {
      const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / safeDen;
      const a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / safeDen;
      const x1 = (cx + r * Math.cos(a0)).toFixed(2), y1 = (cy + r * Math.sin(a0)).toFixed(2);
      const x2 = (cx + r * Math.cos(a1)).toFixed(2), y2 = (cy + r * Math.sin(a1)).toFixed(2);
      const large = (a1 - a0) > Math.PI ? 1 : 0;
      const filled = i < num;
      slices += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z" fill="${filled ? '#f472b6' : '#1e293b'}" fill-opacity="${filled ? '0.82' : '0.45'}" stroke="#fde047" stroke-width="1.5"/>`;
    }
    return `<svg width="128" height="80" viewBox="0 0 128 80">${slices}<text x="98" y="45" fill="#fef08a" font-size="14" font-weight="bold" text-anchor="middle">${num}/${safeDen}</text></svg>`;
  }

  function svgClock(h, m) {
    const cx = 46, cy = 46, r = 36;
    let ticks = '';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 - Math.PI / 2;
      const x1 = (cx + (r - 5) * Math.cos(a)).toFixed(1), y1 = (cy + (r - 5) * Math.sin(a)).toFixed(1);
      const x2 = (cx + (r - 1) * Math.cos(a)).toFixed(1), y2 = (cy + (r - 1) * Math.sin(a)).toFixed(1);
      ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fde047" stroke-width="${i % 3 === 0 ? 2.4 : 1.2}"/>`;
    }
    const nums = `<text x="46" y="21" fill="#fef08a" font-size="9" font-weight="bold" text-anchor="middle">12</text><text x="74" y="49" fill="#fef08a" font-size="9" font-weight="bold" text-anchor="middle">3</text><text x="46" y="77" fill="#fef08a" font-size="9" font-weight="bold" text-anchor="middle">6</text><text x="18" y="49" fill="#fef08a" font-size="9" font-weight="bold" text-anchor="middle">9</text>`;
    const mAng = ((m % 60) * Math.PI) / 30 - Math.PI / 2;
    const hAng = (((h % 12) + (m % 60) / 60) * Math.PI) / 6 - Math.PI / 2;
    const hx = (cx + 18 * Math.cos(hAng)).toFixed(1), hy = (cy + 18 * Math.sin(hAng)).toFixed(1);
    const mx = (cx + 26 * Math.cos(mAng)).toFixed(1), my = (cy + 26 * Math.sin(mAng)).toFixed(1);
    return `<svg width="92" height="92" viewBox="0 0 92 92"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#0f172a" stroke="#fde047" stroke-width="2.5"/>${ticks}${nums}<line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="#fb7185" stroke-width="3.2" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${mx}" y2="${my}" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="3" fill="#fef08a"/></svg>`;
  }

  function svgAngle(deg) {
    const cx = 34, cy = 62, r = 46;
    const rad = (deg * Math.PI) / 180;
    const ex = (cx + r * Math.cos(-rad)).toFixed(1), ey = (cy + r * Math.sin(-rad)).toFixed(1);
    const ar = 18;
    const ax = (cx + ar * Math.cos(-rad)).toFixed(1), ay = (cy + ar * Math.sin(-rad)).toFixed(1);
    const rightMark = deg === 90
      ? `<polyline points="${cx + 12},${cy} ${cx + 12},${cy - 12} ${cx},${cy - 12}" fill="none" stroke="#34d399" stroke-width="2"/>`
      : `<path d="M ${cx + ar} ${cy} A ${ar} ${ar} 0 ${deg > 180 ? 1 : 0} 0 ${ax} ${ay}" fill="#a855f7" fill-opacity="0.35" stroke="#c084fc" stroke-width="1.8"/>`;
    const label = deg === 90 ? '90°' : `${deg}°`;
    const lx = (cx + 28 * Math.cos(-rad / 2)).toFixed(1), ly = (cy + 28 * Math.sin(-rad / 2) + 3).toFixed(1);
    return `<svg width="118" height="78" viewBox="0 0 118 78"><line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="#fde047" stroke-width="2.8" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${ex}" y2="${ey}" stroke="#7dd3fc" stroke-width="2.8" stroke-linecap="round"/>${rightMark}<circle cx="${cx}" cy="${cy}" r="2.8" fill="#fef08a"/><text x="${lx}" y="${ly}" fill="#fef08a" font-size="10.5" font-weight="bold" text-anchor="middle">${label}</text></svg>`;
  }

  function svgCuboid(l, w, h) {
    return `<svg width="150" height="86" viewBox="0 0 150 86"><polygon points="22,30 82,30 82,66 22,66" fill="#38bdf8" fill-opacity="0.35" stroke="#fde047" stroke-width="2"/><polygon points="22,30 48,14 108,14 82,30" fill="#7dd3fc" fill-opacity="0.4" stroke="#fde047" stroke-width="2"/><polygon points="82,30 108,14 108,50 82,66" fill="#0284c7" fill-opacity="0.45" stroke="#fde047" stroke-width="2"/><text x="52" y="80" fill="#fef08a" font-size="10.5" font-weight="bold" text-anchor="middle">${l}cm</text><text x="103" y="64" fill="#7dd3fc" font-size="10.5" font-weight="bold">${w}cm</text><text x="115" y="36" fill="#86efac" font-size="10.5" font-weight="bold">${h}cm</text></svg>`;
  }

  function svgBarChart(labels, values) {
    const n = Math.min(labels.length, values.length, 5);
    const maxV = Math.max(1, ...values.slice(0, n));
    const chartH = 52, baseY = 66, startX = 24, slot = 30, barW = 20;
    const cols = ['#38bdf8', '#f472b6', '#facc15', '#4ade80', '#a78bfa'];
    let bars = '';
    for (let i = 0; i < n; i++) {
      const bh = Math.max(4, Math.round((values[i] / maxV) * chartH));
      const x = startX + i * slot, y = baseY - bh;
      bars += `<rect x="${x}" y="${y}" width="${barW}" height="${bh}" fill="${cols[i % cols.length]}" fill-opacity="0.88" rx="2"/><text x="${x + barW / 2}" y="${y - 3}" fill="#f8fafc" font-size="9.5" font-weight="bold" text-anchor="middle">${values[i]}</text><text x="${x + barW / 2}" y="${baseY + 12}" fill="#fde047" font-size="9.5" font-weight="bold" text-anchor="middle">${labels[i]}</text>`;
    }
    const w = startX + n * slot + 10;
    return `<svg width="${w}" height="84" viewBox="0 0 ${w} 84"><line x1="16" y1="${baseY}" x2="${w - 6}" y2="${baseY}" stroke="#94a3b8" stroke-width="1.5"/>${bars}</svg>`;
  }

  function svgPolygon(sides) {
    const cx = 54, cy = 40, r = 28;
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / sides;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return `<svg width="108" height="80" viewBox="0 0 108 80"><polygon points="${pts.join(' ')}" fill="#a855f7" fill-opacity="0.32" stroke="#fde047" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
  }

  function svgCircle(label, isDiameter = false) {
    const cx = 56, cy = 42, r = 30;
    const line = isDiameter
      ? `<line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="#7dd3fc" stroke-width="2.2"/><text x="${cx}" y="${cy - 6}" fill="#fef08a" font-size="11" font-weight="bold" text-anchor="middle">d = ${label}</text>`
      : `<line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="#7dd3fc" stroke-width="2.2"/><text x="${cx + r / 2}" y="${cy - 6}" fill="#fef08a" font-size="11" font-weight="bold" text-anchor="middle">r = ${label}</text>`;
    return `<svg width="128" height="84" viewBox="0 0 128 84"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#38bdf8" fill-opacity="0.22" stroke="#fde047" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="2.6" fill="#fef08a"/>${line}</svg>`;
  }

  /**
   * Returns combat countdown duration in seconds.
   * Convention: 0 means NO countdown (Zen Mode active).
   */
  function getTimerDuration(grade) {
    if (typeof saveData !== 'undefined' && saveData && saveData.zenMode) return 0;
    const g = Math.max(2, Math.min(6, Math.round(Number(grade) || 3)));
    let sec = Math.max(16, 30 - (g - 2) * 2);
    if (typeof saveData !== 'undefined' && saveData && saveData.equippedPet === 'turtle') {
      sec += 4;
    }
    return sec;
  }

  /**
   * Gently mixes in a weak topic (attempts >= 2 and accuracy < 0.65) for review.
   * Returns a topic id string or null if normal deck selection should be used.
   */
  function pickAdaptiveTopic(grade, stats) {
    const list = (GRADE_TOPICS[grade] || GRADE_TOPICS[3]).filter(t => t.id !== 'all').map(t => t.id);
    if (!stats || typeof stats !== 'object') return null;
    const weak = [];
    for (const id of list) {
      const s = stats[id];
      if (!s || typeof s !== 'object') continue;
      const right = Number(s.right != null ? s.right : s.correct) || 0;
      const wrong = Number(s.wrong != null ? s.wrong : s.incorrect) || 0;
      const total = Number(s.total != null ? s.total : (right + wrong)) || 0;
      if (total >= 2 && (right / total) < 0.65) {
        weak.push({ id, acc: right / total });
      }
    }
    if (weak.length === 0) return null;
    weak.sort((a, b) => a.acc - b.acc);
    return weak[Math.random() < 0.65 ? 0 : randInt(0, weak.length - 1)].id;
  }

  class MathGenerator {
    constructor() {
      this.grade = saveData.grade || 3;
      this.topic = 'all';
      this.streak = 0;
      this.recentKeys = [];
      this.stageTopicHistory = [];
      this.currentStageTopics = new Set();
      this.currentWorldId = null;
      this.topicDeck = [];
      this.deckGrade = this.grade;
      this.questionCount = 0;
    }

    /** Returns countdown seconds, or 0 when Zen Mode disables the timer. */
    getBulletTimeSeconds() { return getTimerDuration(this.grade); }

    onStageChanged(worldId) {
      if (worldId === this.currentWorldId) return;
      if (this.currentStageTopics && this.currentStageTopics.size > 0) {
        this.stageTopicHistory.push(new Set(this.currentStageTopics));
        if (this.stageTopicHistory.length > 3) {
          this.stageTopicHistory.shift();
        }
      }
      this.currentStageTopics = new Set();
      this.currentWorldId = worldId;
    }

    _nextTopicFromDeck(g) {
      const list = (GRADE_TOPICS[g] || GRADE_TOPICS[3]).filter(t => t.id !== 'all').map(t => t.id);
      if (this.deckGrade !== g || this.topicDeck.length === 0) {
        this.deckGrade = g;
        this.topicDeck = shuffle(list);
      }

      const historySet = new Set();
      for (const stageSet of this.stageTopicHistory) {
        if (stageSet) for (const t of stageSet) historySet.add(t);
      }

      // Priority 1: topics not used in last 3 stages AND not yet used in current stage
      let candidates = this.topicDeck.filter(t => !historySet.has(t) && !this.currentStageTopics.has(t));
      if (candidates.length === 0) {
        candidates = list.filter(t => !historySet.has(t) && !this.currentStageTopics.has(t));
      }

      // Priority 2: topics not yet used in current stage (prefer oldest stage history first)
      if (candidates.length === 0) {
        const freshInStage = list.filter(t => !this.currentStageTopics.has(t));
        if (freshInStage.length > 0) {
          // Score each topic by how recently it appeared (-1 = not in history, 0 = oldest, ..., 2 = most recent)
          let minRecency = Infinity;
          const scored = freshInStage.map(t => {
            let lastIdx = -1;
            for (let i = this.stageTopicHistory.length - 1; i >= 0; i--) {
              if (this.stageTopicHistory[i] && this.stageTopicHistory[i].has(t)) {
                lastIdx = i;
                break;
              }
            }
            if (lastIdx < minRecency) minRecency = lastIdx;
            return { t, lastIdx };
          });
          candidates = scored.filter(x => x.lastIdx === minRecency).map(x => x.t);
        }
      }

      let chosen;
      if (candidates.length > 0) {
        chosen = pick(candidates);
        const idx = this.topicDeck.indexOf(chosen);
        if (idx >= 0) this.topicDeck.splice(idx, 1);
      } else {
        if (this.topicDeck.length === 0) this.topicDeck = shuffle(list);
        chosen = this.topicDeck.pop();
      }

      this.currentStageTopics.add(chosen);
      return chosen;
    }

    _pushRecent(key) {
      this.recentKeys.push(key);
      if (this.recentKeys.length > 90) this.recentKeys.shift();
    }

    _buildPuzzle(g, optionCount) {
      const kind = randInt(0, 3);
      let text = '', ans = 0, hint = '';
      if (kind === 0) {
        const a = randInt(6, 16 + g * 8), b = randInt(4, 10 + g * 5);
        ans = b; text = `${a} + ? = ${a + b}`;
        hint = L(`試下用 ${a + b} 減去 ${a}！`, `Try ${a + b} minus ${a}!`);
      } else if (kind === 1) {
        const b = randInt(4, 12 + g * 5), c = randInt(5, 14 + g * 6);
        ans = b + c; text = `? - ${b} = ${c}`;
        hint = L(`試下用 ${c} 加上 ${b}！`, `Try ${c} plus ${b}!`);
      } else if (kind === 2) {
        const start = randInt(1, 5 + g * 3), step = randInt(2, 2 + g);
        ans = start + step * 3;
        text = `${start}, ${start + step}, ${start + step * 2}, ?`;
        hint = L(`每次增加 ${step}！`, `Each term adds ${step}!`);
      } else {
        const a = randInt(2, Math.min(12, 4 + g * 2)), b = randInt(2, Math.min(12, 3 + g * 2));
        ans = b; text = `${a} × ? = ${a * b}`;
        hint = L(`試下用 ${a * b} ÷ ${a}！`, `Try ${a * b} ÷ ${a}!`);
      }
      return {
        text, ans: String(ans), hint,
        choices: makeNumChoices(ans, optionCount, Math.max(5, g * 2)).map(String),
        diagram: '', topic: 'puzzle', tag: 'puzzle', mode: 'puzzle', sub: `P${g}`,
        inputType: isNumericAnswer(ans) ? 'number' : 'choice'
      };
    }

    _buildQuestion(g, chosen, optionCount) {
      let text = '', ans = '', hint = '', choices = [], diagram = '', sub = chosen;

      if (g === 2) {
        if (chosen === 'addsub') {
          const v = randInt(0, 3);
          if (v === 0) {
            const a = randInt(14, 68), b = randInt(8, 45);
            ans = String(a + b); text = `${a} + ${b} = ?`;
            hint = L(`先加個位 ${a % 10}+${b % 10}！`, `Add ones (${a % 10}+${b % 10}) first!`);
            choices = makeNumChoices(a + b, optionCount, 12).map(String);
          } else if (v === 1) {
            const sm = randInt(12, 48), diff = randInt(9, 44), big = sm + diff;
            ans = String(diff); text = `${big} - ${sm} = ?`;
            hint = L(`由 ${big} 減去 ${sm}！`, `Subtract ${sm} from ${big}!`);
            choices = makeNumChoices(diff, optionCount, 12).map(String);
          } else if (v === 2) {
            const a = randInt(12, 45), b = randInt(10, 35);
            const item = pick([{zh:'貼紙',en:'stickers'},{zh:'貝殼',en:'shells'},{zh:'蘋果',en:'apples'}]);
            ans = String(a + b);
            text = L(`小明有 ${a} 張${item.zh}，又買了 ${b} 張，共有多少？`, `Mia has ${a} ${item.en} and gets ${b} more. Total?`);
            hint = L(`把 ${a} 同 ${b} 加起來！`, `Add ${a} and ${b}!`);
            choices = makeNumChoices(a + b, optionCount, 12).map(String);
          } else {
            const a = randInt(15, 49), b = randInt(8, 32);
            ans = String(b); text = `${a} + ? = ${a + b}`;
            hint = L(`用 ${a + b} 減去 ${a}！`, `Compute ${a + b} - ${a}!`);
            choices = makeNumChoices(b, optionCount, 10).map(String);
          }
        } else if (chosen === 'mul2') {
          const a = randInt(2, 9), b = randInt(2, 9);
          if (Math.random() < 0.5) {
            ans = String(a * b); text = `${a} × ${b} = ?`;
            hint = L(`${a} 個 ${b} 相加！`, `${a} groups of ${b}!`);
          } else {
            const box = pick([{zh:'盒',en:'boxes'},{zh:'袋',en:'bags'},{zh:'籃',en:'baskets'}]);
            ans = String(a * b);
            text = L(`每${box.zh}有 ${b} 粒星，${a} ${box.zh}共有多少粒？`, `${a} ${box.en} with ${b} stars each. How many stars?`);
            hint = L(`計 ${a} × ${b}！`, `Compute ${a} × ${b}!`);
          }
          choices = makeNumChoices(a * b, optionCount, 10).map(String);
        } else if (chosen === 'ops') {
          // Fixed: randomly pick +, -, ×, or ÷ so '×' is NOT always the answer!
          const op = pick(['+', '-', '×', '÷']);
          if (op === '+') {
            const a = randInt(6, 28), b = randInt(5, 24);
            text = `${a} [ ? ] ${b} = ${a + b}`; ans = '+';
            hint = L(`結果比 ${a} 大，試下加號 +！`, `Result is larger than ${a}, try +!`);
          } else if (op === '-') {
            const b = randInt(4, 19), res = randInt(5, 24), a = b + res;
            text = `${a} [ ? ] ${b} = ${res}`; ans = '-';
            hint = L(`結果比 ${a} 細，試下減號 -！`, `Result is smaller than ${a}, try -!`);
          } else if (op === '×') {
            const a = randInt(2, 9), b = randInt(2, 9);
            text = `${a} [ ? ] ${b} = ${a * b}`; ans = '×';
            hint = L(`${a} 同 ${b} 相乘得到 ${a * b}！`, `${a} times ${b} equals ${a * b}!`);
          } else {
            const b = randInt(2, 9), q = randInt(2, 9), a = b * q;
            text = `${a} [ ? ] ${b} = ${q}`; ans = '÷';
            hint = L(`把 ${a} 平均分成 ${b} 份！`, `Divide ${a} by ${b}!`);
          }
          choices = shuffle(['+', '-', '×', '÷']).slice(0, optionCount);
          if (!choices.includes(ans)) choices[0] = ans;
          choices = shuffle(choices);
        } else if (chosen === 'time2') {
          const h = randInt(1, 11), m = pick([0, 15, 30, 45]);
          const fmt = (hh, mm) => `${hh}:${String(mm).padStart(2, '0')}`;
          if (Math.random() < 0.6) {
            ans = fmt(h, m);
            text = L('鐘面顯示現在幾點？', 'What time does the clock show?');
            diagram = svgClock(h, m);
            hint = L(`短針指向 ${h}，長針指向 ${m / 5 === 0 ? 12 : m / 5}！`, `Short hand near ${h}, long hand on ${m === 0 ? 12 : m / 5}!`);
            const dists = [fmt((h % 12) + 1, m), fmt(h, (m + 15) % 60), fmt(h, (m + 30) % 60), fmt(h === 1 ? 12 : h - 1, m)];
            choices = makeStrChoices(ans, dists, optionCount);
          } else {
            const addM = pick([15, 30, 45]);
            const tot = h * 60 + m + addM;
            const nh = ((Math.floor(tot / 60) - 1) % 12) + 1, nm = tot % 60;
            ans = fmt(nh, nm);
            text = L(`再過 ${addM} 分鐘是幾點？`, `What time is it ${addM} min later?`);
            diagram = svgClock(h, m);
            hint = L(`由 ${fmt(h, m)} 加上 ${addM} 分鐘！`, `Add ${addM} minutes to ${fmt(h, m)}!`);
            const dists = [fmt(nh, (nm + 15) % 60), fmt((nh % 12) + 1, nm), fmt(h, (m + addM + 30) % 60), fmt(h, m)];
            choices = makeStrChoices(ans, dists, optionCount);
          }
        } else if (chosen === 'money2') {
          if (Math.random() < 0.5) {
            const p1 = randInt(5, 25), p2 = randInt(4, 18);
            ans = `$${p1 + p2}`;
            text = L(`鉛筆 $${p1}、擦膠 $${p2}，共要付幾元？`, `Pencil $${p1} + eraser $${p2}. Total?`);
            hint = L(`計 ${p1} + ${p2}！`, `Add ${p1} + ${p2}!`);
            choices = makeStrChoices(ans, [`$${p1 + p2 + 2}`, `$${Math.max(1, p1 + p2 - 2)}`, `$${p1 + p2 + 10}`, `$${Math.abs(p1 - p2)}`], optionCount);
          } else {
            const pay = pick([20, 50, 100]), cost = randInt(8, pay - 5);
            ans = `$${pay - cost}`;
            text = L(`用 $${pay} 買了 $${cost} 的玩具，應找回幾元？`, `Pay $${pay} for a $${cost} toy. Change?`);
            hint = L(`計 ${pay} - ${cost}！`, `Compute ${pay} - ${cost}!`);
            choices = makeStrChoices(ans, [`$${pay - cost + 5}`, `$${Math.max(1, pay - cost - 5)}`, `$${pay - cost + 1}`, `$${pay - cost + 10}`], optionCount);
          }
        } else if (chosen === 'compare2') {
          // compare2
          if (Math.random() < 0.55) {
            const a = randInt(10, 99), b = randInt(10, 99);
            text = `${a} [ ? ] ${b}`;
            ans = a > b ? '>' : (a < b ? '<' : '=');
            hint = L(`先比較十位數 ${Math.floor(a / 10)} 同 ${Math.floor(b / 10)}！`, `Compare tens digits first!`);
            choices = shuffle(['<', '>', '=', '≠']).slice(0, optionCount);
            if (!choices.includes(ans)) choices[0] = ans;
            choices = shuffle(choices);
          } else {
            const h = randInt(1, 9), t = randInt(0, 9), o = randInt(0, 9), num = h * 100 + t * 10 + o;
            const pos = pick([
              { zh:'百位', en:'hundreds', val: h * 100 },
              { zh:'十位', en:'tens', val: t * 10 },
              { zh:'個位', en:'ones', val: o }
            ]);
            ans = String(pos.val);
            text = L(`${num} 中「${pos.zh}」代表多少？`, `In ${num}, what is the value of the ${pos.en} digit?`);
            hint = L(`${num} = ${h * 100} + ${t * 10} + ${o}`, `${num} = ${h * 100} + ${t * 10} + ${o}`);
            choices = makeStrChoices(ans, [String(h), String(t * 10), String(h * 100), String(o), String(t), String(h * 10)], optionCount);
          }
        } else if (chosen === 'pattern2') {
          const v = randInt(0, 2);
          if (v === 0) {
            const step = pick([2, 3, 4, 5, 10]), start = randInt(2, 25);
            const seq = [start, start + step, start + step * 2, start + step * 3];
            ans = String(start + step * 4);
            text = L(`找規律填數：${seq.join(', ')}, ?`, `Find the next number: ${seq.join(', ')}, ?`);
            hint = L(`每次加 ${step}！`, `Each number adds ${step}!`);
            choices = makeNumChoices(Number(ans), optionCount, Math.max(5, step * 2)).map(String);
          } else if (v === 1) {
            const step = pick([2, 3, 4, 5]), end = randInt(5, 20);
            const seq = [end + step * 4, end + step * 3, end + step * 2, end + step];
            ans = String(end);
            text = L(`找規律填數：${seq.join(', ')}, ?`, `Find the next number: ${seq.join(', ')}, ?`);
            hint = L(`每次減 ${step}！`, `Each number subtracts ${step}!`);
            choices = makeNumChoices(end, optionCount, Math.max(5, step * 2)).map(String);
          } else {
            const step = pick([2, 3, 5, 10]), start = randInt(4, 24);
            ans = String(start + step * 2);
            text = L(`填出缺少的數：${start}, ${start + step}, ?, ${start + step * 3}`, `Find the missing number: ${start}, ${start + step}, ?, ${start + step * 3}`);
            hint = L(`相鄰兩個數相差 ${step}！`, `Each jump is +${step}!`);
            choices = makeNumChoices(Number(ans), optionCount, Math.max(5, step * 2)).map(String);
          }
        } else if (chosen === 'length2') {
          const v = randInt(0, 2);
          if (v === 0) {
            const m = randInt(1, 5), cm = pick([0, 10, 20, 30, 50, 80]);
            const tot = m * 100 + cm;
            ans = String(tot);
            text = cm === 0
              ? L(`${m} m 等於多少 cm？`, `${m} m = ? cm`)
              : L(`${m} m ${cm} cm 等於多少 cm？`, `${m} m ${cm} cm = ? cm`);
            hint = L('1 m = 100 cm！', '1 m = 100 cm!');
            choices = makeNumChoices(tot, optionCount, 20).map(String);
          } else if (v === 1) {
            const a = randInt(12, 48), b = randInt(8, 35);
            const item = pick([{zh:'絲帶',en:'ribbons'},{zh:'鉛筆',en:'pencils'},{zh:'木棍',en:'sticks'}]);
            ans = String(a + b);
            text = L(`兩條${item.zh}分別長 ${a} cm 和 ${b} cm，共長多少 cm？`, `Two ${item.en} are ${a} cm and ${b} cm. Total length (cm)?`);
            hint = L(`把 ${a} + ${b} 加起來！`, `Add ${a} + ${b}!`);
            choices = makeNumChoices(a + b, optionCount, 12).map(String);
          } else {
            const a = randInt(30, 85), b = randInt(10, a - 8);
            ans = String(a - b);
            text = L(`紅線長 ${a} cm，藍線長 ${b} cm，紅線比藍線長多少 cm？`, `Red string is ${a} cm, blue is ${b} cm. How much longer (cm)?`);
            hint = L(`計 ${a} - ${b}！`, `Compute ${a} - ${b}!`);
            choices = makeNumChoices(a - b, optionCount, 12).map(String);
          }
        } else if (chosen === 'weight2') {
          const v = randInt(0, 2);
          if (v === 0) {
            const kg = randInt(1, 5), gPart = pick([0, 200, 500]);
            const tot = kg * 1000 + gPart;
            ans = String(tot);
            text = gPart === 0
              ? L(`${kg} kg 等於多少 g？`, `${kg} kg = ? g`)
              : L(`${kg} kg ${gPart} g 等於多少 g？`, `${kg} kg ${gPart} g = ? g`);
            hint = L('1 kg = 1000 g！', '1 kg = 1000 g!');
            choices = makeNumChoices(tot, optionCount, 200).map(String);
          } else if (v === 1) {
            const a = randInt(1, 6) * 100, b = randInt(1, 5) * 100;
            ans = String(a + b);
            text = L(`蘋果重 ${a} g，橙重 ${b} g，共重多少 g？`, `An apple is ${a} g and an orange is ${b} g. Total (g)?`);
            hint = L(`計 ${a} + ${b}！`, `Add ${a} + ${b}!`);
            choices = makeNumChoices(a + b, optionCount, 150).map(String);
          } else {
            const g1 = pick([200, 300, 400, 600, 700, 800]);
            ans = String(1000 - g1);
            text = L(`一袋米重 1 kg，吃掉 ${g1} g 後還剩多少 g？`, `A 1 kg bag of rice loses ${g1} g. How many grams left?`);
            hint = L(`1 kg = 1000 g，計 1000 - ${g1}！`, `1 kg = 1000 g, so 1000 - ${g1}!`);
            choices = makeNumChoices(1000 - g1, optionCount, 150).map(String);
          }
        } else if (chosen === 'shape2') {
          const shapes = [
            { zh:'三角形', en:'triangle', s:3 },
            { zh:'正方形', en:'square', s:4 },
            { zh:'長方形', en:'rectangle', s:4 },
            { zh:'五邊形', en:'pentagon', s:5 },
            { zh:'六邊形', en:'hexagon', s:6 }
          ];
          const v = randInt(0, 2);
          if (v === 0) {
            const sh = pick(shapes);
            ans = String(sh.s);
            text = L(`一個${sh.zh}有多少條邊？`, `How many sides does a ${sh.en} have?`);
            diagram = sh.en === 'rectangle' ? svgRect('', '') : svgPolygon(sh.s);
            hint = L('數一數圖形的邊！', 'Count the sides carefully!');
            choices = makeNumChoices(sh.s, optionCount, 3).map(String);
          } else if (v === 1) {
            const sh = pick(shapes);
            ans = String(sh.s);
            text = L(`一個${sh.zh}有多少個角（頂點）？`, `How many corners does a ${sh.en} have?`);
            diagram = sh.en === 'rectangle' ? svgRect('', '') : svgPolygon(sh.s);
            hint = L('圖形的角數等於邊數！', 'Number of corners equals sides!');
            choices = makeNumChoices(sh.s, optionCount, 3).map(String);
          } else {
            const sh = pick([shapes[0], shapes[1], shapes[3]]);
            const n = randInt(2, 5);
            ans = String(sh.s * n);
            text = L(`${n} 個${sh.zh}共有多少條邊？`, `Total sides of ${n} ${sh.en}s?`);
            diagram = svgPolygon(sh.s);
            hint = L(`計 ${n} × ${sh.s}！`, `Compute ${n} × ${sh.s}!`);
            choices = makeNumChoices(sh.s * n, optionCount, 6).map(String);
          }
        }
      } else if (g === 3) {
        if (chosen === 'addsub3') {
          const v = randInt(0, 2);
          if (v === 0) {
            const a = randInt(125, 580), b = randInt(115, 390);
            ans = String(a + b); text = `${a} + ${b} = ?`;
            hint = L('先加百位再加十位個位！', 'Add hundreds, tens, then ones!');
            choices = makeNumChoices(a + b, optionCount, 28).map(String);
          } else if (v === 1) {
            const sm = randInt(128, 465), diff = randInt(115, 385), big = sm + diff;
            ans = String(diff); text = `${big} - ${sm} = ?`;
            hint = L('注意退位減法！', 'Remember to borrow carefully!');
            choices = makeNumChoices(diff, optionCount, 28).map(String);
          } else {
            const a = randInt(180, 420), b = randInt(95, 240);
            ans = String(a - b);
            text = L(`圖書館有 ${a} 本書，借出 ${b} 本，還剩多少本？`, `A library has ${a} books and lends ${b}. How many left?`);
            hint = L(`計 ${a} - ${b}！`, `Compute ${a} - ${b}!`);
            choices = makeNumChoices(a - b, optionCount, 25).map(String);
          }
        } else if (chosen === 'muldiv3') {
          const v = randInt(0, 2);
          if (v === 0) {
            const q = randInt(4, 12), d = randInt(3, 9), r = randInt(1, d - 1), tot = q * d + r;
            ans = String(r);
            text = L(`${tot} ÷ ${d} = ${q} ⋯ 餘數 ?`, `${tot} ÷ ${d} = ${q} R ?`);
            hint = L(`${d}×${q}=${d * q}，用 ${tot} 減去！`, `${d}×${q}=${d * q}; subtract from ${tot}!`);
            choices = makeNumChoices(r, optionCount, 4).map(String);
          } else if (v === 1) {
            const q = randInt(5, 14), d = randInt(3, 9), r = randInt(0, d - 1), tot = q * d + r;
            ans = String(q);
            text = L(`${tot} ÷ ${d} 的商數是多少？`, `What is the quotient of ${tot} ÷ ${d}?`);
            hint = L(`想一想 ${d} × ? 最接近 ${tot}！`, `Find the largest ? with ${d} × ? ≤ ${tot}!`);
            choices = makeNumChoices(q, optionCount, 4).map(String);
          } else {
            const d = randInt(3, 8), q = randInt(4, 11), r = randInt(1, d - 1), tot = q * d + r;
            ans = String(r);
            text = L(`${tot} 粒糖每 ${d} 粒一袋，會剩下幾粒？`, `${tot} candies packed ${d} per bag. How many left over?`);
            hint = L(`計 ${tot} ÷ ${d} 的餘數！`, `Find the remainder of ${tot} ÷ ${d}!`);
            choices = makeNumChoices(r, optionCount, 4).map(String);
          }
        } else if (chosen === 'frac3') {
          const v = randInt(0, 2);
          if (v === 0) {
            const den = randInt(5, 10), n1 = randInt(1, den - 3), n2 = randInt(1, den - n1 - 1);
            ans = `${n1 + n2}/${den}`;
            text = `${n1}/${den} + ${n2}/${den} = ?`;
            diagram = Math.random() < 0.5 ? svgFractionBar(n1 + n2, den) : svgFractionPie(n1 + n2, den);
            hint = L(`分母不變，分子 ${n1}+${n2}！`, `Keep ${den}, add ${n1}+${n2}!`);
            choices = makeStrChoices(ans, [`${n1 + n2}/${den * 2}`, `${n1 + n2 + 1}/${den}`, `${Math.max(1, n1 + n2 - 1)}/${den}`, `${n1}/${den}`], optionCount);
          } else if (v === 1) {
            const den = randInt(5, 10), n1 = randInt(3, den - 1), n2 = randInt(1, n1 - 1);
            ans = `${n1 - n2}/${den}`;
            text = `${n1}/${den} - ${n2}/${den} = ?`;
            diagram = svgFractionBar(n1, den);
            hint = L(`分母不變，分子 ${n1}-${n2}！`, `Keep ${den}, subtract ${n1}-${n2}!`);
            choices = makeStrChoices(ans, [`${n1 - n2 + 1}/${den}`, `${Math.max(1, n1 - n2 - 1)}/${den}`, `${n1 + n2}/${den}`, `${n1}/${den}`], optionCount);
          } else {
            const den = randInt(4, 9), n1 = randInt(1, den - 2), n2 = randInt(n1 + 1, den - 1);
            const swap = Math.random() < 0.5;
            const left = swap ? n2 : n1, right = swap ? n1 : n2;
            ans = left > right ? '>' : '<';
            text = `${left}/${den} [ ? ] ${right}/${den}`;
            diagram = svgFractionPie(left, den);
            hint = L('同分母比較分子大小！', 'Same denominator — compare numerators!');
            choices = shuffle(['<', '>', '=', '≠']).slice(0, optionCount);
            if (!choices.includes(ans)) choices[0] = ans;
            choices = shuffle(choices);
          }
        } else if (chosen === 'perim3') {
          const v = randInt(0, 2);
          if (v === 0) {
            const w = randInt(4, 15), h = randInt(3, 11), p = (w + h) * 2;
            ans = String(p); text = L('長方形周界是多少 cm？', 'Find the perimeter (cm):');
            diagram = svgRect(`${w}cm`, `${h}cm`);
            hint = L(`周界 = (${w}+${h}) × 2！`, `Perimeter = (${w}+${h}) × 2!`);
            choices = makeNumChoices(p, optionCount, 8).map(String);
          } else if (v === 1) {
            const s = randInt(4, 16);
            ans = String(s * 4); text = L(`正方形邊長 ${s} cm，周界是多少 cm？`, `Square side is ${s} cm. Perimeter (cm)?`);
            diagram = svgRect(`${s}cm`, `${s}cm`);
            hint = L(`正方形周界 = ${s} × 4！`, `Square perimeter = ${s} × 4!`);
            choices = makeNumChoices(s * 4, optionCount, 8).map(String);
          } else {
            const w = randInt(5, 14), h = randInt(3, 10), p = (w + h) * 2;
            ans = String(h); text = L(`長方形周界 ${p} cm，闊 ${w} cm，高是多少 cm？`, `Perimeter ${p} cm, width ${w} cm. Height?`);
            diagram = svgRect(`${w}cm`, '? cm');
            hint = L(`(${p} ÷ 2) - ${w}！`, `(${p} ÷ 2) - ${w}!`);
            choices = makeNumChoices(h, optionCount, 5).map(String);
          }
        } else if (chosen === 'angle3') {
          const type = pick(['acute', 'right', 'obtuse']);
          const deg = type === 'acute' ? randInt(25, 78) : (type === 'right' ? 90 : randInt(102, 155));
          const map = {
            acute: L('銳角', 'Acute'),
            right: L('直角', 'Right'),
            obtuse: L('鈍角', 'Obtuse')
          };
          ans = map[type];
          text = L('圖中的角是什麼角？', 'What type of angle is shown?');
          diagram = svgAngle(deg);
          hint = L('比 90° 小是銳角，剛好 90° 是直角，比 90° 大是鈍角！', '<90° acute, =90° right, >90° obtuse!');
          choices = makeStrChoices(ans, [L('銳角', 'Acute'), L('直角', 'Right'), L('鈍角', 'Obtuse'), L('平角', 'Straight')], optionCount);
        } else if (chosen === 'unit3') {
          // unit3
          const u = randInt(0, 3);
          if (u === 0) {
            const kg = randInt(2, 9), g = randInt(1, 9) * 100;
            ans = `${kg * 1000 + g} g`;
            text = L(`${kg} kg ${g} g 等於多少 g？`, `Convert ${kg} kg ${g} g to grams:`);
            hint = L('1 kg = 1000 g！', '1 kg = 1000 g!');
            choices = makeStrChoices(ans, [`${kg * 100 + g} g`, `${kg * 1000 + g + 100} g`, `${kg * 1000 + g - 100} g`, `${kg * 1000} g`], optionCount);
          } else if (u === 1) {
            const l = randInt(1, 6), ml = randInt(1, 9) * 100;
            ans = `${l * 1000 + ml} mL`;
            text = L(`${l} L ${ml} mL 等於多少 mL？`, `Convert ${l} L ${ml} mL to mL:`);
            hint = L('1 L = 1000 mL！', '1 L = 1000 mL!');
            choices = makeStrChoices(ans, [`${l * 100 + ml} mL`, `${l * 1000 + ml + 200} mL`, `${l * 1000 + ml - 100} mL`, `${l * 1000} mL`], optionCount);
          } else if (u === 2) {
            const m = randInt(2, 9), cm = randInt(5, 95);
            ans = `${m * 100 + cm} cm`;
            text = L(`${m} m ${cm} cm 等於多少 cm？`, `Convert ${m} m ${cm} cm to cm:`);
            hint = L('1 m = 100 cm！', '1 m = 100 cm!');
            choices = makeStrChoices(ans, [`${m * 1000 + cm} cm`, `${m * 10 + cm} cm`, `${m * 100 + cm + 10} cm`, `${m * 100} cm`], optionCount);
          } else {
            const hr = randInt(1, 3), extra = pick([15, 20, 30, 45]);
            ans = `${hr * 60 + extra}`;
            text = L(`${hr} 小時 ${extra} 分鐘共有多少分鐘？`, `How many minutes in ${hr} hr ${extra} min?`);
            hint = L('1 小時 = 60 分鐘！', '1 hour = 60 minutes!');
            choices = makeNumChoices(hr * 60 + extra, optionCount, 20).map(String);
          }
        } else if (chosen === 'pattern3') {
          const v = randInt(0, 2);
          if (v === 0) {
            const step = randInt(6, 15), start = randInt(5, 40);
            const seq = [start, start + step, start + step * 2, start + step * 3];
            ans = String(start + step * 4);
            text = L(`等差數列：${seq.join(', ')}, ?`, `Arithmetic pattern: ${seq.join(', ')}, ?`);
            hint = L(`每次增加 ${step}！`, `Each term adds ${step}!`);
            choices = makeNumChoices(Number(ans), optionCount, Math.max(8, step)).map(String);
          } else if (v === 1) {
            const start = randInt(2, 9);
            const seq = [start, start * 2, start * 4];
            ans = String(start * 8);
            text = L(`倍數規律：${seq.join(', ')}, ?`, `Doubling pattern: ${seq.join(', ')}, ?`);
            hint = L('每個數都是前一個數的 2 倍！', 'Each number doubles the previous one!');
            choices = makeNumChoices(start * 8, optionCount, Math.max(6, start * 2)).map(String);
          } else {
            const m = randInt(4, 9), k = randInt(2, 6);
            ans = String(m * (k + 2));
            text = L(`填出缺少的倍數：${m * k}, ${m * (k + 1)}, ?, ${m * (k + 3)}`, `Missing multiple: ${m * k}, ${m * (k + 1)}, ?, ${m * (k + 3)}`);
            hint = L(`這是 ${m} 的倍數規律！`, `Multiples of ${m}!`);
            choices = makeNumChoices(m * (k + 2), optionCount, m * 2).map(String);
          }
        } else if (chosen === 'money3') {
          const v = randInt(0, 2);
          if (v === 0) {
            const n = randInt(3, 8), price = randInt(6, 18);
            const item = pick([{zh:'蛋糕',en:'cakes'},{zh:'原子筆',en:'pens'},{zh:'蘋果',en:'apples'}]);
            ans = String(n * price);
            text = L(`每件${item.zh} $${price}，買 ${n} 件共要幾元？`, `${n} ${item.en} at $${price} each. Total ($)?`);
            hint = L(`計 ${n} × ${price}！`, `Compute ${n} × ${price}!`);
            choices = makeNumChoices(n * price, optionCount, 12).map(String);
          } else if (v === 1) {
            const pay = pick([50, 100]), p1 = randInt(12, Math.floor(pay * 0.45)), p2 = randInt(8, Math.floor(pay * 0.35));
            const change = pay - (p1 + p2);
            ans = String(change);
            text = L(`買了 $${p1} 和 $${p2} 的文具，付 $${pay}，應找回幾元？`, `Items cost $${p1} and $${p2}. Pay $${pay}. Change ($)?`);
            hint = L(`先加總 ${p1}+${p2}=${p1 + p2}，再用 ${pay} 減！`, `Sum = ${p1 + p2}, then ${pay} - ${p1 + p2}!`);
            choices = makeNumChoices(change, optionCount, 10).map(String);
          } else {
            const n = randInt(2, 5), price = randInt(7, 15), pay = 100, change = pay - n * price;
            ans = String(change);
            text = L(`每本簿 $${price}，買 ${n} 本並付 $100，應找回幾元？`, `${n} notebooks at $${price} each. Pay $100. Change ($)?`);
            hint = L(`先計 ${n}×${price}=${n * price}，再用 100 減！`, `Cost = ${n * price}, then 100 - ${n * price}!`);
            choices = makeNumChoices(change, optionCount, 12).map(String);
          }
        } else if (chosen === 'capacity3') {
          const v = randInt(0, 2);
          if (v === 0) {
            const l = randInt(1, 5), ml = pick([150, 250, 300, 450, 500, 750]);
            const tot = l * 1000 + ml;
            ans = String(tot);
            text = L(`${l} L ${ml} mL 等於多少 mL？`, `${l} L ${ml} mL = ? mL`);
            hint = L('1 L = 1000 mL！', '1 L = 1000 mL!');
            choices = makeNumChoices(tot, optionCount, 250).map(String);
          } else if (v === 1) {
            const a = randInt(2, 7) * 100, b = randInt(2, 6) * 100;
            ans = String(a + b);
            text = L(`水壺有 ${a} mL，再倒入 ${b} mL，共有多少 mL？`, `Jug has ${a} mL, pour in ${b} mL. Total (mL)?`);
            hint = L(`計 ${a} + ${b}！`, `Add ${a} + ${b}!`);
            choices = makeNumChoices(a + b, optionCount, 200).map(String);
          } else {
            const l = pick([1, 2]), pour = pick([250, 300, 400, 500, 600, 750]);
            const left = l * 1000 - pour;
            ans = String(left);
            text = L(`一樽 ${l} L 果汁倒出 ${pour} mL，還剩多少 mL？`, `Pour ${pour} mL from a ${l} L bottle. How many mL left?`);
            hint = L(`${l} L = ${l * 1000} mL，減去 ${pour} mL！`, `${l * 1000} - ${pour}!`);
            choices = makeNumChoices(left, optionCount, 200).map(String);
          }
        } else if (chosen === 'fraccmp3') {
          const v = randInt(0, 2);
          if (v === 0) {
            let d1 = randInt(2, 9), d2 = randInt(2, 9);
            while (d1 === d2) d2 = randInt(2, 9);
            ans = (1 / d1) > (1 / d2) ? '>' : '<';
            text = `1/${d1} [ ? ] 1/${d2}`;
            diagram = svgFractionBar(1, d1);
            hint = L('分子相同，分母越細，分數越大！', 'Same numerator: smaller denominator is BIGGER!');
            choices = shuffle(['<', '>', '=', '≠']).slice(0, optionCount);
            if (!choices.includes(ans)) choices[0] = ans;
            choices = shuffle(choices);
          } else if (v === 1) {
            const den = randInt(2, 6), num = randInt(1, den - 1), k = randInt(2, 4);
            ans = String(num * k);
            text = L(`等值分數：${num}/${den} = ?/${den * k}`, `Equivalent fraction: ${num}/${den} = ?/${den * k}`);
            diagram = svgFractionBar(num, den);
            hint = L(`分母乘 ${k}，分子也要乘 ${k}！`, `Multiply top and bottom by ${k}!`);
            choices = makeNumChoices(num * k, optionCount, 4).map(String);
          } else {
            const den = pick([4, 6, 8, 10]), num = randInt(1, den - 1);
            ans = num * 2 > den ? '>' : (num * 2 < den ? '<' : '=');
            text = `${num}/${den} [ ? ] 1/2`;
            diagram = svgFractionPie(num, den);
            hint = L(`1/2 等於 ${den / 2}/${den}！`, `1/2 equals ${den / 2}/${den}!`);
            choices = shuffle(['<', '>', '=', '≠']).slice(0, optionCount);
            if (!choices.includes(ans)) choices[0] = ans;
            choices = shuffle(choices);
          }
        }
      } else if (g === 4) {
        if (chosen === 'mixed4') {
          const v = randInt(0, 3);
          if (v === 0) {
            const a = randInt(4, 15), b = randInt(3, 9), c = randInt(2, 7);
            ans = String(a + b * c); text = `${a} + ${b} × ${c} = ?`;
            hint = L(`先乘除後加減！先計 ${b}×${c}=${b * c}！`, `Multiply first: ${b}×${c}=${b * c}!`);
            choices = makeNumChoices(a + b * c, optionCount, 12).map(String);
          } else if (v === 1) {
            const a = randInt(3, 12), b = randInt(2, 9), c = randInt(2, 6);
            ans = String((a + b) * c); text = `(${a} + ${b}) × ${c} = ?`;
            hint = L(`先計括號 (${a}+${b}=${a + b})！`, `Brackets first: ${a}+${b}=${a + b}!`);
            choices = makeNumChoices((a + b) * c, optionCount, 14).map(String);
          } else if (v === 2) {
            const c = randInt(2, 8), q = randInt(3, 10), a = randInt(15, 50), res = a - q;
            ans = String(res); text = `${a} - ${c * q} ÷ ${c} = ?`;
            hint = L(`先計 ${c * q}÷${c}=${q}！`, `Divide first: ${c * q}÷${c}=${q}!`);
            choices = makeNumChoices(res, optionCount, 10).map(String);
          } else {
            const c = randInt(2, 6), q = randInt(4, 12), b = randInt(3, 15), a = c * q - b;
            ans = String(q); text = `(${a} + ${b}) ÷ ${c} = ?`;
            hint = L(`先計括號內 ${a}+${b}=${a + b}！`, `Compute brackets ${a}+${b}=${a + b} first!`);
            choices = makeNumChoices(q, optionCount, 6).map(String);
          }
        } else if (chosen === 'factor4') {
          // Procedural HCF & LCM via coprime multipliers — zero hardcoded list!
          let m1 = randInt(2, 7), m2 = randInt(2, 7);
          while (m1 === m2 || gcd(m1, m2) !== 1) { m1 = randInt(2, 7); m2 = randInt(2, 7); }
          const k = randInt(2, 8);
          const a = m1 * k, b = m2 * k;
          if (Math.random() < 0.55) {
            ans = String(k);
            text = L(`${a} 和 ${b} 的最大公因數 (HCF) 是？`, `HCF of ${a} and ${b}?`);
            hint = L(`同時整除 ${a} 同 ${b} 的最大數！`, `Largest number dividing both ${a} & ${b}!`);
            choices = makeNumChoices(k, optionCount, 5).map(String);
          } else {
            const res = lcm(a, b);
            ans = String(res);
            text = L(`${a} 和 ${b} 的最小公倍數 (LCM) 是？`, `LCM of ${a} and ${b}?`);
            hint = L(`同時是 ${a} 同 ${b} 的最小公倍數！`, `Smallest common multiple of ${a} & ${b}!`);
            choices = makeNumChoices(res, optionCount, Math.max(8, k * 2)).map(String);
          }
        } else if (chosen === 'area4') {
          const v = randInt(0, 2);
          if (v === 0) {
            const w = randInt(5, 16), h = randInt(4, 12);
            ans = String(w * h); text = L('長方形面積是多少 cm²？', 'Find rectangle area (cm²):');
            diagram = svgRect(`${w}cm`, `${h}cm`);
            hint = L(`面積 = ${w} × ${h}！`, `Area = ${w} × ${h}!`);
            choices = makeNumChoices(w * h, optionCount, 16).map(String);
          } else if (v === 1) {
            const s = randInt(4, 13);
            ans = String(s * s); text = L(`正方形邊長 ${s} cm，面積是多少 cm²？`, `Square side ${s} cm. Area (cm²)?`);
            diagram = svgRect(`${s}cm`, `${s}cm`);
            hint = L(`面積 = ${s} × ${s}！`, `Area = ${s} × ${s}!`);
            choices = makeNumChoices(s * s, optionCount, 14).map(String);
          } else {
            const w = randInt(4, 14), h = randInt(4, 11), area = w * h;
            ans = String(h); text = L(`長方形面積 ${area} cm²，長 ${w} cm，闊是多少 cm？`, `Area ${area} cm², length ${w} cm. Width?`);
            diagram = svgRect(`${w}cm`, '? cm');
            hint = L(`闊 = ${area} ÷ ${w}！`, `Width = ${area} ÷ ${w}!`);
            choices = makeNumChoices(h, optionCount, 5).map(String);
          }
        } else if (chosen === 'dec4') {
          const twoDp = Math.random() < 0.45;
          const isAdd = Math.random() < 0.55;
          const scale = twoDp ? 100 : 10, dp = twoDp ? 2 : 1;
          const aInt = randInt(12 * (twoDp ? 10 : 1), 48 * (twoDp ? 10 : 1));
          const bInt = randInt(5 * (twoDp ? 10 : 1), (isAdd ? 36 : Math.floor(aInt / (twoDp ? 12 : 1.2))) * (twoDp ? 1 : 1));
          const a = aInt / scale, b = Math.min(bInt, isAdd ? bInt : aInt - scale) / scale;
          const res = isAdd ? (a + b) : (a - b);
          ans = res.toFixed(dp);
          text = `${a.toFixed(dp)} ${isAdd ? '+' : '-'} ${b.toFixed(dp)} = ?`;
          hint = L('小數點對齊再計算！', 'Align the decimal points first!');
          const step = twoDp ? 0.05 : 0.2;
          choices = makeStrChoices(ans, [(res + step).toFixed(dp), (Math.max(0.01, res - step)).toFixed(dp), (res + 1).toFixed(dp), (Math.max(0.01, res - 0.5)).toFixed(dp)], optionCount);
        } else if (chosen === 'chart4') {
          const labels = [L('紅', 'Red'), L('藍', 'Blu'), L('黃', 'Yel'), L('綠', 'Grn')];
          const values = [randInt(3, 18), randInt(3, 18), randInt(3, 18), randInt(3, 18)];
          diagram = svgBarChart(labels, values);
          if (Math.random() < 0.5) {
            const i1 = randInt(0, 3), i2 = (i1 + randInt(1, 3)) % 4;
            ans = String(values[i1] + values[i2]);
            text = L(`${labels[i1]} 和 ${labels[i2]} 共有多少？`, `Total of ${labels[i1]} and ${labels[i2]}?`);
            hint = L(`讀圖後把 ${values[i1]} + ${values[i2]}！`, `Add ${values[i1]} + ${values[i2]}!`);
            choices = makeNumChoices(values[i1] + values[i2], optionCount, 8).map(String);
          } else {
            const maxVal = Math.max(...values), minVal = Math.min(...values);
            ans = String(maxVal - minVal);
            text = L('最高和最低相差多少？', 'Difference between highest and lowest?');
            hint = L(`計 ${maxVal} - ${minVal}！`, `Compute ${maxVal} - ${minVal}!`);
            choices = makeNumChoices(maxVal - minVal, optionCount, 6).map(String);
          }
        } else if (chosen === 'mult4') {
          // mult4
          if (Math.random() < 0.5) {
            const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
            const comps = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25, 27];
            const p = pick(primes);
            ans = String(p);
            text = L('以下哪一個是質數？', 'Which number is PRIME?');
            hint = L('質數只有 1 和自己兩個因數！', 'A prime has only factors 1 and itself!');
            choices = makeStrChoices(ans, shuffle(comps).slice(0, optionCount - 1).map(String), optionCount);
          } else {
            const base = randInt(3, 9), mult = randInt(3, 11), good = base * mult;
            ans = String(good);
            text = L(`以下哪一個是 ${base} 的倍數？`, `Which number is a multiple of ${base}?`);
            hint = L(`找出可以被 ${base} 整除的數！`, `Find the number divisible by ${base}!`);
            const dists = [good + 1, good - 1, good + 2, good - 2, good + 3].filter(x => x > 0 && x % base !== 0);
            choices = makeStrChoices(ans, dists.map(String), optionCount);
          }
        } else if (chosen === 'angle4') {
          const v = randInt(0, 2);
          if (v === 0) {
            const a = randInt(20, 70), b = 90 - a;
            ans = String(b);
            text = L(`直角 90° 中，已知一角是 ${a}°，另一角是多少度？`, `Right angle (90°): one part is ${a}°. Find the other (°):`);
            diagram = svgAngle(a);
            hint = L(`用 90° - ${a}°！`, `Compute 90° - ${a}°!`);
            choices = makeNumChoices(b, optionCount, 12).map(String);
          } else if (v === 1) {
            const a = randInt(35, 145), b = 180 - a;
            ans = String(b);
            text = L(`直線上的鄰角和是 180°，其中一角 ${a}°，另一角是多少度？`, `Angles on a line sum to 180°. One is ${a}°. Find the other (°):`);
            diagram = svgAngle(a);
            hint = L(`用 180° - ${a}°！`, `Compute 180° - ${a}°!`);
            choices = makeNumChoices(b, optionCount, 15).map(String);
          } else {
            const a = randInt(30, 80), b = randInt(30, 80), c = 180 - a - b;
            ans = String(c);
            text = L(`三角形兩個內角分別是 ${a}° 和 ${b}°，第三角是多少度？`, `Triangle has ${a}° and ${b}°. Find the 3rd angle (°):`);
            diagram = svgAngleTriangle(a, b);
            hint = L(`180° - ${a}° - ${b}°！`, `180° - ${a}° - ${b}°!`);
            choices = makeNumChoices(c, optionCount, 12).map(String);
          }
        } else if (chosen === 'time4') {
          const fmt24 = (hh, mm) => `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
          const v = randInt(0, 2);
          if (v === 0) {
            const pmH = randInt(1, 11), m = pick([0, 15, 30, 45]);
            ans = fmt24(pmH + 12, m);
            text = L(`下午 ${pmH}:${String(m).padStart(2, '0')} 用 24 小時報時法是什麼？`, `Write ${pmH}:${String(m).padStart(2, '0')} PM in 24-hour time:`);
            hint = L(`下午時間的小時數加 12（${pmH}+12=${pmH + 12}）！`, `Add 12 to PM hour (${pmH}+12=${pmH + 12})!`);
            const dists = [fmt24(pmH, m), fmt24((pmH + 11) % 24, m), fmt24((pmH + 13) % 24, m), fmt24(pmH + 12, (m + 30) % 60)];
            choices = makeStrChoices(ans, dists, optionCount);
          } else if (v === 1) {
            const h1 = randInt(8, 19), m1 = pick([0, 10, 15, 20, 30, 40]);
            const dur = pick([25, 35, 45, 50, 65, 75]);
            const tot = h1 * 60 + m1 + dur;
            const h2 = Math.floor(tot / 60) % 24, m2 = tot % 60;
            ans = String(dur);
            text = L(`列車 ${fmt24(h1, m1)} 開出，${fmt24(h2, m2)} 到達，車程共多少分鐘？`, `Train departs ${fmt24(h1, m1)}, arrives ${fmt24(h2, m2)}. Duration (min)?`);
            hint = L('計算兩個時間相差多少分鐘！', 'Count minutes from start to arrival!');
            choices = makeNumChoices(dur, optionCount, 15).map(String);
          } else {
            const h1 = randInt(9, 18), m1 = pick([0, 15, 20, 30, 45]);
            const dur = pick([20, 30, 45, 50, 60]);
            const tot = h1 * 60 + m1 + dur;
            const h2 = Math.floor(tot / 60) % 24, m2 = tot % 60;
            ans = fmt24(h2, m2);
            text = L(`${fmt24(h1, m1)} 出發，行程 ${dur} 分鐘，何時到達？`, `Depart ${fmt24(h1, m1)}, travel ${dur} min. Arrival (24h)?`);
            hint = L(`由 ${fmt24(h1, m1)} 加上 ${dur} 分鐘！`, `Add ${dur} min to ${fmt24(h1, m1)}!`);
            const dists = [fmt24(h2, (m2 + 15) % 60), fmt24((h2 + 1) % 24, m2), fmt24(h1, (m1 + dur) % 60), fmt24(h2, (m2 + 30) % 60)];
            choices = makeStrChoices(ans, dists, optionCount);
          }
        } else if (chosen === 'pattern4') {
          const v = randInt(0, 2);
          if (v === 0) {
            const k = randInt(1, 5);
            const seq = [k, k + 1, k + 2, k + 3].map(x => x * x);
            ans = String((k + 4) * (k + 4));
            text = L(`平方數規律：${seq.join(', ')}, ?`, `Square number pattern: ${seq.join(', ')}, ?`);
            hint = L(`下一個數是 ${k + 4} × ${k + 4}！`, `Next term is ${k + 4} × ${k + 4}!`);
            choices = makeNumChoices(Number(ans), optionCount, 12).map(String);
          } else if (v === 1) {
            const base = randInt(1, 5), d0 = randInt(2, 4);
            const t1 = base;
            const t2 = t1 + d0;
            const t3 = t2 + d0 + 1;
            const t4 = t3 + d0 + 2;
            const t5 = t4 + d0 + 3;
            ans = String(t5);
            text = L(`找規律填數：${t1}, ${t2}, ${t3}, ${t4}, ?`, `Find the next term: ${t1}, ${t2}, ${t3}, ${t4}, ?`);
            hint = L(`每次加的數分別是 +${d0}, +${d0 + 1}, +${d0 + 2}, +${d0 + 3}！`, `Differences grow by 1 each step (+${d0 + 3} next)!`);
            choices = makeNumChoices(t5, optionCount, 8).map(String);
          } else {
            const n = randInt(4, 12);
            ans = String(n * n);
            text = L(`第 ${n} 個平方數（${n} × ${n}）是多少？`, `What is the ${n}th square number (${n} × ${n})?`);
            hint = L(`計 ${n} × ${n}！`, `Compute ${n} × ${n}!`);
            choices = makeNumChoices(n * n, optionCount, 14).map(String);
          }
        } else if (chosen === 'perim4') {
          const v = randInt(0, 2);
          if (v === 0) {
            const s = randInt(5, 18), p = s * 4;
            ans = String(s);
            text = L(`正方形周界是 ${p} cm，每條邊長多少 cm？`, `A square has perimeter ${p} cm. Side length (cm)?`);
            diagram = svgRect('? cm', '? cm');
            hint = L(`邊長 = ${p} ÷ 4！`, `Side = ${p} ÷ 4!`);
            choices = makeNumChoices(s, optionCount, 5).map(String);
          } else if (v === 1) {
            const s = randInt(3, 12);
            ans = String(6 * s);
            text = L(`兩個邊長 ${s} cm 的正方形並排拼成長方形，周界是多少 cm？`, `Two ${s} cm squares joined side-by-side. Perimeter (cm)?`);
            diagram = svgRect(`${s * 2}cm`, `${s}cm`);
            hint = L(`長=${s * 2}，闊=${s}，周界=(${s * 2}+${s})×2！`, `(${s * 2} + ${s}) × 2 = ${6 * s}!`);
            choices = makeNumChoices(6 * s, optionCount, 10).map(String);
          } else {
            const w = randInt(8, 16), h = randInt(6, 12), p = (w + h) * 2;
            ans = String(p);
            text = L(`L形圖形（由長 ${w} cm、闊 ${h} cm 的大長方形右上角剪去一小長方形），外周界是多少 cm？`, `L-shape cut from a ${w}×${h} cm rectangle corner. Perimeter (cm)?`);
            diagram = svgRect(`${w}cm`, `${h}cm`);
            hint = L(`平移凹邊後周界等於原長方形 (${w}+${h})×2！`, `Equals full rectangle: (${w}+${h})×2!`);
            choices = makeNumChoices(p, optionCount, 8).map(String);
          }
        }
      } else if (g === 5) {
        if (chosen === 'frac5') {
          // Procedural unlike fractions (+, -, ×) reduced with gcd()!
          const op = pick(['+', '-', '×']);
          if (op === '+' || op === '-') {
            const pairs = [[2,3],[2,5],[3,4],[3,5],[2,7],[4,5],[3,8],[4,6],[2,4]];
            const [d1, d2] = pick(pairs);
            const n1 = randInt(1, d1 - 1), n2 = randInt(1, d2 - 1);
            let num = op === '+' ? (n1 * d2 + n2 * d1) : (n1 * d2 - n2 * d1);
            let a1 = n1, a2 = n2, ad1 = d1, ad2 = d2;
            if (op === '-' && num <= 0) { a1 = n2; ad1 = d2; a2 = n1; ad2 = d1; num = Math.abs(num) || 1; }
            const den = ad1 * ad2;
            ans = fmtFrac(num, den);
            text = `${a1}/${ad1} ${op} ${a2}/${ad2} = ?`;
            hint = L('先通分母再計算，並約至最簡分數！', 'Find common denominator, compute, and simplify!');
            const wrongDen = ad1 + ad2;
            const wrongNum = op === '+' ? a1 + a2 : Math.max(1, Math.abs(a1 - a2));
            choices = makeStrChoices(ans, [fmtFrac(wrongNum, wrongDen), fmtFrac(num + 1, den), fmtFrac(Math.max(1, num - 1), den), fmtFrac(num + ad1, den)], optionCount);
          } else {
            const d1 = randInt(2, 6), d2 = randInt(2, 6);
            const n1 = randInt(1, d1 - 1), n2 = randInt(1, d2 - 1);
            const num = n1 * n2, den = d1 * d2;
            ans = fmtFrac(num, den);
            text = `${n1}/${d1} × ${n2}/${d2} = ?`;
            hint = L('分子乘分子，分母乘分母，再約簡！', 'Multiply tops and bottoms, then simplify!');
            choices = makeStrChoices(ans, [fmtFrac(n1 + n2, d1 + d2), fmtFrac(num + 1, den), fmtFrac(num, den + 2), fmtFrac(n1 * d2, d1 * n2)], optionCount);
          }
        } else if (chosen === 'dec5') {
          const v = randInt(0, 2);
          if (v === 0) {
            const a = randInt(12, 45) / 10, b = randInt(2, 8), res = (a * b).toFixed(1);
            ans = res; text = `${a.toFixed(1)} × ${b} = ?`;
            hint = L(`先計 ${Math.round(a * 10)}×${b} 再放一位小數！`, `Compute ${Math.round(a * 10)}×${b}, then place 1 decimal!`);
            choices = makeStrChoices(res, [(a * b + 1).toFixed(1), (Math.max(0.1, a * b - 0.2)).toFixed(1), (a * b * 10).toFixed(1), (a * b + 0.5).toFixed(1)], optionCount);
          } else if (v === 1) {
            const b = randInt(2, 6), q = randInt(6, 28) / 10, a = Number((q * b).toFixed(1));
            ans = q.toFixed(1); text = `${a.toFixed(1)} ÷ ${b} = ?`;
            hint = L(`想一想 ${b} × ? = ${a.toFixed(1)}！`, `Find ? where ${b} × ? = ${a.toFixed(1)}!`);
            choices = makeStrChoices(ans, [(q + 0.2).toFixed(1), (Math.max(0.1, q - 0.2)).toFixed(1), (q + 1).toFixed(1), (q * 10).toFixed(1)], optionCount);
          } else {
            const pairs = [['1/2','0.5'],['1/4','0.25'],['3/4','0.75'],['1/5','0.2'],['2/5','0.4'],['3/5','0.6'],['4/5','0.8'],['1/8','0.125']];
            const [fr, dc] = pick(pairs);
            ans = dc; text = L(`${fr} 化為小數是多少？`, `Convert ${fr} to a decimal:`);
            hint = L('用分子除以分母！', 'Divide numerator by denominator!');
            choices = makeStrChoices(ans, pairs.filter(p => p[1] !== dc).map(p => p[1]), optionCount);
          }
        } else if (chosen === 'area5') {
          const v = randInt(0, 2);
          if (v === 0) {
            const base = randInt(4, 14) * 2, height = randInt(3, 10), area = (base * height) / 2;
            ans = String(area); text = L('三角形面積是多少 cm²？', 'Find triangle area (cm²):');
            diagram = svgTriangle(base, height);
            hint = L(`面積 = ${base} × ${height} ÷ 2！`, `Area = ${base} × ${height} ÷ 2!`);
            choices = makeNumChoices(area, optionCount, 12).map(String);
          } else if (v === 1) {
            const base = randInt(5, 14), height = randInt(4, 10), area = base * height;
            ans = String(area); text = L('平行四邊形面積是多少 cm²？', 'Find parallelogram area (cm²):');
            diagram = svgParallelogram(base, height);
            hint = L(`面積 = 底 × 高 = ${base} × ${height}！`, `Area = base × height = ${base} × ${height}!`);
            choices = makeNumChoices(area, optionCount, 14).map(String);
          } else {
            const top = randInt(3, 8), bot = top + randInt(2, 6), h = randInt(2, 6) * 2;
            const area = ((top + bot) * h) / 2;
            ans = String(area); text = L('梯形面積是多少 cm²？', 'Find trapezium area (cm²):');
            diagram = svgTrapezium(top, bot, h);
            hint = L(`面積 = (${top}+${bot}) × ${h} ÷ 2！`, `Area = (${top}+${bot}) × ${h} ÷ 2!`);
            choices = makeNumChoices(area, optionCount, 16).map(String);
          }
        } else if (chosen === 'vol5') {
          if (Math.random() < 0.7) {
            const l = randInt(3, 9), w = randInt(2, 7), h = randInt(2, 6), vol = l * w * h;
            ans = String(vol); text = L('長方體體積是多少 cm³？', 'Find cuboid volume (cm³):');
            diagram = svgCuboid(l, w, h);
            hint = L(`體積 = ${l} × ${w} × ${h}！`, `Volume = ${l} × ${w} × ${h}!`);
            choices = makeNumChoices(vol, optionCount, 24).map(String);
          } else {
            const s = randInt(2, 7), vol = s * s * s;
            ans = String(vol); text = L(`正方體邊長 ${s} cm，體積是多少 cm³？`, `Cube side ${s} cm. Volume (cm³)?`);
            diagram = svgCuboid(s, s, s);
            hint = L(`體積 = ${s} × ${s} × ${s}！`, `Volume = ${s} × ${s} × ${s}!`);
            choices = makeNumChoices(vol, optionCount, 20).map(String);
          }
        } else if (chosen === 'alg5') {
          // alg5
          const v = randInt(0, 2);
          if (v === 0) {
            const k = randInt(2, 7), x = randInt(3, 12), add = randInt(4, 18), tot = k * x + add;
            ans = String(x); text = `${k}x + ${add} = ${tot},  x = ?`;
            hint = L(`先計 ${tot}-${add}=${tot - add}，再 ÷${k}！`, `Compute ${tot}-${add}=${tot - add}, then ÷${k}!`);
            choices = makeNumChoices(x, optionCount, 5).map(String);
          } else if (v === 1) {
            const k = randInt(2, 7), x = randInt(3, 12), sub = randInt(2, 14), tot = k * x - sub;
            ans = String(x); text = `${k}x - ${sub} = ${tot},  x = ?`;
            hint = L(`先計 ${tot}+${sub}=${tot + sub}，再 ÷${k}！`, `Compute ${tot}+${sub}=${tot + sub}, then ÷${k}!`);
            choices = makeNumChoices(x, optionCount, 5).map(String);
          } else {
            const k = randInt(2, 6), q = randInt(2, 9), c = randInt(3, 12), x = k * q, tot = q + c;
            ans = String(x); text = `x/${k} + ${c} = ${tot},  x = ?`;
            hint = L(`先計 ${tot}-${c}=${q}，再 ×${k}！`, `Compute ${tot}-${c}=${q}, then ×${k}!`);
            choices = makeNumChoices(x, optionCount, 12).map(String);
          }
        } else if (chosen === 'percent5') {
          const v = randInt(0, 2);
          if (v === 0) {
            const p = pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 65, 75, 80, 90]);
            ans = (p / 100).toString();
            text = L(`把 ${p}% 化為小數：`, `Convert ${p}% to a decimal:`);
            hint = L(`把百分數除以 100（小數點向左移兩位）！`, `Divide by 100 (move decimal 2 places left)!`);
            choices = makeStrChoices(ans, [((p + 5) / 100).toString(), (Math.max(0.01, p - 5) / 100).toString(), (p / 10).toString(), (p / 1000).toString()], optionCount);
          } else if (v === 1) {
            const p = pick([10, 20, 25, 30, 40, 50, 60, 75, 80, 90, 15, 35, 45]);
            const d = (p / 100).toString();
            ans = `${p}%`;
            text = L(`把小數 ${d} 化為百分數：`, `Convert decimal ${d} to a percentage:`);
            hint = L('把小數乘以 100%！', 'Multiply by 100%!');
            choices = makeStrChoices(ans, [`${p + 10}%`, `${Math.max(5, p - 10)}%`, `${p * 10}%`, `${Math.round(p / 10)}%`], optionCount);
          } else {
            const pct = pick([10, 20, 25, 50, 75]);
            const base = pct === 25 || pct === 75 ? randInt(1, 8) * 20 : randInt(2, 12) * 10;
            const res = (base * pct) / 100;
            ans = String(res);
            text = L(`${base} 的 ${pct}% 是多少？`, `What is ${pct}% of ${base}?`);
            hint = L(`計 ${base} × ${pct / 100}！`, `Compute ${base} × ${pct / 100}!`);
            choices = makeNumChoices(res, optionCount, 12).map(String);
          }
        } else if (chosen === 'ratio5') {
          const v = randInt(0, 2);
          if (v === 0) {
            const a = randInt(1, 5), b = randInt(2, 7), g0 = gcd(a, b);
            const r1 = a / g0, r2 = b / g0, k = randInt(2, 5);
            ans = `${r1} : ${r2}`;
            text = L(`化簡比：${r1 * k} : ${r2 * k}`, `Simplify ratio: ${r1 * k} : ${r2 * k}`);
            hint = L(`兩邊同時除以 ${k}！`, `Divide both sides by ${k}!`);
            choices = makeStrChoices(ans, [`${r2} : ${r1}`, `${r1 + 1} : ${r2}`, `${r1} : ${r2 + 1}`, `${r1 * 2} : ${r2 * 2}`], optionCount);
          } else if (v === 1) {
            const scale = randInt(2, 6), x = randInt(3, 12);
            ans = String(x * scale);
            text = L(`比例是 1 : ${scale}，如果第一項是 ${x}，第二項是多少？`, `Ratio is 1 : ${scale}. If the 1st term is ${x}, what is the 2nd?`);
            hint = L(`計 ${x} × ${scale}！`, `Multiply ${x} × ${scale}!`);
            choices = makeNumChoices(x * scale, optionCount, 10).map(String);
          } else {
            const a = randInt(2, 5), b = randInt(2, 6), k = randInt(2, 5);
            ans = String(b * k);
            text = L(`等比填空：${a} : ${b} = ${a * k} : ?`, `Equivalent ratio: ${a} : ${b} = ${a * k} : ?`);
            hint = L(`左邊乘以 ${k}，右邊也要乘以 ${k}！`, `Multiply both terms by ${k}!`);
            choices = makeNumChoices(b * k, optionCount, 8).map(String);
          }
        } else if (chosen === 'avg5') {
          const v = randInt(0, 2);
          if (v === 0) {
            const avg = randInt(8, 28), d1 = randInt(1, 6), d2 = randInt(1, 5);
            const nums = [avg - d1, avg + d1 - d2, avg + d2];
            ans = String(avg);
            text = L(`${nums.join('、')} 的平均數是多少？`, `Average of ${nums.join(', ')}?`);
            hint = L(`(${nums.join('+')}) ÷ 3！`, `(${nums.join('+')}) ÷ 3!`);
            choices = makeNumChoices(avg, optionCount, 6).map(String);
          } else if (v === 1) {
            const avg = randInt(10, 26), d1 = randInt(1, 6), d2 = randInt(1, 5);
            const nums = [avg - d1, avg + d1, avg - d2, avg + d2];
            ans = String(avg);
            text = L(`${nums.join('、')} 的平均數是多少？`, `Average of ${nums.join(', ')}?`);
            hint = L(`四數總和 ${avg * 4} ÷ 4！`, `Sum ${avg * 4} ÷ 4!`);
            choices = makeNumChoices(avg, optionCount, 6).map(String);
          } else {
            const n = randInt(3, 6), avg = randInt(8, 25);
            ans = String(n * avg);
            text = L(`${n} 個數的平均數是 ${avg}，這 ${n} 個數的總和是多少？`, `The average of ${n} numbers is ${avg}. What is their sum?`);
            hint = L(`總和 = 平均數 × 個數 = ${avg} × ${n}！`, `Sum = ${avg} × ${n}!`);
            choices = makeNumChoices(n * avg, optionCount, 14).map(String);
          }
        } else if (chosen === 'time5') {
          const fmt = (hh, mm) => `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
          const v = randInt(0, 2);
          if (v === 0) {
            const hr = randInt(1, 4), min = pick([10, 15, 20, 25, 30, 40, 45, 50]);
            ans = String(hr * 60 + min);
            text = L(`${hr} 小時 ${min} 分鐘等於多少分鐘？`, `${hr} hr ${min} min = ? minutes`);
            hint = L(`計 ${hr} × 60 + ${min}！`, `Compute ${hr} × 60 + ${min}!`);
            choices = makeNumChoices(hr * 60 + min, optionCount, 20).map(String);
          } else if (v === 1) {
            const h1 = randInt(7, 17), m1 = pick([10, 15, 20, 30, 45]);
            const addH = randInt(1, 3), addM = pick([15, 20, 30, 45]);
            const tot = h1 * 60 + m1 + addH * 60 + addM;
            const h2 = Math.floor(tot / 60) % 24, m2 = tot % 60;
            ans = fmt(h2, m2);
            text = L(`${fmt(h1, m1)} 之後 ${addH} 小時 ${addM} 分鐘是幾時？`, `${addH} hr ${addM} min after ${fmt(h1, m1)} is what time?`);
            hint = L('先加小時，再加分鐘並注意滿 60 進 1！', 'Add hours, then minutes (60 min = 1 hr)!');
            const dists = [fmt(h2, (m2 + 15) % 60), fmt((h2 + 1) % 24, m2), fmt((h2 + 23) % 24, m2), fmt(h2, (m2 + 30) % 60)];
            choices = makeStrChoices(ans, dists, optionCount);
          } else {
            const h1 = randInt(8, 18), m1 = pick([35, 40, 45, 50]);
            const dur = pick([30, 35, 40, 45, 50, 55, 65]);
            const tot = h1 * 60 + m1 + dur;
            const h2 = Math.floor(tot / 60) % 24, m2 = tot % 60;
            ans = String(dur);
            text = L(`由 ${fmt(h1, m1)} 到 ${fmt(h2, m2)} 經過了多少分鐘？`, `Elapsed minutes from ${fmt(h1, m1)} to ${fmt(h2, m2)}?`);
            hint = L(`先數到 ${fmt(h1 + 1, 0)}（${60 - m1} 分），再加 ${m2} 分！`, `Count to next hour (${60 - m1}m) + ${m2}m!`);
            choices = makeNumChoices(dur, optionCount, 12).map(String);
          }
        }
      } else {
        // P6
        if (chosen === 'pct6') {
          const v = randInt(0, 2);
          if (v === 0) {
            const price = randInt(4, 15) * 20, disc = pick([9, 8, 7, 6, 5]), res = (price * disc) / 10, off = (10 - disc) * 10;
            const item = pick([{zh:'魔力藥水',en:'Magic potion'},{zh:'冒險背包',en:'Backpack'},{zh:'星光書',en:'Spellbook'}]);
            ans = String(res);
            text = L(`${item.zh}原價 $${price}，${disc} 折後售幾元？`, `${item.en} $${price} at ${off}% off. Sale price?`);
            hint = L(`原價 × ${disc * 10}%！`, `Pay ${disc * 10}% of $${price}!`);
            choices = makeNumChoices(res, optionCount, 20).map(String);
          } else if (v === 1) {
            const base = randInt(2, 10) * 20, pct = pick([10, 20, 25, 50]), inc = Math.random() < 0.5;
            const res = inc ? base * (100 + pct) / 100 : base * (100 - pct) / 100;
            ans = String(res);
            text = L(`${base} ${inc ? '增加' : '減少'} ${pct}% 後是多少？`, `${inc ? 'Increase' : 'Decrease'} ${base} by ${pct}%:`);
            hint = L(`先計 ${base} 的 ${pct}% = ${(base * pct) / 100}！`, `${pct}% of ${base} = ${(base * pct) / 100}!`);
            choices = makeNumChoices(res, optionCount, 20).map(String);
          } else {
            const den = pick([4, 5, 10, 20, 25]), num = randInt(1, den - 1), res = Math.round((num / den) * 100);
            ans = `${res}%`;
            text = L(`${num} 佔 ${den} 的百分之幾？`, `What percent is ${num} of ${den}?`);
            hint = L(`${num} ÷ ${den} × 100%！`, `${num} ÷ ${den} × 100%!`);
            choices = makeStrChoices(ans, [`${Math.min(99, res + 5)}%`, `${Math.max(1, res - 5)}%`, `${Math.min(99, res + 10)}%`, `${Math.max(1, res - 10)}%`], optionCount);
          }
        } else if (chosen === 'avg6') {
          if (Math.random() < 0.55) {
            const avg = randInt(12, 32), d1 = randInt(2, 8), d2 = randInt(1, 6);
            const nums = [avg - d1, avg + d1 - d2, avg + d2];
            ans = String(avg);
            text = L(`${nums[0]}、${nums[1]}、${nums[2]} 的平均數是？`, `Average of ${nums[0]}, ${nums[1]}, ${nums[2]}?`);
            hint = L(`總和 (${nums[0] + nums[1] + nums[2]}) ÷ 3！`, `Sum (${nums[0] + nums[1] + nums[2]}) ÷ 3!`);
            choices = makeNumChoices(avg, optionCount, 6).map(String);
          } else {
            const avg = randInt(15, 30), a = randInt(10, avg - 2), b = randInt(avg + 1, avg + 10);
            const c = avg * 3 - a - b;
            ans = String(c);
            text = L(`三個數 ${a}、${b}、? 的平均數是 ${avg}，求 ?。`, `The average of ${a}, ${b}, and ? is ${avg}. Find ?. `);
            hint = L(`總和 = ${avg} × 3 = ${avg * 3}，減去 ${a} 和 ${b}！`, `Sum = ${avg}×3 = ${avg * 3}; subtract ${a} & ${b}!`);
            choices = makeNumChoices(c, optionCount, 8).map(String);
          }
        } else if (chosen === 'speed6') {
          const v = randInt(0, 2), spd = randInt(4, 11) * 10, hr = randInt(2, 6), dist = spd * hr;
          if (v === 0) {
            ans = String(spd);
            text = L(`${hr} 小時行了 ${dist} km，速率是多少 km/h？`, `Travels ${dist} km in ${hr} hrs. Speed (km/h)?`);
            hint = L(`速率 = ${dist} ÷ ${hr}！`, `Speed = ${dist} ÷ ${hr}!`);
            choices = makeNumChoices(spd, optionCount, 20).map(String);
          } else if (v === 1) {
            ans = String(dist);
            text = L(`速率 ${spd} km/h 行駛 ${hr} 小時，距離是多少 km？`, `At ${spd} km/h for ${hr} hrs. Distance (km)?`);
            hint = L(`距離 = ${spd} × ${hr}！`, `Distance = ${spd} × ${hr}!`);
            choices = makeNumChoices(dist, optionCount, 40).map(String);
          } else {
            ans = String(hr);
            text = L(`距離 ${dist} km，速率 ${spd} km/h，需要幾小時？`, `${dist} km at ${spd} km/h. How many hours?`);
            hint = L(`時間 = ${dist} ÷ ${spd}！`, `Time = ${dist} ÷ ${spd}!`);
            choices = makeNumChoices(hr, optionCount, 4).map(String);
          }
        } else if (chosen === 'ratio6') {
          if (Math.random() < 0.5) {
            const a = randInt(1, 5), b = randInt(2, 7), g0 = gcd(a, b);
            const r1 = a / g0, r2 = b / g0, k = randInt(2, 6);
            ans = `${r1} : ${r2}`;
            text = L(`化簡比例 ${r1 * k} : ${r2 * k}`, `Simplify the ratio ${r1 * k} : ${r2 * k}`);
            hint = L(`同時除以最大公因數 ${k}！`, `Divide both terms by ${k}!`);
            choices = makeStrChoices(ans, [`${r2} : ${r1}`, `${r1 + 1} : ${r2}`, `${r1} : ${r2 + 1}`, `${r1 * 2} : ${r2 * 2}`], optionCount);
          } else {
            const r1 = randInt(1, 4), r2 = randInt(2, 5), part = randInt(4, 15);
            const total = (r1 + r2) * part, share = r2 * part;
            ans = String(share);
            text = L(`把 ${total} 按 ${r1} : ${r2} 分配，較大一份是多少？`, `Share ${total} in ratio ${r1}:${r2}. Larger share?`);
            hint = L(`先計 1 份 = ${total} ÷ ${r1 + r2} = ${part}！`, `1 part = ${total} ÷ ${r1 + r2} = ${part}!`);
            const bigShare = Math.max(r1, r2) * part;
            return {
              text, ans: String(bigShare), hint,
              choices: makeNumChoices(bigShare, optionCount, part).map(String),
              diagram: '', topic: chosen, tag: chosen, mode: 'combat', sub: `P${g}`,
              inputType: isNumericAnswer(bigShare) ? 'number' : 'choice'
            };
          }
        } else if (chosen === 'angle6') {
          if (Math.random() < 0.5) {
            const a = randInt(35, 145), b = 180 - a;
            ans = String(b);
            text = L(`平角 180° 上，已知一角是 ${a}°，另一角是多少度？`, `Angles on a straight line: one is ${a}°. Find the other (°):`);
            diagram = svgAngle(a);
            hint = L(`用 180° - ${a}°！`, `Compute 180° - ${a}°!`);
            choices = makeNumChoices(b, optionCount, 15).map(String);
          } else {
            const a = randInt(35, 80), b = randInt(35, 80), c = 180 - a - b;
            ans = String(c);
            text = L(`三角形內角 ${a}° 和 ${b}°，第三角是多少度？`, `Triangle has angles ${a}° and ${b}°. Find the 3rd angle (°):`);
            diagram = svgAngleTriangle(a, b);
            hint = L(`三角形內角和 = 180°：180 - ${a} - ${b}！`, `Angles sum to 180°: 180 - ${a} - ${b}!`);
            choices = makeNumChoices(c, optionCount, 12).map(String);
          }
        } else if (chosen === 'alg6') {
          // alg6
          const v = randInt(0, 1);
          if (v === 0) {
            const k = randInt(3, 9), x = randInt(4, 14), sub = randInt(3, 15), res = k * x - sub;
            ans = String(x); text = `${k}y - ${sub} = ${res},  y = ?`;
            hint = L(`${res}+${sub}=${res + sub}，再除以 ${k}！`, `Add ${sub} (= ${res + sub}), then divide by ${k}!`);
            choices = makeNumChoices(x, optionCount, 5).map(String);
          } else {
            const k = randInt(2, 6), x = randInt(5, 16), fee = randInt(8, 25), tot = k * x + fee;
            ans = String(x);
            text = L(`買 ${k} 本書加 $${fee} 運費共 $${tot}，每本書幾元？`, `${k} books plus $${fee} shipping cost $${tot}. Price per book?`);
            hint = L(`(${tot} - ${fee}) ÷ ${k}！`, `(${tot} - ${fee}) ÷ ${k}!`);
            choices = makeNumChoices(x, optionCount, 6).map(String);
          }
        } else if (chosen === 'circle6') {
          const fmtDec = (x) => String(Number(x.toFixed(2)));
          const v = randInt(0, 2);
          if (v === 0) {
            const r = pick([2, 3, 4, 5, 6, 7, 8, 10]);
            const val = 2 * 3.14 * r;
            ans = fmtDec(val);
            text = L(`圓的半徑是 ${r} cm，圓周是多少 cm？（取 π ≈ 3.14）`, `Circle radius ${r} cm. Find circumference (π ≈ 3.14):`);
            diagram = svgCircle(`${r}cm`, false);
            hint = L(`圓周 = 2 × π × r = 2 × 3.14 × ${r}！`, `C = 2 × 3.14 × ${r}!`);
            choices = makeStrChoices(ans, [fmtDec(val + 3.14), fmtDec(3.14 * r), fmtDec(3.14 * r * r), fmtDec(Math.max(1, val - 3.14))], optionCount);
          } else if (v === 1) {
            const d = pick([4, 5, 6, 8, 10, 12, 14, 20]);
            const val = 3.14 * d;
            ans = fmtDec(val);
            text = L(`圓的直徑是 ${d} cm，圓周是多少 cm？（取 π ≈ 3.14）`, `Circle diameter ${d} cm. Find circumference (π ≈ 3.14):`);
            diagram = svgCircle(`${d}cm`, true);
            hint = L(`圓周 = π × d = 3.14 × ${d}！`, `C = 3.14 × ${d}!`);
            choices = makeStrChoices(ans, [fmtDec(val + 3.14), fmtDec(val * 2), fmtDec(Math.max(1, val - 3.14)), fmtDec(val + 6.28)], optionCount);
          } else {
            const r = pick([2, 3, 4, 5, 6, 10]);
            const val = 3.14 * r * r;
            ans = fmtDec(val);
            text = L(`圓的半徑是 ${r} cm，面積是多少 cm²？（取 π ≈ 3.14）`, `Circle radius ${r} cm. Find area in cm² (π ≈ 3.14):`);
            diagram = svgCircle(`${r}cm`, false);
            hint = L(`面積 = π × r × r = 3.14 × ${r} × ${r}！`, `A = 3.14 × ${r} × ${r}!`);
            choices = makeStrChoices(ans, [fmtDec(2 * 3.14 * r), fmtDec(val + 3.14), fmtDec(3.14 * r), fmtDec(val + 6.28)], optionCount);
          }
        } else if (chosen === 'pct_chg6') {
          const v = randInt(0, 2);
          if (v === 0) {
            const pair = pick([[40,50],[50,60],[80,100],[20,25],[50,75],[40,60],[60,75],[100,120]]);
            const pct = Math.round(((pair[1] - pair[0]) / pair[0]) * 100);
            ans = `${pct}%`;
            text = L(`由 ${pair[0]} 增加到 ${pair[1]}，增加了百分之幾？`, `Increased from ${pair[0]} to ${pair[1]}. Percent increase?`);
            hint = L(`(${pair[1]} - ${pair[0]}) ÷ ${pair[0]} × 100%！`, `(${pair[1]} - ${pair[0]}) ÷ ${pair[0]} × 100%!`);
            choices = makeStrChoices(ans, [`${pct + 5}%`, `${Math.max(5, pct - 5)}%`, `${pct + 10}%`, `${Math.max(5, pct - 10)}%`], optionCount);
          } else if (v === 1) {
            const pair = pick([[50,40],[80,60],[100,80],[60,45],[40,30],[100,75],[50,35],[80,72]]);
            const pct = Math.round(((pair[0] - pair[1]) / pair[0]) * 100);
            ans = `${pct}%`;
            text = L(`由 ${pair[0]} 減少到 ${pair[1]}，減少了百分之幾？`, `Decreased from ${pair[0]} to ${pair[1]}. Percent decrease?`);
            hint = L(`(${pair[0]} - ${pair[1]}) ÷ ${pair[0]} × 100%！`, `(${pair[0]} - ${pair[1]}) ÷ ${pair[0]} × 100%!`);
            choices = makeStrChoices(ans, [`${pct + 5}%`, `${Math.max(5, pct - 5)}%`, `${pct + 10}%`, `${Math.max(5, pct - 10)}%`], optionCount);
          } else {
            const disc = pick([20, 25, 50]);
            const keep = 100 - disc;
            const orig = disc === 25 ? randInt(2, 6) * 40 : randInt(2, 8) * 50;
            const sale = (orig * keep) / 100;
            ans = String(orig);
            text = L(`一件貨品減價 ${disc}% 後售 $${sale}，原價是多少元？`, `After ${disc}% off, sale price is $${sale}. Original price ($)?`);
            hint = L(`原價 × ${keep}% = ${sale}，用 ${sale} ÷ ${keep / 100}！`, `${sale} ÷ ${keep / 100} = ${orig}!`);
            choices = makeNumChoices(orig, optionCount, 20).map(String);
          }
        } else if (chosen === 'prob6') {
          const v = randInt(0, 2);
          if (v === 0) {
            const red = randInt(1, 5), blue = randInt(2, 6), green = randInt(1, 4);
            const tot = red + blue + green;
            const askRed = Math.random() < 0.5;
            const fav = askRed ? red : blue;
            ans = fmtFrac(fav, tot);
            text = L(`袋內有紅珠 ${red} 粒、藍珠 ${blue} 粒、綠珠 ${green} 粒，隨機抽 1 粒抽中${askRed ? '紅' : '藍'}珠的機率是？（最簡分數）`, `Bag has ${red} red, ${blue} blue, ${green} green marbles. P(${askRed ? 'red' : 'blue'})?`);
            hint = L(`有利結果 ${fav} ÷ 總數 ${tot}，再約簡！`, `${fav} ÷ ${tot}, then simplify!`);
            choices = makeStrChoices(ans, [fmtFrac(tot - fav, tot), fmtFrac(green, tot), fmtFrac(fav + 1, tot), fmtFrac(Math.max(1, fav - 1), tot)], optionCount);
          } else if (v === 1) {
            const ev = pick([
              { zh:'雙數', en:'an even number', fav:3 },
              { zh:'大於 4 的數', en:'a number > 4', fav:2 },
              { zh:'3 的倍數', en:'a multiple of 3', fav:2 },
              { zh:'小於 3 的數', en:'a number < 3', fav:2 },
              { zh:'質數', en:'a prime number', fav:3 }
            ]);
            ans = fmtFrac(ev.fav, 6);
            text = L(`擲一粒公平六面骰子，擲出${ev.zh}的機率是？（最簡分數）`, `Roll a fair 6-sided die. P(${ev.en})?`);
            hint = L(`符合的有 ${ev.fav} 個結果，總共 6 個！`, `${ev.fav} favorable outcomes out of 6!`);
            choices = makeStrChoices(ans, ['1/6', '1/3', '1/2', '2/3', '5/6'], optionCount);
          } else {
            const tot = pick([8, 10, 12]), fav = randInt(1, tot - 2);
            ans = fmtFrac(fav, tot);
            text = L(`轉盤平均分成 ${tot} 格，其中 ${fav} 格是金色，轉中金色的機率是？（最簡分數）`, `Spinner has ${tot} equal slices; ${fav} are gold. P(gold)?`);
            hint = L(`${fav}/${tot} 約至最簡分數！`, `Simplify ${fav}/${tot}!`);
            choices = makeStrChoices(ans, [fmtFrac(tot - fav, tot), fmtFrac(fav + 1, tot), fmtFrac(Math.max(1, fav - 1), tot), `1/${tot}`], optionCount);
          }
        } else if (chosen === 'net6') {
          const v = randInt(0, 2);
          if (v === 0) {
            const s = randInt(2, 8), sa = 6 * s * s;
            ans = String(sa);
            text = L(`正方體邊長 ${s} cm，表面積是多少 cm²？`, `Cube side ${s} cm. Total surface area (cm²)?`);
            diagram = svgCuboid(s, s, s);
            hint = L(`6 個正方形面：6 × ${s} × ${s}！`, `6 faces: 6 × ${s} × ${s}!`);
            choices = makeNumChoices(sa, optionCount, 18).map(String);
          } else if (v === 1) {
            const l = randInt(3, 8), w = randInt(2, 6), h = randInt(2, 5);
            const sa = 2 * (l * w + l * h + w * h);
            ans = String(sa);
            text = L(`長方體長 ${l}、闊 ${w}、高 ${h} cm，表面積是多少 cm²？`, `Cuboid ${l}×${w}×${h} cm. Surface area (cm²)?`);
            diagram = svgCuboid(l, w, h);
            hint = L(`2 × (${l * w} + ${l * h} + ${w * h})！`, `2 × (${l * w} + ${l * h} + ${w * h})!`);
            choices = makeNumChoices(sa, optionCount, 24).map(String);
          } else {
            const l = randInt(4, 8), w = randInt(2, 5), h = randInt(2, 5);
            const sa = l * w + 2 * (l * h + w * h);
            ans = String(sa);
            text = L(`無蓋長方體盒（長 ${l}、闊 ${w}、高 ${h} cm），外表面積是多少 cm²？`, `Open-top box ${l}×${w}×${h} cm. Surface area (cm²)?`);
            diagram = svgCuboid(l, w, h);
            hint = L(`底面 ${l * w} + 四個側面 ${2 * (l * h + w * h)}！`, `Base (${l * w}) + 4 sides (${2 * (l * h + w * h)})!`);
            choices = makeNumChoices(sa, optionCount, 20).map(String);
          }
        }
      }

      // Final safety guarantee: unique string choices containing exact ans
      const finalChoices = makeStrChoices(ans, choices, optionCount);
      return {
        text, ans: String(ans), hint, choices: finalChoices, diagram,
        topic: chosen, tag: chosen, mode: 'combat', sub,
        inputType: isNumericAnswer(ans) ? 'number' : 'choice'
      };
    }

    generate(mode = 'combat', optionCount = 4, forceTopic = null) {
      const g = this.grade;
      this.questionCount = (this.questionCount || 0) + 1;
      const useAdaptive = !forceTopic && mode !== 'puzzle' && this.topic === 'all' && (this.questionCount % 4 === 0);
      const adaptiveTopic = useAdaptive ? pickAdaptiveTopic(g, typeof saveData !== 'undefined' ? saveData.stats : null) : null;
      const baseTopic = (mode === 'puzzle' || forceTopic === 'puzzle')
        ? 'puzzle'
        : (forceTopic || adaptiveTopic || (this.topic === 'all' ? this._nextTopicFromDeck(g) : this.topic));
      let q = null;
      for (let attempt = 0; attempt < 30; attempt++) {
        if (mode === 'puzzle' || forceTopic === 'puzzle') {
          q = this._buildPuzzle(g, optionCount);
        } else {
          const chosen = (attempt >= 20 && !forceTopic && this.topic === 'all')
            ? this._nextTopicFromDeck(g)
            : baseTopic;
          q = this._buildQuestion(g, chosen, optionCount);
        }
        if (q && !q.inputType) {
          q.inputType = isNumericAnswer(q.ans) ? 'number' : 'choice';
        }
        const key = `${g}|${q.topic}|${q.text}`;
        if (!this.recentKeys.includes(key)) {
          this._pushRecent(key);
          return q;
        }
      }
      if (q) {
        if (!q.inputType) q.inputType = isNumericAnswer(q.ans) ? 'number' : 'choice';
        this._pushRecent(`${g}|${q.topic}|${q.text}`);
      }
      return q;
    }
  }
  const mathGen = new MathGenerator();

  /**
   * Generates math expression ↔ value pairs for the Memory Match altar mini-game.
   * Returns array of { pairId, left, right }.
   */
  function generateMathMatchPairs(grade = 3, count = 6) {
    const g = Math.max(2, Math.min(6, Math.round(Number(grade) || 3)));
    const pool = [];
    const seen = new Set();
    const pushPair = (left, right) => {
      const k = `${left}__${right}`;
      if (seen.has(k) || seen.has(String(left)) || seen.has(String(right))) return;
      seen.add(k); seen.add(String(left)); seen.add(String(right));
      pool.push({ pairId: `mp_${pool.length}`, left: String(left), right: String(right) });
    };

    if (g <= 2) {
      pushPair('2×5', '10');
      pushPair('3×4', '12');
      pushPair('4×6', '24');
      pushPair('15+7', '22');
      pushPair('20-6', '14');
      pushPair('1:30', L('90分', '90m'));
      pushPair('2:00', L('120分', '120m'));
      pushPair('10+9', '19');
    } else if (g === 3) {
      pushPair('3×4', '12');
      pushPair('6×7', '42');
      pushPair('24÷3', '8');
      pushPair('1/2', '0.5');
      pushPair('3:30', L('210分', '210m'));
      pushPair('1m', '100cm');
      pushPair('9×5', '45');
      pushPair('100-35', '65');
    } else if (g === 4) {
      pushPair('1/2', '0.5');
      pushPair('1/4', '0.25');
      pushPair('3/4', '0.75');
      pushPair('8×9', '72');
      pushPair('1kg', '1000g');
      pushPair('3:30', L('210分', '210m'));
      pushPair('25%', '1/4');
      pushPair('18÷2', '9');
    } else {
      pushPair('25%', '1/4');
      pushPair('50%', '0.5');
      pushPair('75%', '3/4');
      pushPair('1/5', '0.2');
      pushPair('2x=14', 'x=7');
      pushPair('3:30', L('210分', '210m'));
      pushPair('180°-60°', '120°');
      pushPair('12×8', '96');
    }

    // Also include 1–2 fresh randomized multiplication pairs for replay variety
    for (let i = 0; i < 2; i++) {
      const a = randInt(2, g <= 2 ? 6 : 9);
      const b = randInt(2, g <= 2 ? 6 : 9);
      pushPair(`${a}×${b}`, `${a * b}`);
    }

    return shuffle(pool).slice(0, Math.max(2, count)).map((p, idx) => ({
      pairId: `mp_${idx}`,
      left: p.left,
      right: p.right
    }));
  }

  /**
   * Generates a math target rule for the Star Catcher altar mini-game.
   * Returns { labelZh, labelEn, targetFn: (n)=>bool, sampleGood: [...], sampleBad: [...] }.
   */
  function generateCatcherRule(grade = 3) {
    const g = Math.max(2, Math.min(6, Math.round(Number(grade) || 3)));
    const rules = [];

    if (g <= 2) {
      rules.push({
        labelZh: '只接「2 的倍數（雙數）」！',
        labelEn: 'Catch EVEN numbers (×2)!',
        targetFn: (n) => Number.isFinite(n) && n % 2 === 0,
        sampleGood: [2, 4, 6, 8, 10, 12, 14],
        sampleBad: [1, 3, 5, 7, 9, 11, 13]
      });
      const x = randInt(2, 6);
      const make = 10 - x;
      rules.push({
        labelZh: `只接和 ${x} 加起來等於 10 的數！`,
        labelEn: `Catch numbers that make 10 with ${x}!`,
        targetFn: (n) => n === make,
        sampleGood: [make, make, make, make],
        sampleBad: [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(v => v !== make)
      });
    } else if (g <= 4) {
      const m = pick([3, 4, 5]);
      rules.push({
        labelZh: `只接「${m} 的倍數」！`,
        labelEn: `Catch multiples of ${m}!`,
        targetFn: (n) => Number.isFinite(n) && n > 0 && n % m === 0,
        sampleGood: [1, 2, 3, 4, 5, 6].map(k => k * m),
        sampleBad: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 17].filter(v => v % m !== 0).slice(0, 7)
      });
      rules.push({
        labelZh: '只接「雙數」！',
        labelEn: 'Catch EVEN numbers!',
        targetFn: (n) => Number.isFinite(n) && n % 2 === 0,
        sampleGood: [4, 6, 8, 10, 12, 16, 18],
        sampleBad: [3, 5, 7, 9, 11, 13, 15]
      });
    } else {
      rules.push({
        labelZh: '只接「質數」！',
        labelEn: 'Catch PRIME numbers!',
        targetFn: (n) => isPrime(n),
        sampleGood: [2, 3, 5, 7, 11, 13, 17, 19],
        sampleBad: [4, 6, 8, 9, 10, 12, 14, 15]
      });
      const m = pick([3, 6, 7]);
      rules.push({
        labelZh: `只接「${m} 的倍數」！`,
        labelEn: `Catch multiples of ${m}!`,
        targetFn: (n) => Number.isFinite(n) && n > 0 && n % m === 0,
        sampleGood: [1, 2, 3, 4, 5, 6].map(k => k * m),
        sampleBad: [2, 4, 5, 8, 9, 10, 11, 13, 16, 17, 19, 20].filter(v => v % m !== 0).slice(0, 7)
      });
    }

    return pick(rules);
  }
