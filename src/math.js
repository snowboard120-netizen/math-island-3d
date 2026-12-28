  // =========================================================================
  // 4. BILINGUAL P2–P6 MATH GENERATOR + SVG DIAGRAMS
  // =========================================================================
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const shuffle = (arr) => { const a=arr.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };

  const GRADE_TOPICS = {
    2: [{id:'all',zh:'全部小二課題',en:'All P2 Topics'},{id:'addsub',zh:'兩位數加減',en:'2-Digit Add/Sub'},{id:'mul2',zh:'基礎乘法',en:'Multiplication'},{id:'ops',zh:'運算符號/比大小',en:'Operators/Compare'}],
    3: [{id:'all',zh:'全部小三課題',en:'All P3 Topics'},{id:'addsub3',zh:'三位數加減',en:'3-Digit Add/Sub'},{id:'muldiv3',zh:'乘除法與餘數',en:'Mul/Div/Remainder'},{id:'frac3',zh:'同分母分數',en:'Like Fractions'},{id:'perim3',zh:'長方形周界',en:'Perimeter'}],
    4: [{id:'all',zh:'全部小四課題',en:'All P4 Topics'},{id:'mixed4',zh:'四則混合運算',en:'Mixed Ops'},{id:'factor4',zh:'最大公因數',en:'Factors & HCF'},{id:'area4',zh:'長方形面積',en:'Rectangle Area'},{id:'dec4',zh:'小數加減',en:'Decimals Add/Sub'}],
    5: [{id:'all',zh:'全部小五課題',en:'All P5 Topics'},{id:'frac5',zh:'異分母分數',en:'Unlike Fractions'},{id:'dec5',zh:'小數乘法',en:'Decimal Mul'},{id:'area5',zh:'三角形面積',en:'Triangle Area'},{id:'alg5',zh:'簡易方程',en:'Simple Equations'}],
    6: [{id:'all',zh:'全部小六課題',en:'All P6 Topics'},{id:'pct6',zh:'百分數與折扣',en:'Percentages'},{id:'avg6',zh:'平均數',en:'Averages'},{id:'speed6',zh:'速率',en:'Speed'},{id:'alg6',zh:'兩步方程',en:'2-Step Equations'}]
  };

  function makeNumChoices(ans, count=4, spread=8) {
    const set = new Set([ans]);
    for (const c of shuffle([ans+1,ans-1,ans+2,ans-2,ans+10,ans-10,ans*2])) { if (set.size>=count) break; if (c>0 && c!==ans) set.add(c); }
    while (set.size < count) { const cand=Math.max(1, ans+randInt(-spread,spread)); if(cand!==ans) set.add(cand); }
    return shuffle([...set]);
  }
  function makeStrChoices(ansStr, dists) { const set=new Set([ansStr]); for(const d of shuffle(dists)){if(set.size>=4)break;if(d!==ansStr)set.add(d);} return shuffle([...set]); }
  function svgRect(w,h){return `<svg width="136" height="74" viewBox="0 0 136 74"><rect x="14" y="12" width="76" height="44" fill="#38bdf8" fill-opacity="0.3" stroke="#fde047" stroke-width="2.5" rx="4"/><text x="52" y="68" fill="#fef08a" font-size="12" font-weight="bold" text-anchor="middle">${w}</text><text x="96" y="38" fill="#7dd3fc" font-size="12" font-weight="bold">${h}</text></svg>`;}
  function svgTriangle(b,h){return `<svg width="142" height="74" viewBox="0 0 142 74"><polygon points="16,58 92,58 58,12" fill="#a855f7" fill-opacity="0.3" stroke="#fde047" stroke-width="2.5"/><line x1="58" y1="12" x2="58" y2="58" stroke="#7dd3fc" stroke-width="2" stroke-dasharray="3,3"/><text x="54" y="70" fill="#fef08a" font-size="11" font-weight="bold" text-anchor="middle">${L(`底 ${b}cm`,`Base ${b}cm`)}</text><text x="66" y="38" fill="#7dd3fc" font-size="11" font-weight="bold">${L(`高 ${h}cm`,`H ${h}cm`)}</text></svg>`;}

  class MathGenerator {
    constructor() { this.grade = saveData.grade || 3; this.topic = 'all'; this.streak = 0; }
    getBulletTimeSeconds() { return Math.max(16, 30 - (this.grade - 2) * 2); }
    generate(mode='combat', optionCount=4) {
      const g = this.grade, topics = GRADE_TOPICS[g].filter(t=>t.id!=='all');
      const chosen = (this.topic==='all'||mode==='puzzle') ? topics[randInt(0,topics.length-1)].id : this.topic;
      let text='', ans='', hint='', choices=[], diagram='';

      if (mode === 'puzzle') {
        const a=randInt(10,20+g*8), b=randInt(6,15+g*4); ans=String(b); text=`${a} + ? = ${a+b}`;
        hint=L(`試下用 ${a+b} 減去 ${a}！`,`Try ${a+b} minus ${a}!`);
        return { text, ans, hint, choices: makeNumChoices(b, optionCount).map(String), diagram:'', topic:chosen };
      }
      if (g===2) {
        if (chosen==='addsub') { const a=randInt(14,48),b=randInt(8,35); if(Math.random()<0.5){ans=String(a+b);text=`${a} + ${b} = ?`;hint=L(`先加個位 ${a%10}+${b%10}！`,`Add ones (${a%10}+${b%10}) first!`);choices=makeNumChoices(a+b).map(String);} else {const big=Math.max(a,b)+12,sm=Math.min(a,b);ans=String(big-sm);text=`${big} - ${sm} = ?`;hint=L(`由 ${big} 減去 ${sm}！`,`Subtract ${sm} from ${big}!`);choices=makeNumChoices(big-sm).map(String);} }
        else if (chosen==='mul2') { const a=randInt(2,6),b=randInt(2,9); ans=String(a*b); text=`${a} × ${b} = ?`; hint=L(`${a} 個 ${b} 相加！`,`${a} groups of ${b}!`); choices=makeNumChoices(a*b).map(String); }
        else { const a=randInt(3,8),b=randInt(2,7); text=`${a} [ ? ] ${b} = ${a*b}`; ans='×'; hint=L(`試下用乘號 ×！`,`Try multiplication (×)!`); choices=shuffle(['+','-','×','÷']); }
      } else if (g===3) {
        if (chosen==='addsub3') { const a=randInt(120,480),b=randInt(110,350); ans=String(a+b); text=`${a} + ${b} = ?`; hint=L(`先加百位再加十位個位！`,`Add hundreds, tens, then ones!`); choices=makeNumChoices(a+b,4,25).map(String); }
        else if (chosen==='muldiv3') { const q=randInt(4,9),d=randInt(3,8),r=randInt(1,d-1),tot=q*d+r; ans=String(r); text=L(`${tot} ÷ ${d} = ${q} ⋯ 餘數 ?`,`${tot} ÷ ${d} = ${q} R ?`); hint=L(`${d}×${q}=${d*q}，用 ${tot} 減去佢！`,`${d}×${q}=${d*q}; subtract from ${tot}!`); choices=makeNumChoices(r,4,4).map(String); }
        else if (chosen==='frac3') { const den=randInt(5,9),n1=randInt(1,den-3),n2=randInt(1,den-n1); ans=`${n1+n2}/${den}`; text=`${n1}/${den} + ${n2}/${den} = ?`; hint=L(`分母不變，分子 ${n1}+${n2}！`,`Keep ${den}, add ${n1}+${n2}!`); choices=makeStrChoices(ans,[`${n1+n2}/${den*2}`,`${n1+n2+1}/${den}`,`${Math.max(1,n1+n2-1)}/${den}`,`${n1}/${den}`]); }
        else { const w=randInt(4,12),h=randInt(3,9),p=(w+h)*2; ans=String(p); text=L(`長方形周界是多少 cm？`,`Find the perimeter (cm):`); diagram=svgRect(`${w}cm`,`${h}cm`); hint=L(`周界 = (${w}+${h}) × 2！`,`Perimeter = (${w}+${h}) × 2!`); choices=makeNumChoices(p,4,8).map(String); }
      } else if (g===4) {
        if (chosen==='mixed4') { const a=randInt(4,12),b=randInt(3,8),c=randInt(2,6); ans=String(a+b*c); text=`${a} + ${b} × ${c} = ?`; hint=L(`先乘除後加減！先計 ${b}×${c}=${b*c}！`,`Multiply first: ${b}×${c}=${b*c}!`); choices=makeNumChoices(a+b*c,4,12).map(String); }
        else if (chosen==='factor4') { const ps=[[12,18,6,[4,5,9]],[16,24,8,[6,12,5]],[15,25,5,[3,10,15]],[18,27,9,[6,12,4]]]; const p=ps[randInt(0,ps.length-1)]; ans=String(p[2]); text=L(`${p[0]} 和 ${p[1]} 的最大公因數是？`,`HCF of ${p[0]} and ${p[1]}?`); hint=L(`同時整除 ${p[0]} 同 ${p[1]} 嘅最大數！`,`Largest number dividing both ${p[0]} & ${p[1]}!`); choices=makeStrChoices(ans,p[3].map(String)); }
        else if (chosen==='area4') { const w=randInt(5,14),h=randInt(4,10); ans=String(w*h); text=L(`長方形面積是多少 cm²？`,`Find the area (cm²):`); diagram=svgRect(`${w}cm`,`${h}cm`); hint=L(`面積 = ${w} × ${h}！`,`Area = ${w} × ${h}!`); choices=makeNumChoices(w*h,4,14).map(String); }
        else { const a=randInt(12,45)/10,b=randInt(11,35)/10,res=(a+b).toFixed(1); ans=res; text=`${a.toFixed(1)} + ${b.toFixed(1)} = ?`; hint=L(`小數點對齊相加！`,`Align decimal points and add!`); choices=makeStrChoices(res,[(a+b+0.2).toFixed(1),(a+b-0.1).toFixed(1),(a+b+1).toFixed(1),(a+b-0.5).toFixed(1)]); }
      } else if (g===5) {
        if (chosen==='frac5') { const ps=[[1,2,1,3,5,6],[1,2,1,4,3,4],[1,3,1,6,1,2],[2,3,1,6,5,6],[1,4,1,8,3,8]]; const p=ps[randInt(0,ps.length-1)]; ans=`${p[4]}/${p[5]}`; text=`${p[0]}/${p[1]} + ${p[2]}/${p[3]} = ?`; hint=L(`先通分母再相加！`,`Find a common denominator first!`); choices=makeStrChoices(ans,[`${p[0]+p[2]}/${p[1]+p[3]}`,`1/${p[5]}`,`${Math.min(p[5]-1,p[4]+1)}/${p[5]}`,`2/${p[5]}`]); }
        else if (chosen==='dec5') { const a=randInt(12,35)/10,b=randInt(2,6),res=(a*b).toFixed(1); ans=res; text=`${a.toFixed(1)} × ${b} = ?`; hint=L(`先計 ${Math.round(a*10)}×${b} 再放小數點！`,`Compute ${Math.round(a*10)}×${b} then place 1 decimal!`); choices=makeStrChoices(res,[(a*b+1).toFixed(1),(a*b-0.2).toFixed(1),(a*b*10).toFixed(1),(a*b+0.4).toFixed(1)]); }
        else if (chosen==='area5') { const base=randInt(4,12)*2,height=randInt(3,9),area=(base*height)/2; ans=String(area); text=L(`三角形面積是多少 cm²？`,`Find triangle area (cm²):`); diagram=svgTriangle(base,height); hint=L(`面積 = ${base} × ${height} ÷ 2！`,`Area = ${base} × ${height} ÷ 2!`); choices=makeNumChoices(area,4,12).map(String); }
        else { const k=randInt(2,6),x=randInt(3,10),add=randInt(4,15),tot=k*x+add; ans=String(x); text=L(`${k}x + ${add} = ${tot}，x = ?`,`${k}x + ${add} = ${tot},  x = ?`); hint=L(`先計 ${tot}-${add}=${tot-add}，再除以 ${k}！`,`Compute ${tot}-${add}=${tot-add}, then divide by ${k}!`); choices=makeNumChoices(x,4,5).map(String); }
      } else {
        if (chosen==='pct6') { const price=randInt(4,12)*20,disc=[8,7,9,5][randInt(0,3)],res=price*disc/10,off=(10-disc)*10; ans=String(res); text=L(`藥水原價 $${price}，${disc} 折後售幾元？`,`Potion is $${price} at ${off}% off. Sale price?`); hint=L(`原價 × ${disc*10}%！`,`Pay ${disc*10}% of $${price}!`); choices=makeNumChoices(res,4,20).map(String); }
        else if (chosen==='avg6') { const avg=randInt(12,25),d1=randInt(2,6),d2=randInt(1,5),nums=[avg-d1,avg+d1-d2,avg+d2]; ans=String(avg); text=L(`${nums[0]}、${nums[1]}、${nums[2]} 的平均數是？`,`Average of ${nums[0]}, ${nums[1]}, ${nums[2]}?`); hint=L(`總和 (${nums[0]+nums[1]+nums[2]}) ÷ 3！`,`Sum (${nums[0]+nums[1]+nums[2]}) ÷ 3!`); choices=makeNumChoices(avg,4,6).map(String); }
        else if (chosen==='speed6') { const spd=randInt(4,9)*10,hr=randInt(2,5),dist=spd*hr; ans=String(spd); text=L(`${hr} 小時行了 ${dist} km，速率是多少 km/h？`,`Travels ${dist} km in ${hr} hrs. Speed (km/h)?`); hint=L(`速率 = ${dist} ÷ ${hr}！`,`Speed = ${dist} ÷ ${hr}!`); choices=makeNumChoices(spd,4,20).map(String); }
        else { const k=randInt(3,8),x=randInt(4,12),sub=randInt(3,10),res=k*x-sub; ans=String(x); text=L(`${k}y - ${sub} = ${res}，y = ?`,`${k}y - ${sub} = ${res},  y = ?`); hint=L(`${res}+${sub}=${res+sub}，再除以 ${k}！`,`Add ${sub} (= ${res+sub}), then divide by ${k}!`); choices=makeNumChoices(x,4,5).map(String); }
      }
      return { text, ans, hint, choices, diagram, topic: chosen };
    }
  }
  const mathGen = new MathGenerator();

