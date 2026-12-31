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
      const enc=state.activeEncounter;
      const isZen = Boolean(enc.zenMode || enc.maxTime <= 0 || (typeof saveData !== 'undefined' && saveData.zenMode));
      const isLocked = performance.now() < (enc.lockUntil || 0);
      uiAnswerGrid.classList.toggle('locked', isLocked);
      if (typeof uiNumpadWrap !== 'undefined' && uiNumpadWrap) uiNumpadWrap.classList.toggle('locked', isLocked);
      if (isZen) {
        uiTimerFill.style.width='100%';
        uiTimerSec.textContent='∞';
      } else {
        enc.timer-=dt;
        uiTimerFill.style.width=Math.max(0,(enc.timer/enc.maxTime)*100)+'%'; uiTimerSec.textContent=Math.max(0,Math.ceil(enc.timer))+'s';
        if(enc.timer<=0){
          mathGen.streak=0;
          state.streak=0;
          state.feverActive=false;
          if (typeof document !== 'undefined' && document.body) document.body.classList.remove('fever-mode');
          if (typeof sfx !== 'undefined' && typeof sfx.setFever === 'function') sfx.setFever(false);
          recordTopicStat(enc.eq.topic, false, enc.maxTime, { timeout: true });
          updateHUD();
          sfx.wrong();
          showFairyHint(L('時間到囉！','Time up! ')+enc.eq.hint,5);
          enc.timer=enc.maxTime;
        }
      }
    }
    const curStreak = (typeof mathGen !== 'undefined' && typeof mathGen.streak === 'number') ? mathGen.streak : (state.streak || 0);
    state.streak = curStreak;
    const isFever = curStreak >= 5;
    if (state.feverActive !== isFever) {
      state.feverActive = isFever;
      if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('fever-mode', isFever);
      if (typeof sfx !== 'undefined' && typeof sfx.setFever === 'function') sfx.setFever(isFever);
      const fb = document.getElementById('fever-banner');
      if (fb) {
        if (isFever) {
          fb.textContent = L('🔥 連擊狂熱！1.5× 金幣加成！', '🔥 Combo Fever! 1.5× Coins!');
          fb.classList.add('show');
        } else {
          fb.classList.remove('show');
        }
      }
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

      if (state.speedBoostTimer > 0) state.speedBoostTimer = Math.max(0, state.speedBoostTimer - dt);
      let ix=joy.vx, iz=joy.vz;
      if(keys['KeyW']||keys['ArrowUp'])iz-=1; if(keys['KeyS']||keys['ArrowDown'])iz+=1;
      if(keys['KeyA']||keys['ArrowLeft'])ix-=1; if(keys['KeyD']||keys['ArrowRight'])ix+=1;
      const mag=Math.hypot(ix,iz), speed=(state.sprint.active?9.2:7.8)+(state.speedBoostTimer>0?2.2:0);
      if (mag>0.02) {
        ix/=Math.max(1,mag); iz/=Math.max(1,mag);
        const sY=Math.sin(state.camYaw),cY=Math.cos(state.camYaw),mx=ix*cY+iz*sY,mz=-ix*sY+iz*cY;
        p.vx+=(mx*speed-p.vx)*Math.min(1,14*wDt); p.vz+=(mz*speed-p.vz)*Math.min(1,14*wDt);
        const tY=Math.atan2(mx,mz); let df=tY-p.yaw; while(df>Math.PI)df-=Math.PI*2; while(df<-Math.PI)df+=Math.PI*2;
        p.yaw+=df*Math.min(1,12*wDt); p.walkPhase+=wDt*12;
      } else if (p.targetPos) {
        const dx=p.targetPos.x-p.x, dz=p.targetPos.z-p.z, d=Math.hypot(dx,dz);
        if(d<0.45){p.targetPos=null;p.vx*=0.2;p.vz*=0.2;} else {const mx=dx/d,mz=dz/d;p.vx+=(mx*speed-p.vx)*Math.min(1,12*wDt);p.vz+=(mz*speed-p.vz)*Math.min(1,12*wDt);p.yaw=Math.atan2(mx,mz);p.walkPhase+=wDt*12;}
      } else {
        const damp = (state.worldId === 'frost' && p.grounded) ? 0.28 : 0.001;
        p.vx*=Math.pow(damp,wDt); p.vz*=Math.pow(damp,wDt);
      }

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

    // Pet companion following (#6)
    if (typeof saveData !== 'undefined' && saveData && saveData.equippedPet) {
      if (!state.petPos || typeof state.petPos.x !== 'number') {
        state.petPos = { x: p.x - 1.2, y: p.y + 0.35, z: p.z + 0.9 };
      }
      if (state.petJoyTimer > 0) state.petJoyTimer = Math.max(0, state.petJoyTimer - dt);
      const behindAng = (p.yaw || 0) + Math.PI;
      const rightAng = (p.yaw || 0) + Math.PI * 0.5;
      const targetPetX = p.x + Math.sin(behindAng) * 1.15 + Math.sin(rightAng) * 1.05;
      const targetPetZ = p.z + Math.cos(behindAng) * 1.15 + Math.cos(rightAng) * 1.05;
      const petLerp = Math.min(1, 5.2 * dt);
      state.petPos.x += (targetPetX - state.petPos.x) * petLerp;
      state.petPos.z += (targetPetZ - state.petPos.z) * petLerp;
      const petGh = getGroundHeight(state.petPos.x, state.petPos.z);
      const petFloor = petGh > -100 ? petGh : p.y;
      const joyHop = state.petJoyTimer > 0 ? Math.abs(Math.sin(state.time * 12)) * 0.65 : Math.sin(state.time * 3.6) * 0.12;
      const targetPetY = Math.max(petFloor + 0.25, p.y + 0.3) + joyHop;
      state.petPos.y += (targetPetY - state.petPos.y) * Math.min(1, 7.5 * dt);
    }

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
    if (state.worldId==='carnival' && state.carnival) {
      const c = state.carnival;
      if (c.gateBeamTimer > 0) c.gateBeamTimer = Math.max(0, c.gateBeamTimer - dt);
      if (c.cheerTimer > 0) c.cheerTimer = Math.max(0, c.cheerTimer - dt);
      if (c._checkoutCooldown > 0) c._checkoutCooldown = Math.max(0, c._checkoutCooldown - dt);
      if (c._ringCooldown > 0) c._ringCooldown = Math.max(0, c._ringCooldown - dt);

      if (state.started && !state.activeEncounter && !state.victory) {
        // West Zone A: 3x3 Tile Hop
        if (!c.stamps.tile && c.tileGrid.length) {
          for (const tile of c.tileGrid) {
            if (!tile.stepped && Math.abs(p.x - tile.x) < 1.05 && Math.abs(p.z - tile.z) < 1.05 && p.y <= 0.6) {
              if (tile.ok) {
                tile.stepped = true;
                if (typeof sfx.ringNote === 'function') sfx.ringNote(c.tileFound);
                else if (typeof sfx.pop === 'function') sfx.pop();
                else sfx.coin();
                spawnParticles(tile.x, 0.35, tile.z, [1.0, 0.88, 0.25], 16, 4.6);
                spawnWorldPop(tile.x, 1.5, tile.z, `✨ ${tile.label}`, '#fef08a');
                c.tileFound++;
                c.cheerTimer = 0.7;
                if (c.tileFound >= c.tileNeeded) {
                  awardCarnivalStamp('tile');
                } else if (typeof updateQuest === 'function') {
                  updateQuest();
                }
              } else {
                tile.stepped = true;
                tile.dropY = -1.6;
                sfx.wrong();
                addCameraKick(0.24);
                spawnParticles(tile.x, 0.2, tile.z, [1.0, 0.4, 0.4], 12, 3.6);
                showFairyHint(L(`哎呀！${tile.label} 唔啱呀，${c.tileRule.zh}`, `Oops! ${tile.label} doesn't match — ${c.tileRule.en}`), 3.6);
                Object.assign(p, { x: -7.8, y: 0.3, z: 2.0, vx: 0, vy: 2.0, vz: 0, targetPos: null });
                setTimeout(() => {
                  if (state.worldId === 'carnival' && !c.stamps.tile) {
                    tile.stepped = false;
                    tile.dropY = 0;
                  }
                }, 1200);
              }
              break;
            }
          }
        }

        // South-Center Zone A: Market Checkout
        if (!c.stamps.market && c.cart.length > 0) {
          const distCk = Math.hypot(p.x - c.checkoutPos.x, p.z - c.checkoutPos.z);
          if (distCk < 1.8) {
            const finalTotal = Math.round(c.cartSum * c.cartDiscount);
            if (finalTotal === c.cartTarget) {
              awardCarnivalStamp('market');
            } else if (c._checkoutCooldown <= 0) {
              c._checkoutCooldown = 1.6;
              sfx.wrong();
              addCameraKick(0.18);
              const diff = c.cartTarget - finalTotal;
              const diffZh = diff > 0 ? `還差 $${diff}` : `多了 $${-diff}`;
              const diffEn = diff > 0 ? `$${diff} short` : `$${-diff} over`;
              showFairyHint(L(`現在 $${finalTotal}，目標 $${c.cartTarget}（${diffZh}）！`, `Current $${finalTotal}, target $${c.cartTarget} (${diffEn})!`), 3.8);
            }
          }
        }

        // North Finale C: Sequence Rings
        if (c.finaleUnlocked && !c.ringsDone && c.rings.length) {
          for (const r of c.rings) {
            if (!r.passed && Math.hypot(p.x - r.x, p.z - r.z) < 1.85 && Math.abs(p.y - 0.6) < 2.2) {
              if (r.orderIdx === c.ringNextIdx) {
                r.passed = true;
                if (typeof sfx.ringNote === 'function') sfx.ringNote(c.ringNextIdx);
                else sfx.coin();
                spawnParticles(r.x, 1.4, r.z, r.color, 20, 5.2);
                spawnWorldPop(r.x, 2.3, r.z, `🎵 ${r.label}`, '#7dd3fc');
                c.ringNextIdx++;
                c.cheerTimer = 0.65;
                if (c.ringNextIdx >= c.rings.length) {
                  c.ringsDone = true;
                  c.gateActive = true;
                  setupCarnivalGateRound();
                  sfx.unlock();
                  showFairyHint(L('🎉 光環順序全對！快衝向算術門擊敗燈籠小丑王吧！', '🎉 All rings cleared! Dash through the right Math Gate to beat the Lantern Jester!'), 4.6);
                } else if (typeof updateQuest === 'function') {
                  updateQuest();
                }
              } else if (c._ringCooldown <= 0) {
                c._ringCooldown = 1.2;
                sfx.wrong();
                addCameraKick(0.2);
                const nextRing = c.rings.find(rg => rg.orderIdx === c.ringNextIdx);
                showFairyHint(L(`順序唔啱呀！下一個應該係「${nextRing ? nextRing.label : '?'}」`, `Wrong order! Look for "${nextRing ? nextRing.label : '?'}" next!`), 3.2);
                Object.assign(p, { x: 0, y: 0.9, z: -5.4, vx: 0, vy: 1.5, vz: 0, targetPos: null });
              }
              break;
            }
          }
        }

        // North Finale A: Dynamic Math Gates Boss
        if (c.gateActive && !state.boss.defeated) {
          if (c.gateCooldown > 0) {
            c.gateCooldown -= dt;
            if (c.gateCooldown <= 0) setupCarnivalGateRound();
          } else {
            let hitAny = false;
            let reachedEnd = false;
            for (const g of c.gates) {
              g.z += 1.8 * wDt;
              if (g.z >= -15.0) reachedEnd = true;
              if (!hitAny && Math.abs(p.x - g.x) < 1.4 && Math.abs(p.z - g.z) < 1.1 && Math.abs(p.y - 0.8) < 2.4) {
                hitAny = true;
                if (g.isCorrect) {
                  c.gateBeamTimer = 0.7;
                  c.gateBeamTarget = { x: state.boss.x, y: state.boss.y + 1.4, z: state.boss.z };
                  state.boss.hp = Math.max(0, state.boss.hp - 1);
                  c.gatePhase++;
                  c.cheerTimer = 1.0;
                  if (typeof sfx.gateBeam === 'function') sfx.gateBeam();
                  else sfx.hit();
                  addCameraKick(0.36);
                  spawnParticles(state.boss.x, state.boss.y + 1.4, state.boss.z, [1, 0.88, 0.25], 30, 6.8);
                  spawnWorldPop(g.x, 2.4, g.z, `⚡ ${g.label}`, '#fef08a');
                  if (state.boss.hp <= 0) {
                    state.boss.defeated = true;
                    state.boss.active = false;
                    c.gateActive = false;
                    c.cheerTimer = 2.6;
                    if (typeof sfx.firework === 'function') sfx.firework();
                    else sfx.victory();
                    if (!saveData.clearedStages) saveData.clearedStages = {};
                    const first = !saveData.clearedStages['carnival'];
                    if (first) {
                      saveData.clearedStages['carnival'] = true;
                      saveData.coins += 60;
                      saveData.gems += 2;
                    } else {
                      saveData.coins += 18;
                    }
                    persistSave();
                    if (typeof updateHUD === 'function') updateHUD();
                    awardBadge('carnival_hero');
                    if (typeof showVictoryModal === 'function') showVictoryModal();
                  } else {
                    c.gateCooldown = 1.0;
                    c.gates.forEach(gt => { gt.z = -21.8; });
                    showFairyHint(L(`命中！燈籠小丑王剩餘 ${state.boss.hp} HP！`, `Direct hit! Lantern Jester has ${state.boss.hp} HP left!`), 3.2);
                  }
                } else {
                  sfx.wrong();
                  addCameraKick(0.28);
                  spawnParticles(g.x, 1.5, g.z, [1, 0.4, 0.4], 16, 4.2);
                  showFairyHint(L(`唔係 ${g.label} 喎！再睇清楚 ${c.gateStartVal} → ${c.gateTargetVal}！`, `Not ${g.label}! Check ${c.gateStartVal} → ${c.gateTargetVal} again!`), 3.6);
                  c.gateCooldown = 0.9;
                  c.gates.forEach(gt => { gt.z = -21.8; });
                }
                if (typeof updateQuest === 'function') updateQuest();
              }
            }
            if (!hitAny && reachedEnd) {
              c.gateCooldown = 0.8;
              c.gates.forEach(gt => { gt.z = -21.8; });
            }
          }
        }
      }
    }
    if (state.stageUnlocked && state.bridgeAnim<1) state.bridgeAnim=Math.min(1,state.bridgeAnim+dt*0.65);

    state.monsters.forEach(m=>{if(m.alive){m.bobPhase+=wDt*3.5;m.x=m.homeX+Math.sin(m.bobPhase*0.45)*0.7;m.z=m.homeZ+Math.cos(m.bobPhase*0.45)*0.5;}else if(m.defeatedAnim<1){m.defeatedAnim=Math.min(1,m.defeatedAnim+dt*1.8);m.x+=m.knockVx*dt;m.z+=m.knockVz*dt;}});
    for(let i=state.orbs.length-1;i>=0;i--){const o=state.orbs[i],t=o.target,dx=t.x-o.x,dy=(t.y+1)-o.y,dz=t.z-o.z,dist=Math.hypot(dx,dy,dz);if(dist<0.85){t.alive=false;const nl=Math.hypot(dx,dz)||1;t.knockVx=(dx/nl)*8;t.knockVz=(dz/nl)*8;sfx.hit();spawnParticles(t.x,t.y+1,t.z,o.color,o.ult?34:20,6.5);for(let k=0;k<(o.ult?5:3);k++){const a=(k/3)*Math.PI*2;state.pickups.push({x:t.x+Math.cos(a)*1.1,y:t.y+0.7,z:t.z+Math.sin(a)*1.1,phase:k*1.5});}state.orbs.splice(i,1);updateQuest();}else{o.x+=(dx/dist)*o.speed*dt;o.y+=(dy/dist)*o.speed*dt;o.z+=(dz/dist)*o.speed*dt;}}
    for(let i=state.pickups.length-1;i>=0;i--){const c=state.pickups[i];c.phase+=dt*4;const d=Math.hypot(p.x-c.x,p.z-c.z);if(d<3.4){c.x+=(p.x-c.x)*Math.min(1,8*dt);c.z+=(p.z-c.z)*Math.min(1,8*dt);}if(d<0.95){const pAmt=state.feverActive?Math.round(10*1.5):10;saveData.coins+=pAmt;persistSave();sfx.coin();spawnWorldPop(c.x,c.y+1,c.z,`+${pAmt} 🪙`,'#fde047');state.pickups.splice(i,1);updateHUD();}}
    state.chests.forEach(c=>{if(c.opened&&c.openAnim<1)c.openAnim=Math.min(1,c.openAnim+dt*3.5);});

    // Multi-Phase Boss Arena (#9): shockwave ring + 3 floating answer orbs + 8s auto-timeout
    if (state.bossArena && state.bossArena.active) {
      const arena = state.bossArena;
      const bpBanner = document.getElementById('boss-phase-banner');
      const finishArena = () => {
        arena.active = false;
        if (bpBanner) bpBanner.classList.remove('show');
        if (state.started && !state.victory && state.boss && state.boss.hp > 0 && !state.activeEncounter) {
          const mOv = document.getElementById('modal-overlay');
          if (!mOv || mOv.classList.contains('hidden')) startEncounter('boss', null);
        }
      };
      if (state.started && !state.activeEncounter && !state.victory) {
        arena.timer = (arena.timer !== undefined ? arena.timer : 8.0) - dt;
        arena.waveRadius = (arena.waveRadius || 0) + 6.5 * dt;
        if (arena.waveRadius > 14.0) {
          arena.waveRadius = 0.5;
          arena.hitWave = false;
        }
        if (bpBanner) {
          bpBanner.textContent = L(
            `⚡ 閃避震波，撞擊正確光球！(${Math.max(0, Math.ceil(arena.timer))}s)`,
            `⚡ Dodge shockwave & hit the right orb! (${Math.max(0, Math.ceil(arena.timer))}s)`
          );
          bpBanner.classList.add('show');
        }
        const bx = state.boss.x || 0, by = state.boss.y || 0, bz = state.boss.z || 0;
        const dbx = p.x - bx, dbz = p.z - bz;
        const distBoss = Math.hypot(dbx, dbz);
        if (!arena.hitWave && arena.waveRadius > 1.4 && p.y <= by + 0.55 && Math.abs(distBoss - arena.waveRadius) < 0.72) {
          arena.hitWave = true;
          const nl = distBoss || 1;
          p.vx += (dbx / nl) * 5.0;
          p.vz += (dbz / nl) * 5.0;
          p.vy = Math.max(p.vy, 3.8);
          p.grounded = false;
          if (typeof sfx !== 'undefined' && typeof sfx.wrong === 'function') sfx.wrong();
          addCameraKick(0.18);
          spawnParticles(p.x, p.y + 0.5, p.z, [1.0, 0.55, 0.25], 12, 4.2);
          spawnWorldPop(p.x, p.y + 1.6, p.z, L('⚡ 跳起避震波！', '⚡ Jump over wave!'), '#fdba74');
        }
        if (Array.isArray(arena.orbs)) {
          for (let oi = 0; oi < arena.orbs.length; oi++) {
            const orb = arena.orbs[oi];
            if (orb.taken) continue;
            if (orb.baseY === undefined) orb.baseY = orb.y;
            orb.y = orb.baseY + Math.sin(state.time * 3.4 + oi * 2.1) * 0.35;
            if (Math.hypot(p.x - orb.x, p.z - orb.z) < 1.55 && Math.abs(p.y + 0.8 - orb.y) < 1.9) {
              orb.taken = true;
              if (orb.correct) {
                const bonus = state.feverActive ? Math.round(8 * 1.5) : 8;
                saveData.coins += bonus;
                persistSave();
                updateHUD();
                if (typeof sfx !== 'undefined' && typeof sfx.unlock === 'function') sfx.unlock();
                addCameraKick(0.32);
                spawnParticles(orb.x, orb.y, orb.z, [1.0, 0.9, 0.22], 28, 6.4);
                spawnWorldPop(orb.x, orb.y + 1.4, orb.z, L(`💥 命中光球！+${bonus} 🪙`, `💥 Counter Hit! +${bonus} 🪙`), '#fef08a');
                if (state.petJoyTimer !== undefined) state.petJoyTimer = 1.4;
                finishArena();
                break;
              } else {
                if (typeof sfx !== 'undefined' && typeof sfx.wrong === 'function') sfx.wrong();
                addCameraKick(0.18);
                spawnParticles(orb.x, orb.y, orb.z, [1.0, 0.35, 0.35], 14, 4.0);
                showFairyHint(L('唔係呢粒呀！快撞另一粒光球！', 'Wrong orb! Try another glowing orb!'), 2.2);
              }
            }
          }
        }
        if (arena.timer <= 0) finishArena();
      }
    }

    // Stage 6–10 Toybox Nodes (#8) & Hidden Sticker Pickup (#10)
    if (canMove && typeof WORLDS !== 'undefined' && Array.isArray(WORLDS)) {
      const curW = WORLDS.find(x => x.id === state.worldId);
      const toyList = (state.toyNodes && state.toyNodes.length) ? state.toyNodes : (curW && Array.isArray(curW.toyNodes) ? curW.toyNodes : null);
      if (toyList) {
        for (let ti = 0; ti < toyList.length; ti++) {
          const tn = toyList[ti];
          const tnx = tn.x || 0, tny = tn.y || 0, tnz = tn.z || 0;
          const tDistNode = Math.hypot(p.x - tnx, p.z - tnz);
          if ((state.worldId === 'skyline' || tn.type === 'wind_ring' || tn.kind === 'wind') && tDistNode < 2.1 && Math.abs(p.y - tny) < 2.2) {
            if (!tn._windCd || state.time > tn._windCd) {
              tn._windCd = state.time + 0.9;
              p.vy = Math.max(p.vy, 9.6);
              p.grounded = false;
              if (typeof sfx !== 'undefined' && typeof sfx.boost === 'function') sfx.boost();
              spawnParticles(tnx, tny + 0.8, tnz, [0.55, 0.95, 1.0], 14, 4.6);
              spawnWorldPop(tnx, tny + 1.8, tnz, L('🌬️ 乘風飛翔！', '🌬️ Wind Lift!'), '#7dd3fc');
            }
          }
          if (!tn.done && tDistNode < 1.9 && Math.abs(p.y - tny) < 1.9) {
            tn.done = true;
            const tAmt = state.feverActive ? Math.round(5 * 1.5) : 5;
            saveData.coins += tAmt;
            persistSave();
            updateHUD();
            if (typeof sfx !== 'undefined' && typeof sfx.ringNote === 'function') sfx.ringNote(ti % 6);
            else sfx.coin();
            spawnParticles(tnx, tny + 0.8, tnz, [1.0, 0.9, 0.3], 16, 4.8);
            const tLbl = isEN() ? (tn.en || tn.label || '✨') : (tn.zh || tn.label || '✨');
            spawnWorldPop(tnx, tny + 1.6, tnz, `${tLbl} +${tAmt} 🪙`, '#fef08a');
          }
        }
      }
      const stObj = state.sticker || (curW && curW.sticker);
      if (stObj && stObj.id) {
        if (!saveData.stickers || typeof saveData.stickers !== 'object') saveData.stickers = {};
        const alreadyGot = Array.isArray(saveData.stickers) ? saveData.stickers.includes(stObj.id) : Boolean(saveData.stickers[stObj.id]);
        if (!alreadyGot && Math.hypot(p.x - stObj.x, p.z - stObj.z) < 1.8 && Math.abs(p.y - (stObj.y || 0)) < 2.2) {
          if (Array.isArray(saveData.stickers)) saveData.stickers.push(stObj.id);
          else saveData.stickers[stObj.id] = true;
          persistSave();
          if (typeof sfx !== 'undefined' && typeof sfx.victory === 'function') sfx.victory();
          spawnParticles(stObj.x, (stObj.y || 0) + 1.0, stObj.z, [1.0, 0.86, 0.25], 26, 6.2);
          spawnParticles(stObj.x, (stObj.y || 0) + 1.2, stObj.z, [0.45, 0.95, 1.0], 18, 5.4);
          const sName = isEN() ? (stObj.en || stObj.nameEn || stObj.id) : (stObj.zh || stObj.nameZh || stObj.id);
          spawnWorldPop(stObj.x, (stObj.y || 0) + 2.0, stObj.z, L(`🏅 發現隱藏貼紙：${sName}！`, `🏅 Sticker Found: ${sName}!`), '#fef08a');
          showFairyHint(L(`🎉 獲得隱藏貼紙「${sName}」！去魔法書貼紙圖鑑睇下啦！`, `🎉 Unlocked sticker "${sName}"! Check the Spellbook Sticker Codex!`), 4.6);
          updateHUD();
        }
      }
    }

    // Random roaming bonus mini-game spawner & updater
    if (state.started && !state.activeEncounter && !state.victory) {
      state.bonusSpawnTimer -= dt;
      if (state.bonusSpawnTimer <= 0) {
        if (typeof spawnRandomBonusEvent === 'function') spawnRandomBonusEvent();
        state.bonusSpawnTimer = 22 + Math.random() * 16;
      }
    }
    if (state.bonusEvents && state.bonusEvents.length) {
      const modalEl = document.getElementById('modal-overlay');
      const modalOpen = modalEl ? !modalEl.classList.contains('hidden') : false;
      for (let i = state.bonusEvents.length - 1; i >= 0; i--) {
        const ev = state.bonusEvents[i];
        if (ev._wrongCd > 0) ev._wrongCd = Math.max(0, ev._wrongCd - dt);
        if (!canMove || modalOpen) continue;
        ev.ttl -= dt;
        if (ev.ttl <= 0) { state.bonusEvents.splice(i, 1); continue; }
        if (ev.type === 'bubble') {
          if (Math.hypot(p.x - ev.x, p.z - ev.z) < 1.55 && Math.abs(p.y + 0.9 - ev.y) < 1.8) {
            const bAmt = state.feverActive ? Math.round(15 * 1.5) : 15;
            saveData.coins += bAmt;
            persistSave();
            sfx.pop?.();
            spawnParticles(ev.x, ev.y, ev.z, [1.0, 0.88, 0.25], 12, 4.4);
            spawnParticles(ev.x, ev.y, ev.z, [0.40, 0.94, 1.0], 12, 4.8);
            spawnWorldPop(ev.x, ev.y + 0.6, ev.z, `+${bAmt} 🪙`, '#fef08a');
            state.bonusEvents.splice(i, 1);
            updateHUD();
          }
        } else if (ev.type === 'hop_ring' && ev.stones) {
          let completed = false;
          for (const stone of ev.stones) {
            if (stone.stepped) continue;
            const sg = getGroundHeight(stone.x, stone.z);
            const sy = sg > -50 ? sg : ev.y;
            if (Math.hypot(p.x - stone.x, p.z - stone.z) < 1.15 && Math.abs(p.y - sy) < 0.85) {
              if (stone.idx === ev.nextIdx) {
                stone.stepped = true;
                sfx.ringNote?.(ev.nextIdx);
                spawnParticles(stone.x, sy + 0.3, stone.z, [0.35, 0.95, 1.0], 14, 4.2);
                spawnWorldPop(stone.x, sy + 1.2, stone.z, `✨ ${stone.label}`, '#7dd3fc');
                ev.nextIdx++;
                if (ev.nextIdx >= ev.stones.length) {
                  completed = true;
                  saveData.coins += 25;
                  persistSave();
                  sfx.victory();
                  spawnParticles(ev.x, ev.y + 1.2, ev.z, [1.0, 0.86, 0.22], 20, 5.8);
                  spawnParticles(ev.x, ev.y + 1.2, ev.z, [1.0, 0.48, 0.76], 16, 5.4);
                  spawnParticles(ev.x, ev.y + 1.2, ev.z, [0.42, 0.94, 0.68], 14, 5.0);
                  spawnWorldPop(p.x, p.y + 1.8, p.z, L('🎉 跳跳環過關！+25 🪙', '🎉 Hop Ring Clear! +25 🪙'), '#fef08a');
                  updateHUD();
                }
              } else if (!ev._wrongCd) {
                ev._wrongCd = 1.1;
                sfx.wrong();
                const nextStone = ev.stones.find(s => s.idx === ev.nextIdx);
                const nextLbl = nextStone ? nextStone.label : '?';
                showFairyHint(L(`先踩「${nextLbl}」唷！`, `Step on "${nextLbl}" next!`), 2.6);
              }
              break;
            }
          }
          if (completed) state.bonusEvents.splice(i, 1);
        }
      }
    }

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

    const isTouchUI = (typeof state.lastInputTouch === 'boolean')
      ? state.lastInputTouch
      : Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    const actVerb = (zhAction, enAction) => isTouchUI
      ? L(`點擊${zhAction}`, `Tap: ${enAction}`)
      : L(`按 F ${zhAction}`, `Press F: ${enAction}`);

    nearestAction = null;
    if (canMove && !state.sprint.active) {
      if (state.worldId==='balance' && !state.balance.solved) {
        for (const orb of state.balance.orbs) {
          if (Math.hypot(p.x-orb.x, p.z-orb.z) < 2.2) { nearestAction={type:'weightOrb',target:orb,label:`⚖️ ${actVerb(`放上砝碼 +${orb.val}`,`Add +${orb.val}`)}`}; break; }
        }
        if (!nearestAction && state.balance.current>0 && Math.hypot(p.x-state.balance.resetPad.x, p.z-state.balance.resetPad.z)<2.2) {
          nearestAction={type:'weightReset',target:null,label:`↻ ${actVerb('清空右秤盤','Reset Pan')}`};
        }
      }
      if (state.worldId==='carnival' && state.carnival) {
        const c = state.carnival;
        if (!c.stamps.blocks) {
          for (const slot of c.blockSlots) {
            if (Math.hypot(p.x-slot.x, p.z-slot.z) < 1.9) {
              nearestAction={type:'carnival_block',target:slot,label:`🧱 ${actVerb(`調整積木（目前 ${slot.count}/${slot.max}）`,`Stack Block (${slot.count}/${slot.max})`)}`};
              break;
            }
          }
        }
        if (!nearestAction && !c.stamps.market) {
          for (const item of c.marketItems) {
            if (Math.hypot(p.x-item.x, p.z-item.z) < 2.1) {
              nearestAction={type:'carnival_pick',target:item,label:`${item.icon} ${actVerb(`放入「${item.nameZh}」$${item.price}`,`Pick ${item.nameEn} $${item.price}`)}`};
              break;
            }
          }
          if (!nearestAction && c.cart.length > 0 && Math.hypot(p.x-c.clearPos.x, p.z-c.clearPos.z) < 1.9) {
            nearestAction={type:'carnival_clear',target:null,label:`↻ ${actVerb('清空購物籃','Clear Cart')}`};
          }
        }
      }
      if(!nearestAction && state.npcs) {
        for (const npc of state.npcs) {
          if (Math.hypot(p.x-npc.x, p.z-npc.z) < 3.6 && Math.abs(p.y-(npc.y||0)) < 1.8) {
            nearestAction={type:'npc',target:npc,label:`💬 ${actVerb('與 '+(npc.nameZh||'旅人')+' 對話','Talk to '+(npc.nameEn||'Guide'))}`};
            break;
          }
        }
      }
      if(!nearestAction) for (const lk of state.locks) { if(!lk.unlocked && Math.hypot(p.x-lk.x,p.z-lk.z)<2.8 && Math.abs(p.y-lk.y)<1.4){ nearestAction={type:'lock',target:lk,label:`🔮 ${actVerb(`解開「${lk.zh}」！`,lk.en)}`}; break; } }
      if(!nearestAction) for(const m of state.monsters){if(m.alive&&Math.hypot(p.x-m.x,p.z-m.z)<5.2&&Math.abs(p.y-m.y)<1.6){nearestAction={type:'monster',target:m,label:`🪄 ${actVerb(`鎖定「${m.zh}」！`,m.en)}`};break;}}
      if(!nearestAction&&Math.hypot(p.x-state.sprint.ringX,p.z-state.sprint.ringZ)<2.6) nearestAction={type:'sprint',target:null,label:`⭐ ${actVerb('開始「3D 追逐星光賽跑」！','3D Starlight Sprint!')}`};
      if(!nearestAction) for(const a of state.altars){if(!a.done&&Math.hypot(p.x-a.x,p.z-a.z)<2.8){nearestAction={type:'altar',target:a,label:`🎮 ${actVerb(`遊玩「${a.zh}」！`,a.en)}`};break;}}
      if(!nearestAction) for(const c of state.chests){if(!c.opened&&Math.hypot(p.x-c.x,p.z-c.z)<2.4&&Math.abs(p.y-c.y)<1.4){nearestAction={type:'chest',target:c,label:`🎁 ${actVerb('打開寶箱！','Open Chest!')}`};break;}}
      if(!nearestAction && state.bonusEvents && state.bonusEvents.length) {
        for (const ev of state.bonusEvents) {
          if (ev.type !== 'golden_chest' && ev.type !== 'fairy_quiz' && ev.type !== 'dice_shrine') continue;
          if (Math.hypot(p.x - ev.x, p.z - ev.z) < 2.6 && Math.abs(p.y - ev.y) < 1.8) {
            const label = ev.type === 'golden_chest'
              ? `✨ ${actVerb('開啟星光寶箱！', 'Golden Star Chest!')}`
              : ev.type === 'fairy_quiz'
                ? `🧚 ${actVerb('挑戰閃電快問快答！', 'Fairy Fast Quiz!')}`
                : `🎲 ${actVerb('轉動幸運骰子神龕！', 'Lucky Dice Shrine!')}`;
            nearestAction = { type: 'bonus', target: ev, label };
            break;
          }
        }
      }
      if(!nearestAction&&state.boss.active&&state.worldId!=='carnival'&&Math.hypot(p.x-state.boss.x,p.z-state.boss.z)<4.8&&Math.abs(p.y-state.boss.y)<1.8){
        const bMax = state.boss.maxHp || 3;
        nearestAction={type:'boss',target:null,label:`👑 ${actVerb(`挑戰「${state.boss.zh}」(${state.boss.hp}/${bMax})！`,`Boss ${state.boss.en} (${state.boss.hp}/${bMax})!`)}`};
      }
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

    const tallBossDist = { pyramid: 14.8, clockwork: 14.6, harbor: 14.6, skyline: 15.0, ocean: 14.4, citadel: 15.2 };
    const baseDist = tallBossDist[state.worldId] || 12.6;
    const tDist = state.activeEncounter ? 8.4 : ((state.bossArena && state.bossArena.active) ? 15.4 : baseDist);
    const camLift = tallBossDist[state.worldId] ? 2.15 : 1.65;
    state.camDist+=(tDist-state.camDist)*Math.min(1,5*dt);
    const cx=p.x+Math.sin(state.camYaw)*Math.cos(state.camPitch)*state.camDist, cy=p.y+camLift+Math.sin(state.camPitch)*state.camDist, cz=p.z+Math.cos(state.camYaw)*Math.cos(state.camPitch)*state.camDist;
    state.camPos[0]+=(cx-state.camPos[0])*Math.min(1,8*dt); state.camPos[1]+=(cy-state.camPos[1])*Math.min(1,8*dt); state.camPos[2]+=(cz-state.camPos[2])*Math.min(1,8*dt);
    if(state.shake>0){
      const rand=()=>((state.shakeSeed=(Math.imul(1664525,state.shakeSeed)+1013904223)>>>0)/4294967296);
      state.kickOffset[0]=(rand()-0.5)*state.shake*0.8;
      state.kickOffset[1]=(rand()-0.5)*state.shake*0.8;
      state.shake=Math.max(0,state.shake-dt*1.5);
    } else { state.kickOffset[0]=0; state.kickOffset[1]=0; }
  }

