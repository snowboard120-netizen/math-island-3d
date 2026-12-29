  // =========================================================================
  // 12. UPDATE LOOP (Including Pyramid Wind Jump Pads & Lava Rotating Gears!)
  // =========================================================================
  function update(rawDt) {
    const dt=Math.min(rawDt,0.05), wDt=dt*state.timeScale;
    state.time += wDt;
    if (state.hintTimer>0) { state.hintTimer-=dt; if(state.hintTimer<=0) document.getElementById('fairy-hint').classList.remove('show'); }
    if (dashHolding) { const ms=performance.now()-dashHoldStart; dashFill.style.width=Math.min(100,(ms/1500)*100)+'%'; if(ms>=1500){dashHolding=false;dashHoldStart=0;dashFill.style.width='0%';showDashboardModal();} }

    // Rotate Stage 3 Lava Gears
    state.gears.forEach(g => { g.ang += g.spd * wDt; });

    // Move Stage 4 Jellyfish Ferry
    const jp = state.jellyPlat; jp.prevX = jp.x; jp.prevZ = jp.z;
    if (state.worldId==='ocean' && state.stageUnlocked) { jp.z = -14.2 + Math.sin(state.time*0.85)*6.2; jp.x = Math.cos(state.time*0.85)*1.6; }

    if (state.activeEncounter) {
      const enc=state.activeEncounter; enc.timer-=dt;
      uiTimerFill.style.width=Math.max(0,(enc.timer/enc.maxTime)*100)+'%'; uiTimerSec.textContent=Math.max(0,Math.ceil(enc.timer))+'s';
      if(enc.timer<=0){sfx.wrong();showFairyHint(L('時間到囉！','Time up! ')+enc.eq.hint,5);enc.timer=enc.maxTime;}
    }
    if (keys['KeyQ']) state.camYaw+=1.9*dt; if (keys['KeyE']) state.camYaw-=1.9*dt;

    const p=state.player, canMove=state.started&&!state.activeEncounter&&!state.victory&&!uiDlgBox.classList.contains('show');
    if (canMove) {
      // Carry on Stage 4 Jellyfish Ferry
      if (state.worldId==='ocean' && state.stageUnlocked && p.grounded && Math.hypot(p.x-jp.prevX,p.z-jp.prevZ)<2.8) { p.x+=(jp.x-jp.prevX); p.z+=(jp.z-jp.prevZ); }
      // Carry slightly on Stage 3 Rotating Stone Gears!
      if (state.worldId==='lava' && p.grounded) {
        for (const g of state.gears) {
          const dx=p.x-g.cx, dz=p.z-g.cz;
          if (Math.hypot(dx,dz) < g.r) {
            const da = g.spd * wDt;
            p.x = g.cx + dx*Math.cos(da) - dz*Math.sin(da);
            p.z = g.cz + dx*Math.sin(da) + dz*Math.cos(da);
          }
        }
      }

      let ix=joy.vx, iz=joy.vz;
      if(keys['KeyW']||keys['ArrowUp'])iz-=1; if(keys['KeyS']||keys['ArrowDown'])iz+=1;
      if(keys['KeyA']||keys['ArrowLeft'])ix-=1; if(keys['KeyD']||keys['ArrowRight'])ix+=1;
      const mag=Math.hypot(ix,iz), speed=state.sprint.active?9.2:7.8;
      if (mag>0.08) {
        ix/=Math.max(1,mag); iz/=Math.max(1,mag);
        const sY=Math.sin(state.camYaw),cY=Math.cos(state.camYaw),mx=ix*cY+iz*sY,mz=-ix*sY+iz*cY;
        p.vx+=(mx*speed-p.vx)*Math.min(1,14*wDt); p.vz+=(mz*speed-p.vz)*Math.min(1,14*wDt);
        const tY=Math.atan2(mx,mz); let df=tY-p.yaw; while(df>Math.PI)df-=Math.PI*2; while(df<-Math.PI)df+=Math.PI*2;
        p.yaw+=df*Math.min(1,12*wDt); p.walkPhase+=wDt*12;
      } else if (p.targetPos) {
        const dx=p.targetPos.x-p.x, dz=p.targetPos.z-p.z, d=Math.hypot(dx,dz);
        if(d<0.45){p.targetPos=null;p.vx*=0.2;p.vz*=0.2;} else {const mx=dx/d,mz=dz/d;p.vx+=(mx*speed-p.vx)*Math.min(1,12*wDt);p.vz+=(mz*speed-p.vz)*Math.min(1,12*wDt);p.yaw=Math.atan2(mx,mz);p.walkPhase+=wDt*12;}
      } else { p.vx*=Math.pow(0.001,wDt); p.vz*=Math.pow(0.001,wDt); }

      if(p.grounded) p.coyoteTimer=0.18; else p.coyoteTimer=Math.max(0,p.coyoteTimer-wDt);
      if(p.jumpBufTimer>0) p.jumpBufTimer=Math.max(0,p.jumpBufTimer-dt);
      if(p.jumpBufTimer>0 && p.coyoteTimer>0) { p.vy=state.worldId==='ocean'?9.8:9.2; p.grounded=false; p.coyoteTimer=0; p.jumpBufTimer=0; sfx.jump(); spawnParticles(p.x,p.y+0.1,p.z,[0.9,0.98,1],6,2.2); }

      // Stage 2 Pyramid Wind Jump Boost Pads!
      if (state.worldId === 'pyramid') {
        state.jumpPads.forEach(pad => {
          if (pad.active && Math.hypot(p.x-pad.x, p.z-pad.z)<1.6 && Math.abs(p.y-pad.y)<0.9 && p.vy <= 2.0) {
            p.vy = pad.vy; p.vz = pad.vz; p.grounded = false; p.targetPos = null;
            sfx.boost(); addCameraKick(0.18); spawnParticles(pad.x, pad.y+0.5, pad.z, [1,0.9,0.2], 18, 5.5);
            spawnWorldPop(pad.x, pad.y+1.8, pad.z, L('🌪️ 一飛沖天！','🌪️ Wind Boost!'), '#fef08a');
          }
        });
      }

      p.vy -= (state.worldId==='ocean'?19.5:22.0)*wDt; p.x+=p.vx*wDt; p.z+=p.vz*wDt; p.y+=p.vy*wDt;
      const gh = getGroundHeight(p.x, p.z);
      if (gh > -100 && p.y <= gh && p.vy <= 0 && p.y > gh - 1.55) {
        p.y=gh; p.vy=0; p.grounded=true;
        // Record safe point (avoid saving on moving gears/jellyfish)
        const onMoving = (state.worldId==='lava' && state.gears.some(g=>Math.hypot(p.x-g.cx,p.z-g.cz)<g.r+0.5)) || (state.worldId==='ocean' && Math.hypot(p.x-jp.x,p.z-jp.z)<3.0);
        if (!onMoving) { p.safeX=p.x; p.safeY=gh; p.safeZ=p.z; }
      } else p.grounded = false;

      if (p.y < -3.2) {
        p.x=p.safeX; p.y=p.safeY+2.2; p.z=p.safeZ; p.vx=0; p.vy=2.0; p.vz=0; p.targetPos=null; sfx.updraft();
        spawnParticles(p.x,p.y-0.5,p.z,[0.4,0.92,1],18,4.2);
        spawnWorldPop(p.x,p.y+1.4,p.z,state.worldId==='lava'?L('🔥 火焰護盾彈回安全處！','🔥 Fire Shield Bounce!'):L('🌬️ 魔法氣流安全托回！','🌬️ Safe Updraft!'),'#7dd3fc');
      }
    }

    if (state.sprint.active) {
      state.sprint.timer-=dt;
      document.getElementById('sprint-hud').textContent=L(`⭐ 追逐星光：${state.sprint.collected}/${state.sprint.total} ｜ ${Math.max(0,Math.ceil(state.sprint.timer))}s`,`⭐ Stars: ${state.sprint.collected}/${state.sprint.total} | ${Math.max(0,Math.ceil(state.sprint.timer))}s`);
      state.sprint.stars.forEach(s=>{if(!s.got&&Math.hypot(p.x-s.x,p.z-s.z)<1.4&&Math.abs(p.y+0.8-s.y)<1.8){s.got=true;state.sprint.collected++;sfx.tone(520+state.sprint.collected*85,0.14,'triangle',0.14);spawnParticles(s.x,s.y,s.z,[1,0.92,0.25],12,4.5);}});
      if(state.sprint.collected>=state.sprint.total){state.sprint.active=false;document.getElementById('sprint-hud').classList.remove('active');saveData.coins+=35;saveData.gems++;saveData.daily.minigames++;persistSave();updateHUD();sfx.victory();awardBadge('star_runner');}
      else if(state.sprint.timer<=0){state.sprint.active=false;document.getElementById('sprint-hud').classList.remove('active');saveData.coins+=state.sprint.collected*3;persistSave();updateHUD();}
    }

    if (p.castAnim>0) p.castAnim=Math.max(0,p.castAnim-dt);
    state.fairy.x += (p.x+1.3+Math.sin(state.time*2.5)*0.25-state.fairy.x)*Math.min(1,5*dt);
    state.fairy.y += (p.y+1.95+Math.sin(state.time*4.2)*0.22-state.fairy.y)*Math.min(1,5*dt);
    state.fairy.z += (p.z-0.8+Math.cos(state.time*2.5)*0.25-state.fairy.z)*Math.min(1,5*dt);

    if (state.worldId==='sky' && !state.stageUnlocked && state.started) {
      state.pads.forEach(pad => {
        const onPad=Math.hypot(p.x-pad.x,p.z-pad.z)<1.35&&Math.abs(p.y)<0.5; pad.active=onPad;
        if(onPad&&!pad.triggered){pad.hold+=dt;if(pad.hold>=0.5){pad.triggered=true;if(pad.val===state.bridgePuzzle.ans){state.stageUnlocked=true;saveData.coins+=25;saveData.daily.puzzles++;persistSave();sfx.unlock();addCameraKick(0.28);spawnParticles(pad.x,0.5,pad.z,[1,0.88,0.2],24,6);spawnWorldPop(0,2.8,-10.5,L('🌉 魔法橋拼合！ +25 🪙','🌉 Bridge Built! +25 🪙'),'#fef08a');updateHUD();updateQuest();}else{sfx.wrong();addCameraKick(0.22);showFairyHint(state.bridgePuzzle.hint,5);setTimeout(()=>{pad.triggered=false;pad.hold=0;},1400);}}} else if(!onPad) pad.hold=0;
      });
    }
    if (state.worldId==='balance') {
      const b = state.balance;
      const diff = (b.target - b.current) / Math.max(1, b.target);
      const targetTilt = Math.max(-0.34, Math.min(0.34, diff * 0.42));
      b.tilt += (targetTilt - b.tilt) * Math.min(1, 5.5 * dt);
    }
    if (state.stageUnlocked && state.bridgeAnim<1) state.bridgeAnim=Math.min(1,state.bridgeAnim+dt*0.65);

    state.monsters.forEach(m=>{if(m.alive){m.bobPhase+=wDt*3.5;m.x=m.homeX+Math.sin(m.bobPhase*0.45)*0.7;m.z=m.homeZ+Math.cos(m.bobPhase*0.45)*0.5;}else if(m.defeatedAnim<1){m.defeatedAnim=Math.min(1,m.defeatedAnim+dt*1.8);m.x+=m.knockVx*dt;m.z+=m.knockVz*dt;}});
    for(let i=state.orbs.length-1;i>=0;i--){const o=state.orbs[i],t=o.target,dx=t.x-o.x,dy=(t.y+1)-o.y,dz=t.z-o.z,dist=Math.hypot(dx,dy,dz);if(dist<0.85){t.alive=false;const nl=Math.hypot(dx,dz)||1;t.knockVx=(dx/nl)*8;t.knockVz=(dz/nl)*8;sfx.hit();spawnParticles(t.x,t.y+1,t.z,o.color,o.ult?34:20,6.5);for(let k=0;k<(o.ult?5:3);k++){const a=(k/3)*Math.PI*2;state.pickups.push({x:t.x+Math.cos(a)*1.1,y:t.y+0.7,z:t.z+Math.sin(a)*1.1,phase:k*1.5});}state.orbs.splice(i,1);updateQuest();}else{o.x+=(dx/dist)*o.speed*dt;o.y+=(dy/dist)*o.speed*dt;o.z+=(dz/dist)*o.speed*dt;}}
    for(let i=state.pickups.length-1;i>=0;i--){const c=state.pickups[i];c.phase+=dt*4;const d=Math.hypot(p.x-c.x,p.z-c.z);if(d<3.4){c.x+=(p.x-c.x)*Math.min(1,8*dt);c.z+=(p.z-c.z)*Math.min(1,8*dt);}if(d<0.95){saveData.coins+=10;persistSave();sfx.coin();spawnWorldPop(c.x,c.y+1,c.z,'+10 🪙','#fde047');state.pickups.splice(i,1);updateHUD();}}
    state.chests.forEach(c=>{if(c.opened&&c.openAnim<1)c.openAnim=Math.min(1,c.openAnim+dt*3.5);});

    // Animate 3D NPCs (blink timer, gentle wave when player near, smooth facing yaw)
    if (state.npcs && state.npcs.length) {
      state.npcs.forEach((npc, idx) => {
        if (npc.blinkTimer === undefined) npc.blinkTimer = 1.2 + (idx * 0.9) % 2.4;
        if (npc.homeYaw === undefined) npc.homeYaw = npc.yaw !== undefined ? npc.yaw : 0;
        if (npc.yaw === undefined) npc.yaw = npc.homeYaw;
        if (npc.waveTimer === undefined) npc.waveTimer = 0;
        npc.blinkTimer -= dt;
        if (npc.blinkTimer <= -0.16) npc.blinkTimer = 2.8 + Math.random() * 1.8;
        if (npc.waveTimer > 0) npc.waveTimer = Math.max(0, npc.waveTimer - dt);
        const nd = Math.hypot(p.x - npc.x, p.z - npc.z);
        if (nd < 6.0 && npc.waveTimer < 0.2) npc.waveTimer = 0.25;
        const targetYaw = nd < 7.5 ? Math.atan2(p.x - npc.x, p.z - npc.z) : npc.homeYaw;
        let dyaw = targetYaw - npc.yaw;
        while (dyaw > Math.PI) dyaw -= Math.PI * 2;
        while (dyaw < -Math.PI) dyaw += Math.PI * 2;
        npc.yaw += dyaw * Math.min(1, 5.0 * dt);
      });
    }

    nearestAction = null;
    if (canMove && !state.sprint.active) {
      if (state.worldId==='balance' && !state.balance.solved) {
        for (const orb of state.balance.orbs) {
          if (Math.hypot(p.x-orb.x, p.z-orb.z) < 2.2) { nearestAction={type:'weightOrb',target:orb,label:L(`⚖️ 按 F 放上砝碼 +${orb.val}`,`⚖️ Press F: Add +${orb.val}`)}; break; }
        }
        if (!nearestAction && state.balance.current>0 && Math.hypot(p.x-state.balance.resetPad.x, p.z-state.balance.resetPad.z)<2.2) {
          nearestAction={type:'weightReset',target:null,label:L('↻ 按 F 清空右秤盤','↻ Press F: Reset Pan')};
        }
      }
      if(!nearestAction && state.npcs) {
        for (const npc of state.npcs) {
          if (Math.hypot(p.x-npc.x, p.z-npc.z) < 3.6 && Math.abs(p.y-(npc.y||0)) < 1.8) {
            nearestAction={type:'npc',target:npc,label:L('💬 按 F 與 '+(npc.nameZh||'旅人')+' 對話','💬 Press F to talk to '+(npc.nameEn||'Guide'))};
            break;
          }
        }
      }
      if(!nearestAction) for (const lk of state.locks) { if(!lk.unlocked && Math.hypot(p.x-lk.x,p.z-lk.z)<2.8 && Math.abs(p.y-lk.y)<1.4){ nearestAction={type:'lock',target:lk,label:L(`🔮 按 F 解開「${lk.zh}」！`,`🔮 Press F: ${lk.en}`)}; break; } }
      if(!nearestAction) for(const m of state.monsters){if(m.alive&&Math.hypot(p.x-m.x,p.z-m.z)<5.2&&Math.abs(p.y-m.y)<1.6){nearestAction={type:'monster',target:m,label:L(`🪄 按 F 鎖定「${m.zh}」！`,`🪄 Press F: ${m.en}`)};break;}}
      if(!nearestAction&&Math.hypot(p.x-state.sprint.ringX,p.z-state.sprint.ringZ)<2.6) nearestAction={type:'sprint',target:null,label:L('⭐ 按 F 開始「3D 追逐星光賽跑」！','⭐ Press F: 3D Starlight Sprint!')};
      if(!nearestAction) for(const a of state.altars){if(!a.done&&Math.hypot(p.x-a.x,p.z-a.z)<2.8){nearestAction={type:'altar',target:a,label:L(`🎮 按 F 遊玩「${a.zh}」！`,`🎮 Press F: ${a.en}`)};break;}}
      if(!nearestAction) for(const c of state.chests){if(!c.opened&&Math.hypot(p.x-c.x,p.z-c.z)<2.4&&Math.abs(p.y-c.y)<1.4){nearestAction={type:'chest',target:c,label:L('🎁 按 F 打開寶箱！','🎁 Press F: Open Chest!')};break;}}
      if(!nearestAction&&state.boss.active&&Math.hypot(p.x-state.boss.x,p.z-state.boss.z)<4.8&&Math.abs(p.y-state.boss.y)<1.8) nearestAction={type:'boss',target:null,label:L(`👑 按 F 挑戰「${state.boss.zh}」(${state.boss.hp}/3)！`,`👑 Press F: Boss ${state.boss.en} (${state.boss.hp}/3)!`)};
    }
    if(nearestAction){uiActionPrompt.textContent=nearestAction.label;uiActionPrompt.classList.add('show');}else uiActionPrompt.classList.remove('show');

    for(let i=state.particles.length-1;i>=0;i--){
      const pt=state.particles[i];
      pt.life-=dt*0.9;
      if(pt.life<=0){state.particles.splice(i,1);continue;}
      pt.vy-=14*dt; pt.x+=pt.vx*dt; pt.y+=pt.vy*dt; pt.z+=pt.vz*dt;
      const gh=getGroundHeight(pt.x,pt.z);
      const floorY=(gh>-100?gh:0)+0.18;
      if(pt.y<floorY){pt.y=floorY;pt.vy*=-0.4;pt.vx*=0.7;pt.vz*=0.7;}
    }
    CLOUDS.forEach(cl=>{cl.x+=cl.spd*dt;if(cl.x>45)cl.x=-45;});
    state.ambientMotes.forEach((b,idx)=>{
      const fall = (state.worldId==='frost' || state.worldId==='sky' || state.worldId==='skyline');
      if (fall) {
        b.y -= b.spd * 0.55 * dt;
        b.x += Math.sin(state.time * 1.1 + idx) * 0.45 * dt;
        if (b.y < -2.5) b.y = 18;
      } else {
        b.y += b.spd * 0.72 * dt;
        b.x += Math.cos(state.time * 0.9 + idx) * 0.25 * dt;
        if (b.y > 18) b.y = -4;
      }
      if (b.x > 30) b.x = -30;
      if (b.x < -30) b.x = 30;
    });

    const tDist=state.activeEncounter?8.4:12.4;
    state.camDist+=(tDist-state.camDist)*Math.min(1,5*dt);
    const cx=p.x+Math.sin(state.camYaw)*Math.cos(state.camPitch)*state.camDist, cy=p.y+1.6+Math.sin(state.camPitch)*state.camDist, cz=p.z+Math.cos(state.camYaw)*Math.cos(state.camPitch)*state.camDist;
    state.camPos[0]+=(cx-state.camPos[0])*Math.min(1,8*dt); state.camPos[1]+=(cy-state.camPos[1])*Math.min(1,8*dt); state.camPos[2]+=(cz-state.camPos[2])*Math.min(1,8*dt);
    if(state.shake>0){
      const rand=()=>((state.shakeSeed=(Math.imul(1664525,state.shakeSeed)+1013904223)>>>0)/4294967296);
      state.kickOffset[0]=(rand()-0.5)*state.shake*0.8;
      state.kickOffset[1]=(rand()-0.5)*state.shake*0.8;
      state.shake=Math.max(0,state.shake-dt*1.5);
    } else { state.kickOffset[0]=0; state.kickOffset[1]=0; }
  }

