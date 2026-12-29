  // =========================================================================
  // 11. INPUTS
  // =========================================================================
  const keys = {}; const joy = { active:false, pointerId:null, vx:0, vz:0 };
  const joyBase=document.getElementById('joystick-base'), joyKnob=document.getElementById('joystick-knob');
  function updateJoy(e){
    const r=joyBase.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    let dx=e.clientX-cx,dy=e.clientY-cy;
    const mR=r.width/2-18,d=Math.hypot(dx,dy);
    if(d>mR){dx=(dx/d)*mR;dy=(dy/d)*mR;}
    joyKnob.style.transform=`translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    joy.vx=dx/mR;joy.vz=dy/mR;state.player.targetPos=null;
  }
  function resetJoy(e){
    if(!joy.active||(e&&e.pointerId!==joy.pointerId))return;
    joy.active=false;joy.pointerId=null;joy.vx=0;joy.vz=0;
    joyKnob.style.transform='translate(-50%,-50%)';
  }
  joyBase.addEventListener('pointerdown',e=>{
    e.preventDefault();e.stopPropagation();
    if(joy.active)return;
    joy.active=true;joy.pointerId=e.pointerId;
    if(joyBase.setPointerCapture)try{joyBase.setPointerCapture(e.pointerId);}catch(_){}
    updateJoy(e);
  });
  window.addEventListener('pointermove',e=>{if(joy.active&&e.pointerId===joy.pointerId)updateJoy(e);});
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

  window.addEventListener('keydown', e => {
    keys[e.code]=true;
    if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) state.player.targetPos=null;
    if(e.code==='Space'){state.player.jumpBufTimer=0.16;if(state.started)e.preventDefault();}
    if(uiDlgBox.classList.contains('show')&&(e.code==='Space'||e.code==='Enter')){advanceDialogue();return;}
    if(state.activeEncounter){const idx=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(idx>=0&&state.activeEncounter.eq.choices[idx]!==undefined)submitEncounterAnswer(state.activeEncounter.eq.choices[idx]);if(e.code==='Escape')closeCombatUI();}
    else if(e.code==='KeyF'||e.code==='Enter') triggerNearestInteract();
  });
  window.addEventListener('keyup', e => { keys[e.code]=false; });

  document.getElementById('btn-lang').onclick = () => { saveData.lang=isEN()?'zh':'en'; persistSave(); applyLanguageUI(); if(!modalOverlay.classList.contains('hidden')&&!state.started) showStartModal(); showFairyHint(L('已切換至繁體中文！','Switched to English!'),2.4); };
  document.getElementById('map-select').addEventListener('change', e => initWorld(e.target.value, true));
  document.getElementById('grade-select').addEventListener('change', e => { mathGen.grade=parseInt(e.target.value,10); saveData.grade=mathGen.grade; persistSave(); applyLanguageUI(); });
  document.getElementById('topic-select').addEventListener('change', e => { mathGen.topic=e.target.value; state.monsters.forEach(m=>{if(m.alive)m.eq=mathGen.generate('combat',4);}); state.boss.eq=mathGen.generate('combat',4); });
  document.getElementById('btn-sound').onclick = () => { sfx.enabled=!sfx.enabled; applyLanguageUI(); };
  document.getElementById('btn-shop').onclick = showShopModal;
  document.getElementById('btn-book').onclick = () => showSpellbookModal('badges');
  document.getElementById('btn-reset').onclick = () => { closeModal(); initWorld(state.worldId, false); };

  let nearestAction = null;
  uiActionPrompt.onclick = () => triggerNearestInteract();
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
    else if (nearestAction.type==='chest') { const c=nearestAction.target; c.opened=true; saveData.gems++; saveData.coins+=20; if(state.hearts<state.maxHearts)state.hearts++; persistSave(); if(typeof sfx.crystal==='function')sfx.crystal(); else sfx.unlock(); spawnParticles(c.x,c.y+0.8,c.z,[1,0.88,0.2],22,5.5); spawnWorldPop(c.x,c.y+1.6,c.z,L('💎 獲得寶石！ +20 🪙','💎 Gem Found! +20 🪙'),'#fef08a'); updateHUD(); }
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
  }

