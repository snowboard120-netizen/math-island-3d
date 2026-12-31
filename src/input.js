  // =========================================================================
  // 11. INPUTS
  // =========================================================================
  const keys = {}; const joy = { active:false, pointerId:null, vx:0, vz:0 };
  const joyZone=document.getElementById('joy-zone'), joyBase=document.getElementById('joystick-base'), joyKnob=document.getElementById('joystick-knob');
  let joyPointerId=null, joyOriginX=0, joyOriginY=0, joyBaseW=200;
  function updateJoy(e){
    let dx=e.clientX-joyOriginX, dy=e.clientY-joyOriginY;
    const mR=joyBaseW*0.31, d=Math.hypot(dx,dy);
    if(d>mR){dx=(dx/d)*mR;dy=(dy/d)*mR;}
    joyKnob.style.transform=`translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    const clampedD=Math.min(d,mR), norm=mR>0?clampedD/mR:0;
    if(norm<0.14){joy.vx=0;joy.vz=0;}
    else{
      const scaled=Math.pow((norm-0.14)/0.86,1.3);
      joy.vx=(dx/clampedD)*scaled;
      joy.vz=(dy/clampedD)*scaled;
    }
    state.player.targetPos=null;
  }
  function resetJoy(e){
    if(joyPointerId===null||(e&&e.pointerId!==joyPointerId))return;
    joy.active=false;joy.pointerId=null;joyPointerId=null;joy.vx=0;joy.vz=0;
    joyKnob.style.transform='translate(-50%,-50%)';
    joyBase.classList.remove('dragging');
    joyBase.style.left='';joyBase.style.top='';joyBase.style.bottom='';
  }
  if(joyZone&&joyBase){
    joyZone.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse'||!state.started||state.activeEncounter||uiDlgBox.classList.contains('show'))return;
      e.preventDefault();e.stopPropagation();
      if(joyPointerId!==null)return;
      joyPointerId=e.pointerId;joy.active=true;joy.pointerId=e.pointerId;
      joyOriginX=e.clientX;joyOriginY=e.clientY;
      const zr=joyZone.getBoundingClientRect(), br=joyBase.getBoundingClientRect();
      joyBaseW=br.width||200;
      const baseH=br.height||200;
      const left=Math.max(0,Math.min(zr.width-joyBaseW, joyOriginX-zr.left-joyBaseW/2));
      const top=Math.max(0,Math.min(zr.height-baseH, joyOriginY-zr.top-baseH/2));
      joyBase.style.left=`${left}px`;
      joyBase.style.top=`${top}px`;
      joyBase.style.bottom='auto';
      joyBase.classList.add('dragging');
      joyKnob.style.transform='translate(-50%,-50%)';
      if(joyZone.setPointerCapture)try{joyZone.setPointerCapture(e.pointerId);}catch(_){}
      updateJoy(e);
    });
  }
  window.addEventListener('pointermove',e=>{if(joyPointerId!==null&&e.pointerId===joyPointerId)updateJoy(e);});
  window.addEventListener('pointerup',resetJoy);
  window.addEventListener('pointercancel',resetJoy);
  document.getElementById('btn-jump').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();state.player.jumpBufTimer=0.16;});

  let dashHoldStart=0, dashHolding=false;
  const btnDash=document.getElementById('btn-dash'), dashFill=document.getElementById('dash-hold-fill');
  btnDash.addEventListener('pointerdown',()=>{dashHolding=true;dashHoldStart=performance.now();});
  const stopDashHold=()=>{if(dashHolding&&(performance.now()-dashHoldStart)<1500)showFairyHint(L('🔒 家長保護鎖：請長按 1.5 秒開啟！','🔒 Parent Lock: Hold for 1.5s to open!'),2.6);dashHolding=false;dashHoldStart=0;dashFill.style.width='0%';};
  btnDash.addEventListener('pointerup',stopDashHold); btnDash.addEventListener('pointerleave',()=>{dashHolding=false;dashHoldStart=0;dashFill.style.width='0%';});

  let ptrDown=false, ptrId=null, ptrMoved=false, downX=0, downY=0;
  canvas.addEventListener('pointerdown',e=>{if(joy.active&&e.pointerId===joy.pointerId)return;ptrDown=true;ptrId=e.pointerId;ptrMoved=false;downX=e.clientX;downY=e.clientY;});
  window.addEventListener('pointermove',e=>{if(!ptrDown||e.pointerId!==ptrId)return;if(Math.hypot(e.clientX-downX,e.clientY-downY)>6)ptrMoved=true;if(ptrMoved){state.camYaw-=(e.clientX-downX)*0.0055;state.camPitch=Math.max(0.2,Math.min(0.92,state.camPitch+(e.clientY-downY)*0.004));downX=e.clientX;downY=e.clientY;}});
  window.addEventListener('pointerup',e=>{if(e.pointerId!==ptrId)return;if(ptrDown&&!ptrMoved&&e.target===canvas&&state.started&&!state.activeEncounter&&!state.victory&&!uiDlgBox.classList.contains('show')){const rect=canvas.getBoundingClientRect(),ndcX=((e.clientX-rect.left)/rect.width)*2-1,ndcY=1-((e.clientY-rect.top)/rect.height)*2,invVP=invertMat4(vpMat);if(invVP){const pN=unproject(invVP,ndcX,ndcY,-1),pF=unproject(invVP,ndcX,ndcY,1),dy=pF[1]-pN[1];if(Math.abs(dy)>0.001){const planeY=state.player.y;const t=(planeY-pN[1])/dy;if(t>0&&t<120){const wx=pN[0]+(pF[0]-pN[0])*t,wz=pN[2]+(pF[2]-pN[2])*t;state.player.targetPos={x:wx,z:wz};spawnParticles(wx,planeY+0.15,wz,[0.4,0.95,1],5,1.6);}}}}ptrDown=false;ptrId=null;});
  function unproject(inv,x,y,z){const w=inv[3]*x+inv[7]*y+inv[11]*z+inv[15];return[(inv[0]*x+inv[4]*y+inv[8]*z+inv[12])/w,(inv[1]*x+inv[5]*y+inv[9]*z+inv[13])/w,(inv[2]*x+inv[6]*y+inv[10]*z+inv[14])/w];}
  function invertMat4(m){const inv=new Float32Array(16);inv[0]=m[5]*m[10]*m[15]-m[5]*m[11]*m[14]-m[9]*m[6]*m[15]+m[9]*m[7]*m[14]+m[13]*m[6]*m[11]-m[13]*m[7]*m[10];inv[4]=-m[4]*m[10]*m[15]+m[4]*m[11]*m[14]+m[8]*m[6]*m[15]-m[8]*m[7]*m[14]-m[12]*m[6]*m[11]+m[12]*m[7]*m[10];inv[8]=m[4]*m[9]*m[15]-m[4]*m[11]*m[13]-m[8]*m[5]*m[15]+m[8]*m[7]*m[13]+m[12]*m[5]*m[11]-m[12]*m[7]*m[9];inv[12]=-m[4]*m[9]*m[14]+m[4]*m[10]*m[13]+m[8]*m[5]*m[14]-m[8]*m[6]*m[13]-m[12]*m[5]*m[10]+m[12]*m[6]*m[9];inv[1]=-m[1]*m[10]*m[15]+m[1]*m[11]*m[14]+m[9]*m[2]*m[15]-m[9]*m[3]*m[14]-m[13]*m[2]*m[11]+m[13]*m[3]*m[10];inv[5]=m[0]*m[10]*m[15]-m[0]*m[11]*m[14]-m[8]*m[2]*m[15]+m[8]*m[3]*m[14]+m[12]*m[2]*m[11]-m[12]*m[3]*m[10];inv[9]=-m[0]*m[9]*m[15]+m[0]*m[11]*m[13]+m[8]*m[1]*m[15]-m[8]*m[3]*m[13]-m[12]*m[1]*m[11]+m[12]*m[3]*m[9];inv[13]=m[0]*m[9]*m[14]-m[0]*m[10]*m[13]-m[8]*m[1]*m[14]+m[8]*m[2]*m[13]+m[12]*m[1]*m[10]-m[12]*m[2]*m[9];inv[2]=m[1]*m[6]*m[15]-m[1]*m[7]*m[14]-m[5]*m[2]*m[15]+m[5]*m[3]*m[14]+m[13]*m[2]*m[7]-m[13]*m[3]*m[6];inv[6]=-m[0]*m[6]*m[15]+m[0]*m[7]*m[14]+m[4]*m[2]*m[15]-m[4]*m[3]*m[14]-m[12]*m[2]*m[7]+m[12]*m[3]*m[6];inv[10]=m[0]*m[5]*m[15]-m[0]*m[7]*m[13]-m[4]*m[1]*m[15]+m[4]*m[3]*m[13]+m[12]*m[1]*m[7]-m[12]*m[3]*m[5];inv[14]=-m[0]*m[5]*m[14]+m[0]*m[6]*m[13]+m[4]*m[1]*m[14]-m[4]*m[2]*m[13]-m[12]*m[1]*m[6]+m[12]*m[2]*m[5];inv[3]=-m[1]*m[6]*m[11]+m[1]*m[7]*m[10]+m[5]*m[2]*m[11]-m[5]*m[3]*m[10]-m[9]*m[2]*m[7]+m[9]*m[3]*m[6];inv[7]=m[0]*m[6]*m[11]-m[0]*m[7]*m[10]-m[4]*m[2]*m[11]+m[4]*m[3]*m[10]+m[8]*m[2]*m[7]-m[8]*m[3]*m[6];inv[11]=-m[0]*m[5]*m[11]+m[0]*m[7]*m[9]+m[4]*m[1]*m[11]-m[4]*m[3]*m[9]-m[8]*m[1]*m[7]+m[8]*m[3]*m[5];inv[15]=m[0]*m[5]*m[10]-m[0]*m[6]*m[9]-m[4]*m[1]*m[10]+m[4]*m[2]*m[9]+m[8]*m[1]*m[6]-m[8]*m[2]*m[5];let det=m[0]*inv[0]+m[1]*inv[4]+m[2]*inv[8]+m[3]*inv[12];if(Math.abs(det)<1e-6)return null;det=1/det;for(let i=0;i<16;i++)inv[i]*=det;return inv;}

  window.addEventListener('touchstart', () => { state.lastInputTouch = true; }, { passive: true });
  window.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || e.pointerType === 'pen') state.lastInputTouch = true; else if (e.pointerType === 'mouse') state.lastInputTouch = false; }, { passive: true });

  window.addEventListener('keydown', e => {
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    state.lastInputTouch = false;
    keys[e.code]=true;
    if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) state.player.targetPos=null;
    if(e.code==='Space'){state.player.jumpBufTimer=0.16;if(state.started)e.preventDefault();}
    if(uiDlgBox.classList.contains('show')&&(e.code==='Space'||e.code==='Enter')){advanceDialogue();return;}
    if(state.activeEncounter){
      const enc = state.activeEncounter;
      if(e.code==='Escape'){closeCombatUI();return;}
      if(enc.useNumpad && typeof handleNumpadKey==='function'){
        if(e.key>='0'&&e.key<='9'){e.preventDefault();handleNumpadKey(e.key);return;}
        if(e.key==='.'){e.preventDefault();handleNumpadKey('.');return;}
        if(e.code==='Backspace'){e.preventDefault();handleNumpadKey('back');return;}
        if(e.code==='Enter'){e.preventDefault();handleNumpadKey('submit');return;}
        return;
      }
      if(performance.now() < (enc.lockUntil || 0)) return;
      const idx=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);
      if(idx>=0&&enc.eq.choices[idx]!==undefined)submitEncounterAnswer(enc.eq.choices[idx]);
    }
    else if(e.code==='KeyF'||e.code==='Enter') triggerNearestInteract();
  });
  window.addEventListener('keyup', e => { keys[e.code]=false; });

  const hudMenuDrawer=document.getElementById('hud-menu-drawer'), btnMenuToggle=document.getElementById('btn-menu-toggle');
  function setMenuDrawerOpen(open){
    if(!hudMenuDrawer||!btnMenuToggle)return;
    hudMenuDrawer.classList.toggle('hidden',!open);
    btnMenuToggle.setAttribute('aria-expanded',open?'true':'false');
    btnMenuToggle.textContent=isEN()?'☰ Menu':'☰ 選單';
  }
  if(btnMenuToggle){
    btnMenuToggle.onclick=(e)=>{e.stopPropagation();sfx.select();setMenuDrawerOpen(hudMenuDrawer.classList.contains('hidden'));};
  }
  document.addEventListener('pointerdown',e=>{
    if(!hudMenuDrawer||hudMenuDrawer.classList.contains('hidden'))return;
    if(hudMenuDrawer.contains(e.target)||(btnMenuToggle&&btnMenuToggle.contains(e.target)))return;
    setMenuDrawerOpen(false);
  });

  document.getElementById('btn-lang').onclick = () => {
    saveData.lang=isEN()?'zh':'en';
    if(typeof accountStore!=='undefined'&&accountStore&&accountStore.prefs){accountStore.prefs.lang=saveData.lang;if(typeof persistPrefs==='function')persistPrefs();}
    persistSave(); applyLanguageUI();
    if(btnMenuToggle) btnMenuToggle.textContent=isEN()?'☰ Menu':'☰ 選單';
    if(!modalOverlay.classList.contains('hidden')&&!state.started) showStartModal();
    showFairyHint(L('已切換至繁體中文！','Switched to English!'),2.4);
  };
  document.getElementById('map-select').addEventListener('change', e => { setMenuDrawerOpen(false); initWorld(e.target.value, false); });
  document.getElementById('grade-select').addEventListener('change', e => { mathGen.grade=parseInt(e.target.value,10); saveData.grade=mathGen.grade; persistSave(); applyLanguageUI(); });
  document.getElementById('topic-select').addEventListener('change', e => { mathGen.topic=e.target.value; state.monsters.forEach(m=>{if(m.alive)m.eq=mathGen.generate('combat',4);}); state.boss.eq=mathGen.generate('combat',4); });
  document.getElementById('btn-sound').onclick = () => {
    sfx.enabled=!sfx.enabled;
    if(typeof accountStore!=='undefined'&&accountStore&&accountStore.prefs){
      accountStore.prefs.soundMuted=!sfx.enabled;
      if(typeof persistPrefs==='function') persistPrefs();
    }
    applyLanguageUI();
  };
  document.getElementById('btn-shop').onclick = () => { setMenuDrawerOpen(false); showShopModal(); };
  document.getElementById('btn-book').onclick = () => { setMenuDrawerOpen(false); showSpellbookModal('badges'); };
  document.getElementById('btn-reset').onclick = () => { setMenuDrawerOpen(false); closeModal(); initWorld(state.worldId, false); };
  const btnBgmEl = document.getElementById('btn-bgm-toggle');
  if (btnBgmEl) {
    btnBgmEl.onclick = () => {
      const next = !(typeof saveData !== 'undefined' && saveData.bgmEnabled !== false);
      if (typeof saveData !== 'undefined') saveData.bgmEnabled = next;
      if (typeof sfx !== 'undefined' && typeof sfx.setBgmEnabled === 'function') sfx.setBgmEnabled(next);
      else if (typeof sfx !== 'undefined') sfx.bgmEnabled = next;
      btnBgmEl.textContent = next ? '🎵 BGM' : L('🔇 靜音', '🔇 Muted');
      btnBgmEl.classList.toggle('active', next);
      if (typeof persistSave === 'function') persistSave();
      showFairyHint(next ? L('🎵 背景音樂已開啟！', '🎵 Background Music ON!') : L('🔇 背景音樂已關閉', '🔇 Background Music OFF'), 2.2);
    };
  }
  const btnZenEl = document.getElementById('btn-zen-toggle');
  if (btnZenEl) {
    btnZenEl.onclick = () => {
      const next = !(typeof saveData !== 'undefined' && saveData.zenMode);
      if (typeof saveData !== 'undefined') saveData.zenMode = next;
      btnZenEl.textContent = next ? L('🐢 悠閒：開', '🐢 Zen: ON') : L('🐢 悠閒', '🐢 Zen');
      btnZenEl.classList.toggle('active', next);
      if (typeof persistSave === 'function') persistSave();
      if (typeof updateHUD === 'function') updateHUD();
      showFairyHint(next ? L('🐢 悠閒無計時模式已開啟！慢慢諗唔使急～', '🐢 Zen Mode ON! Take your time with no timer!') : L('⏱️ 已恢復計時挑戰模式！', '⏱️ Timed challenge mode restored!'), 2.8);
    };
  }
  const btnDailyPill = document.getElementById('btn-daily-pill');
  if (btnDailyPill) {
    btnDailyPill.onclick = () => { setMenuDrawerOpen(false); sfx.select(); showSpellbookModal('daily'); };
  }
  const btnJoyEl = document.getElementById('btn-joy-toggle');
  if (btnJoyEl) {
    btnJoyEl.onclick = () => {
      const on = document.body.classList.toggle('show-touch-controls');
      btnJoyEl.classList.toggle('active', on);
      showFairyHint(on ? L('🕹️ 已顯示觸控搖桿', '🕹️ Touch joystick shown') : L('🕹️ 已隱藏觸控搖桿', '🕹️ Touch joystick hidden'), 2.0);
    };
  }
  const btnHomeEl = document.getElementById('btn-home');
  if (btnHomeEl) btnHomeEl.addEventListener('click', () => setMenuDrawerOpen(false));

  let nearestAction = null;
  if (uiActionPrompt) {
    uiActionPrompt.onclick = () => triggerNearestInteract();
    uiActionPrompt.addEventListener('touchstart', e => { e.preventDefault(); state.lastInputTouch = true; triggerNearestInteract(); }, { passive: false });
  }
  function triggerNearestInteract() {
    if (!nearestAction||state.activeEncounter||!state.started||uiDlgBox.classList.contains('show')) return;
    if (nearestAction.type==='npc') {
      const npc = nearestAction.target;
      npc.talked = true;
      npc.waveTimer = 1.6;
      if (typeof sfx.crystal === 'function') sfx.crystal();
      else sfx.select();
      spawnParticles(npc.x, (npc.y||0)+1.8, npc.z, [1,0.92,0.45], 12, 3.6);
      awardBadge('social_butterfly');
      if (npc.lines && npc.lines.length) playDialogue(npc.lines);
      else playDialogue([{ avatar: npc.avatar||'😊', nameZh: npc.nameZh||'島上夥伴', nameEn: npc.nameEn||'Island Friend', zh:`你好，${getPlayerName()}！祝你闖關順利！`, en:`Hi ${getPlayerName()}! Wishing you a great adventure!` }]);
    }
    else if (nearestAction.type==='monster') startEncounter('monster', nearestAction.target);
    else if (nearestAction.type==='lock') {
      if (state.worldId==='clockwork' && typeof sfx.gear === 'function') sfx.gear();
      else if (typeof sfx.crystal === 'function') sfx.crystal();
      startEncounter('lock', nearestAction.target);
    }
    else if (nearestAction.type==='sprint') {
      if (typeof sfx.portal === 'function') sfx.portal();
      startStarlightSprint();
    }
    else if (nearestAction.type==='boss') {
      if (typeof sfx.portal === 'function') sfx.portal();
      startEncounter('boss', null);
    }
    else if (nearestAction.type==='chest') {
      const c = nearestAction.target;
      c.opened = true;
      if (!saveData.claimedChests || typeof saveData.claimedChests !== 'object') saveData.claimedChests = {};
      const cKey = `${state.worldId}_${c.id}`;
      const isFirst = !saveData.claimedChests[cKey];
      if (isFirst) { saveData.claimedChests[cKey] = true; saveData.gems++; saveData.coins += 20; }
      else { saveData.coins += 6; }
      if (state.hearts < state.maxHearts) state.hearts++;
      persistSave();
      if (typeof sfx.crystal === 'function') sfx.crystal(); else sfx.unlock();
      spawnParticles(c.x, c.y + 0.8, c.z, isFirst ? [1, 0.88, 0.2] : [0.7, 0.85, 1], isFirst ? 22 : 12, 5.5);
      spawnWorldPop(c.x, c.y + 1.6, c.z, isFirst ? L('💎 獲得寶石！ +20 🪙', '💎 Gem Found! +20 🪙') : L('🪙 已開過寶箱 +6 🪙', '🪙 Replayed Chest +6 🪙'), '#fef08a');
      updateHUD();
    }
    else if (nearestAction.type==='altar') { if(nearestAction.target.id==='mem') startMemoryMiniGame(nearestAction.target); else startCatcherMiniGame(nearestAction.target); }
    else if (nearestAction.type==='weightOrb') {
      const orb = nearestAction.target, b = state.balance;
      if (!b.solved) {
        b.current += orb.val;
        b.placed.push({ val: orb.val, color: orb.color });
        sfx.tone(420 + Math.min(600, b.current * 18), 0.16, 'triangle', 0.14);
        spawnParticles(orb.x, 1.0, orb.z, orb.color, 12, 4.2);
        spawnWorldPop(orb.x, 2.2, orb.z, `+${orb.val}`, '#fde047');
        if (b.current === b.target) {
          b.solved = true; state.stageUnlocked = true; saveData.coins += 30; saveData.daily.puzzles++;
          persistSave(); sfx.unlock(); addCameraKick(0.45);
          spawnParticles(0, 3.0, -9.8, [1,0.9,0.25], 36, 7.0);
          spawnWorldPop(0, 4.6, -9.8, L('⚖️ 天平平衡！星光彩虹橋升起 +30 🪙', '⚖️ Balanced! Star Bridge Raised +30 🪙'), '#fef08a');
          showFairyHint(L('太棒了！過彩虹橋挑戰「平衡星神」吧！', 'Balanced! Cross the Rainbow Star Bridge to face Equilibrium Astral!'), 5.0);
          updateHUD(); updateQuest();
        } else if (b.current > b.target) {
          sfx.wrong(); addCameraKick(0.28);
          showFairyHint(L(`太重啦 (${b.current} > ${b.target})！去中央「↻ 重置」再試一次！`, `Too heavy (${b.current} > ${b.target})! Use the center Reset pad!`), 4.5);
          updateQuest();
        } else {
          updateQuest();
        }
      }
    }
    else if (nearestAction.type==='weightReset') {
      const b = state.balance;
      if (!b.solved && b.current > 0) {
        b.current = 0; b.placed = []; sfx.tone(310, 0.14, 'sine', 0.11, 220);
        spawnParticles(b.resetPad.x, 0.6, b.resetPad.z, [0.5,0.9,1], 14, 3.8);
        spawnWorldPop(b.resetPad.x, 1.8, b.resetPad.z, L('↻ 已清空秤盤', '↻ Pan Cleared'), '#7dd3fc');
        updateQuest();
      }
    }
    else if (nearestAction.type==='carnival_block') {
      const slot = nearestAction.target, c = state.carnival;
      if (c && !c.stamps.blocks) {
        slot.count = (slot.count + 1) % (slot.max + 1);
        if (typeof sfx.pop === 'function') sfx.pop();
        else sfx.select();
        spawnParticles(slot.x, 0.4 + slot.count * 0.45, slot.z, slot.color, 10, 3.6);
        const total = c.blockSlots.reduce((acc, s) => acc + s.count, 0);
        spawnWorldPop(slot.x, 1.6 + slot.count * 0.35, slot.z, `${total}/${c.blockTarget}`, '#fde047');
        if (total === c.blockTarget) {
          awardCarnivalStamp('blocks');
        } else if (typeof updateQuest === 'function') {
          updateQuest();
        }
      }
    }
    else if (nearestAction.type==='carnival_pick') {
      const item = nearestAction.target, c = state.carnival;
      if (c && !c.stamps.market) {
        if (c.cart.length < 6) {
          c.cart.push(item);
          c.cartSum = c.cart.reduce((acc, it) => acc + it.price, 0);
          if (typeof sfx.pop === 'function') sfx.pop();
          else sfx.coin();
          spawnParticles(item.x, 1.0, item.z, item.color, 12, 3.8);
          spawnWorldPop(item.x, 2.0, item.z, `${item.icon} +$${item.price}`, '#fde047');
          if (typeof updateQuest === 'function') updateQuest();
        } else {
          sfx.wrong();
          showFairyHint(L('購物籃滿了（最多 6 件）！去結帳台或按清空台重選！', 'Cart is full (max 6)! Check out or use the Clear pad!'), 3.2);
        }
      }
    }
    else if (nearestAction.type==='carnival_clear') {
      const c = state.carnival;
      if (c && !c.stamps.market && c.cart.length > 0) {
        c.cart = [];
        c.cartSum = 0;
        sfx.select();
        spawnParticles(c.clearPos.x, 0.5, c.clearPos.z, [0.5, 0.9, 1.0], 14, 3.8);
        spawnWorldPop(c.clearPos.x, 1.6, c.clearPos.z, L('↻ 已清空購物籃', '↻ Cart Cleared'), '#7dd3fc');
        if (typeof updateQuest === 'function') updateQuest();
      }
    }
    else if (nearestAction.type==='bonus') {
      const ev = nearestAction.target;
      const kind = ev && (ev.kind || ev.type);
      if (kind === 'golden_chest') {
        ev.done = true;
        if (Array.isArray(state.bonusEvents)) {
          const idx = state.bonusEvents.indexOf(ev);
          if (idx >= 0) state.bonusEvents.splice(idx, 1);
        }
        saveData.coins += 18;
        persistSave();
        sfx.victory();
        if (typeof addCameraKick === 'function') addCameraKick(0.35);
        spawnParticles(ev.x, (ev.y||0)+1.0, ev.z, [1,0.88,0.2], 24, 6.2);
        spawnParticles(ev.x, (ev.y||0)+1.3, ev.z, [0.4,0.95,1], 14, 5.2);
        spawnWorldPop(ev.x, (ev.y||0)+2.0, ev.z, L('✨ 星光寶箱！+18 🪙','✨ Star Chest! +18 🪙'), '#fef08a');
        updateHUD();
      } else if (kind === 'fairy_quiz') {
        if (typeof startBonusQuiz === 'function') startBonusQuiz(ev);
      } else if (kind === 'dice_shrine') {
        if (ev.done || ev.rolling) return;
        if (typeof openDiceShrineModal === 'function') openDiceShrineModal(ev);
      }
    }
  }

