  // =========================================================================
  // 13. RENDERING 4 COMPLETELY DIFFERENT 3D WORLDS!
  // =========================================================================
  const projMat=Mat4.create(), viewMat=Mat4.create(), vpMat=Mat4.create(), entityMat=Mat4.create();
  function resize(){const dpr=Math.min(window.devicePixelRatio||1,2),w=canvas.clientWidth,h=canvas.clientHeight;if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);}gl.viewport(0,0,canvas.width,canvas.height);}
  window.addEventListener('resize', resize);
  function projectToScreen(wx,wy,wz){const x=vpMat[0]*wx+vpMat[4]*wy+vpMat[8]*wz+vpMat[12],y=vpMat[1]*wx+vpMat[5]*wy+vpMat[9]*wz+vpMat[13],z=vpMat[2]*wx+vpMat[6]*wy+vpMat[10]*wz+vpMat[14],w=vpMat[3]*wx+vpMat[7]*wy+vpMat[11]*wz+vpMat[15];if(w<=0.1)return{visible:false,x:0,y:0};const nx=x/w,ny=y/w;return{visible:nx>=-1.15&&nx<=1.15&&ny>=-1.15&&ny<=1.15&&z/w<1,x:(nx*0.5+0.5)*canvas.clientWidth,y:(1-(ny*0.5+0.5))*canvas.clientHeight};}
  function drawShadow(x,y,z,r){drawPart(null,GEO.cyl,[x,y+0.03,z],[0,0,0],[r*2,0.02,r*2],[0.06,0.12,0.14],[0,0,0],0.4);}

  function drawMage(p) {
    const bob=p.grounded?Math.abs(Math.sin(p.walkPhase))*0.12:0.05, leg=p.grounded&&Math.hypot(p.vx,p.vz)>0.4?Math.sin(p.walkPhase)*0.55:0, gh=getGroundHeight(p.x,p.z);
    if(gh>-100){drawShadow(p.x,gh,p.z,Math.max(0.45,0.75-(p.y-gh)*0.1));if(!p.grounded)drawPart(null,GEO.cyl,[p.x,gh+0.05,p.z],[0,0,0],[1.1,0.03,1.1],[0.4,0.95,1.0],[0.2,0.6,0.8],0.55);}
    const hatCol=(SHOP_HATS.find(h=>h.id===saveData.equippedHat)||SHOP_HATS[0]).color, wandCol=(SHOP_WANDS.find(w=>w.id===saveData.equippedWand)||SHOP_WANDS[0]).color;
    Mat4.fromTRS(entityMat,[p.x,p.y+bob,p.z],[0,p.yaw,0],[1,1,1]);
    drawPart(entityMat,GEO.box,[-0.22,0.22,leg*0.35],[leg,0,0],[0.24,0.38,0.32],[0.45,0.26,0.14]);
    drawPart(entityMat,GEO.box,[0.22,0.22,-leg*0.35],[-leg,0,0],[0.24,0.38,0.32],[0.45,0.26,0.14]);
    drawPart(entityMat,GEO.taper,[0,0.75,0],[0,0,0],[0.78,0.78,0.72],hatCol);
    drawPart(entityMat,GEO.sphere,[0,1.42,0],[0,0,0],[0.74,0.72,0.72],[1.0,0.85,0.70]);
    // Expressive eyes & soft blush dots for the player mage
    drawPart(entityMat,GEO.sphere,[-0.16,1.44,0.31],[0,0,0],[0.13,0.16,0.06],[1.0,1.0,1.0]);
    drawPart(entityMat,GEO.sphere,[ 0.16,1.44,0.31],[0,0,0],[0.13,0.16,0.06],[1.0,1.0,1.0]);
    drawPart(entityMat,GEO.sphere,[-0.16,1.43,0.345],[0,0,0],[0.08,0.11,0.04],[0.14,0.20,0.36]);
    drawPart(entityMat,GEO.sphere,[ 0.16,1.43,0.345],[0,0,0],[0.08,0.11,0.04],[0.14,0.20,0.36]);
    drawPart(entityMat,GEO.sphere,[-0.13,1.47,0.36],[0,0,0],[0.03,0.03,0.02],[1.0,1.0,1.0],[0.8,0.8,0.8]);
    drawPart(entityMat,GEO.sphere,[ 0.19,1.47,0.36],[0,0,0],[0.03,0.03,0.02],[1.0,1.0,1.0],[0.8,0.8,0.8]);
    drawPart(entityMat,GEO.sphere,[-0.25,1.33,0.29],[0,0,0],[0.11,0.07,0.04],[1.0,0.58,0.62],[0.2,0.05,0.06],0.45);
    drawPart(entityMat,GEO.sphere,[ 0.25,1.33,0.29],[0,0,0],[0.11,0.07,0.04],[1.0,0.58,0.62],[0.2,0.05,0.06],0.45);
    drawPart(entityMat,GEO.cyl,[0,1.72,-0.02],[-0.12,0,0],[1.45,0.10,1.45],hatCol);
    drawPart(entityMat,GEO.cone,[0,2.22,-0.14],[-0.28,0,0],[0.85,1.05,0.85],hatCol);
    drawPart(entityMat,GEO.octa,[0,1.96,0.34],[0,state.time*1.5,0],[0.24,0.24,0.12],[1.0,0.86,0.2],[0.4,0.32,0.05]);
    const castTilt=p.castAnim>0||state.activeEncounter?-1.15:-0.35-leg*0.5;
    drawPart(entityMat,GEO.cyl,[0.54,1.15+(castTilt<-0.8?0.28:0),0.55],[castTilt-0.5,0,-0.15],[0.08,0.95,0.08],[0.52,0.32,0.14]);
    drawPart(entityMat,GEO.octa,[0.58,1.45+(castTilt<-0.8?0.38:0),0.88],[state.time*2,state.time*3,0],[0.34,0.34,0.34],wandCol,[wandCol[0]*0.6,wandCol[1]*0.6,wandCol[2]*0.6]);
  }

  function drawNpc(npc) {
    const nx = npc.x, ny = npc.y || 0, nz = npc.z;
    const dist = Math.hypot(state.player.x - nx, state.player.z - nz);
    const t = state.time;
    const idleBob = Math.sin(t * 2.6 + nx) * 0.04;
    const gender = npc.gender === 'boy' ? 'boy' : 'girl';
    const skinCol = npc.skinColor || [1.0, 0.86, 0.74];
    const hairCol = npc.hairColor || (gender === 'girl' ? [0.28, 0.16, 0.18] : [0.20, 0.22, 0.34]);
    const outfitCol = npc.outfitColor || (gender === 'girl' ? [0.92, 0.42, 0.58] : [0.22, 0.54, 0.86]);
    const accentCol = npc.accentColor || [1.0, 0.84, 0.28];
    const eyeCol = npc.eyeColor || (gender === 'girl' ? [0.22, 0.48, 0.82] : [0.18, 0.36, 0.54]);
    const hairStyle = npc.hairStyle || (gender === 'girl' ? 'twintails' : 'spiky');
    const acc = npc.accessory || (gender === 'girl' ? 'ribbon' : 'scarf');
    const yaw = npc.yaw !== undefined ? npc.yaw : 0;
    const waving = (npc.waveTimer || 0) > 0;
    const blinking = (npc.blinkTimer !== undefined && npc.blinkTimer <= 0);

    drawShadow(nx, ny, nz, 0.62);
    // Subtle friendly aura ring under NPC when player is nearby
    if (dist < 6.0) {
      const rp = 1 + Math.sin(t * 3.8) * 0.08;
      drawPart(null, GEO.cyl, [nx, ny + 0.04, nz], [0, 0, 0], [1.45 * rp, 0.03, 1.45 * rp], [1.0, 0.9, 0.45], [0.45, 0.35, 0.08], 0.35);
    }

    Mat4.fromTRS(entityMat, [nx, ny + idleBob, nz], [0, yaw, 0], [1, 1, 1]);
    // 2 Boots
    drawPart(entityMat, GEO.box, [-0.17, 0.16, 0.02], [0, 0, 0], [0.20, 0.30, 0.28], [0.34, 0.20, 0.14]);
    drawPart(entityMat, GEO.box, [ 0.17, 0.16, 0.02], [0, 0, 0], [0.20, 0.30, 0.28], [0.34, 0.20, 0.14]);
    // Slim taper tunic / dress
    drawPart(entityMat, GEO.taper, [0, 0.68, 0], [0, 0, 0], gender === 'girl' ? [0.76, 0.80, 0.66] : [0.64, 0.78, 0.56], outfitCol);
    // Collar & belt/sash
    drawPart(entityMat, GEO.cyl, [0, 1.04, 0], [0, 0, 0], [0.58, 0.12, 0.50], [0.98, 0.96, 0.92]);
    drawPart(entityMat, GEO.cyl, [0, 0.62, 0], [0, 0, 0], [0.66, 0.10, 0.58], accentCol, [accentCol[0]*0.2, accentCol[1]*0.2, accentCol[2]*0.2]);
    // Left arm (idle swing) & Right arm (waves gently when nearby!)
    const armIdle = Math.sin(t * 2.2 + nz) * 0.08;
    drawPart(entityMat, GEO.cyl, [-0.40, 0.78, 0], [0, 0, 0.26 + armIdle], [0.16, 0.52, 0.16], outfitCol);
    drawPart(entityMat, GEO.sphere, [-0.48, 0.52, 0], [0, 0, 0], [0.15, 0.15, 0.15], skinCol);
    if (waving) {
      const waveAng = Math.sin(t * 9.5) * 0.42;
      drawPart(entityMat, GEO.cyl, [0.42, 1.04, 0.08], [-0.25, 0, -2.35 + waveAng], [0.16, 0.54, 0.16], outfitCol);
      drawPart(entityMat, GEO.sphere, [0.56 + Math.sin(waveAng) * 0.18, 1.32, 0.12], [0, 0, 0], [0.16, 0.16, 0.16], skinCol);
    } else {
      drawPart(entityMat, GEO.cyl, [0.40, 0.78, 0], [0, 0, -0.26 - armIdle], [0.16, 0.52, 0.16], outfitCol);
      drawPart(entityMat, GEO.sphere, [0.48, 0.52, 0], [0, 0, 0], [0.15, 0.15, 0.15], skinCol);
    }

    // Head
    drawPart(entityMat, GEO.sphere, [0, 1.40, 0], [0, 0, 0], [0.76, 0.74, 0.72], skinCol);

    // Layered Hair
    drawPart(entityMat, GEO.sphere, [0, 1.50, -0.06], [0, 0, 0], [0.84, 0.72, 0.80], hairCol); // Back/top volume
    if (gender === 'boy' || hairStyle === 'spiky') {
      // Swept bangs & spiky tuft
      drawPart(entityMat, GEO.box, [-0.14, 1.66, 0.28], [0.22, 0, 0.25], [0.34, 0.18, 0.22], hairCol);
      drawPart(entityMat, GEO.box, [ 0.16, 1.68, 0.26], [0.22, 0,-0.22], [0.30, 0.16, 0.20], hairCol);
      drawPart(entityMat, GEO.cone, [0.02, 1.92, -0.02], [-0.25, 0, 0.22], [0.28, 0.36, 0.28], hairCol);
    } else {
      // Girl hair: swept bangs + style volume
      drawPart(entityMat, GEO.box, [0, 1.66, 0.28], [0.2, 0, 0], [0.58, 0.18, 0.22], hairCol);
      if (hairStyle === 'twintails') {
        const sway = Math.sin(t * 2.8 + nx) * 0.08;
        drawPart(entityMat, GEO.taper, [-0.46, 1.30, -0.14], [0, 0, 0.28 + sway], [0.26, 0.62, 0.26], hairCol);
        drawPart(entityMat, GEO.taper, [ 0.46, 1.30, -0.14], [0, 0,-0.28 - sway], [0.26, 0.62, 0.26], hairCol);
      } else if (hairStyle === 'long') {
        drawPart(entityMat, GEO.taper, [0, 1.18, -0.26], [0.12, 0, 0], [0.76, 0.82, 0.38], hairCol);
      } else {
        // bob
        drawPart(entityMat, GEO.sphere, [-0.34, 1.30, -0.04], [0, 0, 0], [0.30, 0.44, 0.44], hairCol);
        drawPart(entityMat, GEO.sphere, [ 0.34, 1.30, -0.04], [0, 0, 0], [0.30, 0.44, 0.44], hairCol);
      }
    }

    // Accessories
    if (acc === 'star') {
      drawPart(entityMat, GEO.octa, [0.28, 1.72, 0.28], [0, t * 1.4, 0], [0.18, 0.18, 0.10], [1.0, 0.90, 0.25], [0.5, 0.4, 0.05]);
    } else if (acc === 'ribbon') {
      drawPart(entityMat, GEO.box, [-0.14, 1.80, 0.02], [0, 0, 0.25], [0.26, 0.14, 0.14], accentCol);
      drawPart(entityMat, GEO.box, [ 0.14, 1.80, 0.02], [0, 0,-0.25], [0.26, 0.14, 0.14], accentCol);
      drawPart(entityMat, GEO.sphere, [0, 1.80, 0.06], [0, 0, 0], [0.12, 0.12, 0.12], accentCol);
    } else if (acc === 'pearl') {
      drawPart(entityMat, GEO.sphere, [0, 1.80, 0.24], [0, 0, 0], [0.14, 0.14, 0.14], [0.95, 0.98, 1.0], [0.3, 0.35, 0.4]);
    } else if (acc === 'scarf') {
      drawPart(entityMat, GEO.cyl, [0, 1.06, 0.02], [0, 0, 0], [0.64, 0.18, 0.56], accentCol);
      drawPart(entityMat, GEO.box, [0.20, 0.86, 0.28], [0.15, 0, -0.2], [0.18, 0.38, 0.08], accentCol);
    } else if (acc === 'goggles') {
      drawPart(entityMat, GEO.cyl, [-0.18, 1.66, 0.34], [Math.PI/2, 0, 0], [0.24, 0.10, 0.24], accentCol);
      drawPart(entityMat, GEO.cyl, [ 0.18, 1.66, 0.34], [Math.PI/2, 0, 0], [0.24, 0.10, 0.24], accentCol);
      drawPart(entityMat, GEO.cyl, [-0.18, 1.66, 0.39], [Math.PI/2, 0, 0], [0.16, 0.04, 0.16], [0.4, 0.92, 1.0], [0.2, 0.5, 0.7]);
      drawPart(entityMat, GEO.cyl, [ 0.18, 1.66, 0.39], [Math.PI/2, 0, 0], [0.16, 0.04, 0.16], [0.4, 0.92, 1.0], [0.2, 0.5, 0.7]);
    } else if (acc === 'cape') {
      drawPart(entityMat, GEO.box, [0, 0.72, -0.34], [0.18, 0, 0], [0.64, 0.76, 0.08], accentCol);
    }

    // Distance-cull tiny eye/sparkle sub-parts beyond 24 units for mobile FPS
    if (dist < 24) {
      if (blinking) {
        drawPart(entityMat, GEO.box, [-0.16, 1.41, 0.33], [0, 0, 0], [0.15, 0.03, 0.04], [0.18, 0.14, 0.16]);
        drawPart(entityMat, GEO.box, [ 0.16, 1.41, 0.33], [0, 0, 0], [0.15, 0.03, 0.04], [0.18, 0.14, 0.16]);
      } else {
        // Oval sclera + colored iris + tiny white eye sparkle
        drawPart(entityMat, GEO.sphere, [-0.16, 1.42, 0.32], [0, 0, 0], [0.15, 0.19, 0.06], [1.0, 1.0, 1.0]);
        drawPart(entityMat, GEO.sphere, [ 0.16, 1.42, 0.32], [0, 0, 0], [0.15, 0.19, 0.06], [1.0, 1.0, 1.0]);
        drawPart(entityMat, GEO.sphere, [-0.16, 1.41, 0.35], [0, 0, 0], [0.09, 0.12, 0.04], eyeCol);
        drawPart(entityMat, GEO.sphere, [ 0.16, 1.41, 0.35], [0, 0, 0], [0.09, 0.12, 0.04], eyeCol);
        drawPart(entityMat, GEO.sphere, [-0.13, 1.46, 0.37], [0, 0, 0], [0.035, 0.035, 0.02], [1, 1, 1], [0.9, 0.9, 0.9]);
        drawPart(entityMat, GEO.sphere, [ 0.19, 1.46, 0.37], [0, 0, 0], [0.035, 0.035, 0.02], [1, 1, 1], [0.9, 0.9, 0.9]);
      }
      // Soft cheek blush (alpha=0.45)
      drawPart(entityMat, GEO.sphere, [-0.26, 1.31, 0.30], [0, 0, 0], [0.12, 0.07, 0.04], [1.0, 0.54, 0.60], [0.22, 0.05, 0.06], 0.45);
      drawPart(entityMat, GEO.sphere, [ 0.26, 1.31, 0.30], [0, 0, 0], [0.12, 0.07, 0.04], [1.0, 0.54, 0.60], [0.22, 0.05, 0.06], 0.45);
    }
  }

  function drawMonster(m) {
    if(!m.alive&&m.defeatedAnim>=1) return;
    const sc=m.alive?1:Math.max(0.01,1-m.defeatedAnim), bounce=Math.abs(Math.sin(m.bobPhase))*0.3, gh=getGroundHeight(m.x,m.z);
    if(gh>-100&&m.alive){drawShadow(m.x,gh,m.z,0.9);if(Math.hypot(state.player.x-m.x,state.player.z-m.z)<5.2)drawPart(null,GEO.cyl,[m.x,gh+0.05,m.z],[0,0,0],[2.4,0.04,2.4],[1,0.85,0.2],[0.6,0.45,0.05],0.65);}
    Mat4.fromTRS(entityMat,[m.x,m.y+0.8+bounce,m.z],[0,Math.atan2(state.player.x-m.x,state.player.z-m.z),0],[sc,sc,sc]);
    if (m.kind==='mummy') {
      drawPart(entityMat,GEO.box,[0,0.2,0],[0,0,0],[1.0,1.6,0.85],[0.92,0.85,0.65]);
      drawPart(entityMat,GEO.box,[0,0.5,0],[0,0,0],[1.06,0.25,0.9],[0.96,0.78,0.18],[0.3,0.2,0]);
      drawPart(entityMat,GEO.sphere,[-0.22,0.65,0.45],[0,0,0],[0.2,0.2,0.12],[0.2,0.95,1],[0.2,0.7,0.9]);
      drawPart(entityMat,GEO.sphere,[ 0.22,0.65,0.45],[0,0,0],[0.2,0.2,0.12],[0.2,0.95,1],[0.2,0.7,0.9]);
    } else if (m.kind==='scarab') {
      drawPart(entityMat,GEO.sphere,[0,0,0],[0,0,0],[1.5,0.9,1.7],[0.15,0.65,0.88],[0.1,0.3,0.4]);
      drawPart(entityMat,GEO.octa,[0,0.55,0],[0,state.time*3,0],[0.6,0.4,0.6],[1,0.85,0.2],[0.5,0.4,0.1]);
    } else if (m.kind==='magma' || m.kind==='golem') {
      const c = m.kind==='golem' ? [0.22,0.18,0.25] : [0.95,0.32,0.12];
      drawPart(entityMat,GEO.box,[0,0.2,0],[0,0,0],[1.4,1.5,1.2],c,[0.45,0.12,0.02]);
      drawPart(entityMat,GEO.sphere,[-0.28,0.4,0.62],[0,0,0],[0.24,0.24,0.14],[1,0.92,0.2],[0.9,0.7,0.1]);
      drawPart(entityMat,GEO.sphere,[ 0.28,0.4,0.62],[0,0,0],[0.24,0.24,0.14],[1,0.92,0.2],[0.9,0.7,0.1]);
    } else if (m.kind==='jelly') {
      drawPart(entityMat,GEO.sphere,[0,0.2,0],[0,0,0],[1.5,1.0,1.5],[0.25,0.85,1],[0.2,0.55,0.85],0.86);
      for(let t=-1;t<=1;t++) drawPart(entityMat,GEO.cyl,[t*0.35,-0.5,0],[Math.sin(state.time*5+t)*0.2,0,0],[0.14,0.9,0.14],[0.65,0.95,1],[0.3,0.6,0.9]);
    } else if (m.kind==='squid') {
      drawPart(entityMat,GEO.cone,[0,0.35,0],[0,0,0],[1.35,1.5,1.35],[0.88,0.28,0.48],[0.25,0.05,0.15]);
      drawPart(entityMat,GEO.sphere,[-0.26,0.05,0.54],[0,0,0],[0.24,0.26,0.14],[1,0.95,0.35],[0.8,0.7,0.1]);
      drawPart(entityMat,GEO.sphere,[ 0.26,0.05,0.54],[0,0,0],[0.24,0.26,0.14],[1,0.95,0.35],[0.8,0.7,0.1]);
    } else {
      const bc=m.kind==='imp'?[0.38,0.18,0.58]:[0.52,0.22,0.74];
      drawPart(entityMat,GEO.sphere,[0,0,0],[0,0,0],[1.45,1.32,1.45],bc,[0.12,0.03,0.18]);
      drawPart(entityMat,GEO.cone,[-0.42,0.62,0.05],[0,0,0.35],[0.32,0.52,0.32],[0.32,0.12,0.48]);
      drawPart(entityMat,GEO.cone,[ 0.42,0.62,0.05],[0,0,-0.35],[0.32,0.52,0.32],[0.32,0.12,0.48]);
      drawPart(entityMat,GEO.sphere,[-0.26,0.12,0.62],[0,0,0],[0.24,0.26,0.14],[1,0.95,0.35],[0.8,0.7,0.1]);
      drawPart(entityMat,GEO.sphere,[ 0.26,0.12,0.62],[0,0,0],[0.24,0.26,0.14],[1,0.95,0.35],[0.8,0.7,0.1]);
    }
  }

  function drawBoss(w) {
    const bx = state.boss.x, by = state.boss.y, bz = state.boss.z;
    const t = state.time, bob = Math.sin(t * 2.2) * 0.22;
    const pedCols = {
      sky:[0.46,0.50,0.62], pyramid:[0.92,0.74,0.26], lava:[0.30,0.16,0.20], ocean:[0.22,0.56,0.68], balance:[0.38,0.32,0.64],
      clockwork:[0.58,0.44,0.26], frost:[0.62,0.86,0.96], harbor:[0.24,0.46,0.62], skyline:[0.56,0.72,0.48], citadel:[0.28,0.22,0.52]
    };
    const pedCol = pedCols[w] || pedCols.sky;
    drawShadow(bx, by, bz, 2.8);
    drawPart(null, GEO.cyl, [bx, by+0.35, bz], [0,0,0], [5.0,0.7,5.0], pedCol);
    drawPart(null, GEO.taper, [bx, by+0.95, bz], [0,0,0], [3.6,0.7,3.6], [pedCol[0]*0.8,pedCol[1]*0.8,pedCol[2]*0.8]);

    if (!state.boss.active) {
      // Purified Sanctuary Crystal when defeated
      drawPart(null, GEO.octa, [bx, by+3.4+bob, bz], [0,t*1.6,0], [1.7,2.4,1.7], [0.35,0.98,0.92], [0.2,0.75,0.72]);
      return;
    }

    const sway = Math.sin(t * 1.4) * 0.14;
    Mat4.fromTRS(entityMat, [bx, by + 1.35 + bob, bz], [0, sway, 0], [1,1,1]);

    if (w === 'sky') {
      // STAGE 1: SHADOW ARCHMAGE (暗影大法師)
      drawPart(entityMat, GEO.taper, [0,1.55,0], [0,0,0], [2.4,3.1,2.2], [0.22,0.14,0.42], [0.10,0.04,0.20]); // Dark robe
      drawPart(entityMat, GEO.box, [0,2.75,0], [0,0,0], [3.2,0.55,1.3], [0.38,0.18,0.62], [0.16,0.06,0.28]); // Shoulder mantle
      drawPart(entityMat, GEO.octa, [-1.85,2.55,0.15], [0,t*2.4,0], [0.75,0.95,0.75], [0.68,0.32,0.95], [0.3,0.12,0.5]); // Left pauldron gem
      drawPart(entityMat, GEO.octa, [ 1.85,2.55,0.15], [0,-t*2.4,0], [0.75,0.95,0.75], [0.68,0.32,0.95], [0.3,0.12,0.5]); // Right pauldron gem
      drawPart(entityMat, GEO.sphere, [0,3.45,0.05], [0,0,0], [1.45,1.45,1.45], [0.12,0.09,0.20]); // Shadow head
      drawPart(entityMat, GEO.sphere, [-0.32,3.52,0.68], [0,0,0], [0.30,0.20,0.18], [1,0.92,0.25], [1,0.85,0.15]); // Left eye
      drawPart(entityMat, GEO.sphere, [ 0.32,3.52,0.68], [0,0,0], [0.30,0.20,0.18], [1,0.92,0.25], [1,0.85,0.15]); // Right eye
      drawPart(entityMat, GEO.cyl, [0,4.05,0], [0,0,0], [2.8,0.24,2.8], [0.30,0.16,0.56]); // Hat brim
      drawPart(entityMat, GEO.cyl, [0,4.18,0], [0,0,0], [1.55,0.26,1.55], [0.98,0.82,0.22], [0.45,0.35,0.05]); // Gold hat band
      drawPart(entityMat, GEO.cone, [0,5.25,-0.08], [-0.14,0,0], [1.75,2.15,1.75], [0.34,0.18,0.62], [0.15,0.05,0.30]); // Wizard hat
      // Arcane Staff hovering on right side
      drawPart(entityMat, GEO.cyl, [2.15,2.2+Math.sin(t*3)*0.12,0.55], [0,0,-0.15], [0.22,3.6,0.22], [0.48,0.30,0.16]);
      drawPart(entityMat, GEO.octa, [2.42,4.15+Math.sin(t*3)*0.12,0.55], [0,t*3.8,0], [0.85,0.85,0.85], [0.45,0.95,1], [0.35,0.8,1]);
    }
    else if (w === 'pyramid') {
      // STAGE 2: SPHINX GUARDIAN (獅身人面算術王)
      drawPart(entityMat, GEO.box, [0,1.0,-0.35], [0,0,0], [2.6,1.7,3.4], [0.92,0.72,0.30]); // Lion body
      drawPart(entityMat, GEO.box, [-0.95,0.45,1.55], [0,0,0], [0.82,0.82,1.6], [0.94,0.76,0.34]); // Front left paw
      drawPart(entityMat, GEO.box, [ 0.95,0.45,1.55], [0,0,0], [0.82,0.82,1.6], [0.94,0.76,0.34]); // Front right paw
      drawPart(entityMat, GEO.cyl, [0,2.2,0.75], [0,0,0], [2.5,0.55,1.9], [0.14,0.42,0.82], [0.05,0.15,0.35]); // Royal collar
      drawPart(entityMat, GEO.sphere, [0,3.15,0.85], [0,0,0], [1.65,1.7,1.55], [0.95,0.78,0.38]); // Head
      // Pharaoh Nemes Headdress (Blue & Gold wings)
      drawPart(entityMat, GEO.box, [-1.25,2.75,0.55], [0,0,0.22], [0.78,2.25,1.25], [0.14,0.40,0.82]);
      drawPart(entityMat, GEO.box, [ 1.25,2.75,0.55], [0,0,-0.22], [0.78,2.25,1.25], [0.14,0.40,0.82]);
      drawPart(entityMat, GEO.box, [0,3.82,0.68], [0,0,0], [2.1,0.55,1.45], [0.98,0.82,0.20], [0.35,0.28,0.04]);
      drawPart(entityMat, GEO.cone, [0,4.35,1.15], [0.2,0,0], [0.46,0.92,0.46], [1.0,0.86,0.22], [0.5,0.38,0.05]); // Cobra crest
      // Glowing turquoise eyes + Sun Disk halo
      drawPart(entityMat, GEO.sphere, [-0.36,3.25,1.52], [0,0,0], [0.30,0.22,0.18], [0.25,0.98,0.92], [0.2,0.9,0.85]);
      drawPart(entityMat, GEO.sphere, [ 0.36,3.25,1.52], [0,0,0], [0.30,0.22,0.18], [0.25,0.98,0.92], [0.2,0.9,0.85]);
      drawPart(entityMat, GEO.cyl, [0,4.55,0.15], [Math.PI/2,t*0.6,0], [2.9,0.18,2.9], [1.0,0.84,0.22], [0.65,0.48,0.06], 0.72);
    }
    else if (w === 'lava') {
      // STAGE 3: INFERNO GEAR KING (炎魔齒輪王)
      drawPart(entityMat, GEO.box, [0,1.95,0], [0,0,0], [2.8,2.6,2.0], [0.24,0.18,0.22]); // Obsidian torso
      drawPart(entityMat, GEO.octa, [0,2.05,0.95], [0,t*2.8,0], [1.15,1.25,0.65], [1.0,0.38,0.08], [0.95,0.32,0.04]); // Molten chest core
      drawPart(entityMat, GEO.sphere, [0,3.65,0.12], [0,0,0], [1.6,1.45,1.5], [0.22,0.15,0.18]); // Demon head
      drawPart(entityMat, GEO.cone, [-0.92,4.48,0.1], [0,0,0.52], [0.58,1.55,0.58], [0.98,0.46,0.12], [0.5,0.18,0.02]); // Left horn
      drawPart(entityMat, GEO.cone, [ 0.92,4.48,0.1], [0,0,-0.52], [0.58,1.55,0.58], [0.98,0.46,0.12], [0.5,0.18,0.02]); // Right horn
      drawPart(entityMat, GEO.sphere, [-0.36,3.70,0.78], [0,0,0], [0.34,0.20,0.20], [1,0.88,0.18], [1,0.65,0.08]); // Left fiery eye
      drawPart(entityMat, GEO.sphere, [ 0.36,3.70,0.78], [0,0,0], [0.34,0.20,0.20], [1,0.88,0.18], [1,0.65,0.08]); // Right fiery eye
      // Spinning Gear Shoulder Rings
      [-2.15, 2.15].forEach((gx, gi) => {
        drawPart(entityMat, GEO.cyl, [gx,2.75,-0.25], [Math.PI/2,t*(gi===0?2.2:-2.2),0], [1.75,0.36,1.75], [0.46,0.40,0.38]);
        drawPart(entityMat, GEO.cyl, [gx,2.75,-0.25], [Math.PI/2,0,0], [0.75,0.48,0.75], [1.0,0.45,0.1], [0.8,0.28,0.03]);
      });
      // Floating Fire Gauntlets
      const fistBob = Math.sin(t*3.8)*0.28;
      drawPart(entityMat, GEO.box, [-2.35,1.25+fistBob,1.05], [0,0.3,0], [1.05,1.05,1.15], [0.32,0.20,0.22], [0.55,0.16,0.02]);
      drawPart(entityMat, GEO.box, [ 2.35,1.25-fistBob,1.05], [0,-0.3,0], [1.05,1.05,1.15], [0.32,0.20,0.22], [0.55,0.16,0.02]);
    }
    else if (w === 'ocean') {
      // STAGE 4: TIDAL LEVIATHAN (潮汐海龍王)
      // Coiled serpent torso segments
      drawPart(entityMat, GEO.sphere, [0,0.85,-0.4], [0,0,0], [2.4,1.35,2.4], [0.10,0.52,0.74]);
      drawPart(entityMat, GEO.sphere, [Math.sin(t*2)*0.18,1.85,-0.1], [0,0,0], [2.05,1.45,1.95], [0.14,0.68,0.86]);
      drawPart(entityMat, GEO.sphere, [-Math.sin(t*2)*0.15,2.95,0.35], [0,0,0], [1.85,1.55,1.95], [0.18,0.78,0.92]);
      // Sea Dragon Head & Snout
      drawPart(entityMat, GEO.box, [0,3.65,0.95], [0,0,0], [1.65,1.25,1.95], [0.14,0.72,0.88]);
      drawPart(entityMat, GEO.sphere, [-0.46,3.82,1.62], [0,0,0], [0.32,0.26,0.22], [1,0.94,0.32], [1,0.85,0.15]); // Left eye
      drawPart(entityMat, GEO.sphere, [ 0.46,3.82,1.62], [0,0,0], [0.32,0.26,0.22], [1,0.94,0.32], [1,0.85,0.15]); // Right eye
      // Golden Trident Crown
      drawPart(entityMat, GEO.cone, [0,4.85,0.75], [0,0,0], [0.44,1.45,0.44], [1.0,0.84,0.22], [0.55,0.42,0.06]);
      drawPart(entityMat, GEO.cone, [-0.62,4.55,0.75], [0,0,0.38], [0.36,1.15,0.36], [1.0,0.84,0.22], [0.45,0.34,0.04]);
      drawPart(entityMat, GEO.cone, [ 0.62,4.55,0.75], [0,0,-0.38], [0.36,1.15,0.36], [1.0,0.84,0.22], [0.45,0.34,0.04]);
      // Bioluminescent Coral Fins
      const flap = Math.sin(t*3.2)*0.22;
      drawPart(entityMat, GEO.octa, [-1.75,2.55+flap,0.1], [0,0,0.55], [1.65,0.85,0.45], [0.96,0.42,0.76], [0.5,0.18,0.4]);
      drawPart(entityMat, GEO.octa, [ 1.75,2.55-flap,0.1], [0,0,-0.55], [1.65,0.85,0.45], [0.35,0.96,1.0], [0.15,0.55,0.65]);
      drawPart(entityMat, GEO.octa, [0,3.2,-0.85], [0,0,0], [0.45,1.8,0.95], [0.42,0.98,0.92], [0.2,0.65,0.6]);
    }
    else if (w === 'balance') {
      // STAGE 5: EQUILIBRIUM ASTRAL (平衡星神)
      drawPart(entityMat, GEO.taper, [0,1.65,0], [0,0,0], [2.2,3.1,2.0], [0.30,0.22,0.62], [0.14,0.08,0.30]); // Astral robe
      drawPart(entityMat, GEO.box, [0,2.85,0], [0,0,0], [3.3,0.42,1.1], [0.96,0.82,0.26], [0.40,0.30,0.05]); // Golden collar
      drawPart(entityMat, GEO.sphere, [0,3.75,0.05], [0,0,0], [1.5,1.5,1.5], [0.95,0.92,1.0], [0.32,0.24,0.5]); // Celestial head
      drawPart(entityMat, GEO.octa, [-0.34,3.80,0.72], [0,0,0], [0.30,0.28,0.16], [1,0.90,0.25], [1,0.85,0.15]); // Star eye L
      drawPart(entityMat, GEO.octa, [ 0.34,3.80,0.72], [0,0,0], [0.30,0.28,0.16], [1,0.90,0.25], [1,0.85,0.15]); // Star eye R
      // Giant Rotating Astral Halo behind head
      drawPart(entityMat, GEO.cyl, [0,3.75,-0.55], [Math.PI/2,t*0.9,0], [3.8,0.16,3.8], [1.0,0.86,0.28], [0.65,0.50,0.10], 0.58);
      drawPart(entityMat, GEO.octa, [0,4.95,0.05], [0,t*2.8,0], [0.78,0.98,0.78], [1,0.92,0.32], [0.75,0.62,0.12]); // Crown star
      // Orbiting Balanced Twin Mini-Scales (Gold Left / Cyan Right)
      const scBob = Math.sin(t*3)*0.18;
      drawPart(entityMat, GEO.cyl, [-2.45,2.25+scBob,0.2], [0,0,0], [1.25,0.20,1.25], [1,0.84,0.22], [0.45,0.35,0.05]);
      drawPart(entityMat, GEO.octa, [-2.45,2.75+scBob,0.2], [0,t*2.4,0], [0.58,0.72,0.58], [1,0.92,0.3], [0.65,0.5,0.08]);
      drawPart(entityMat, GEO.cyl, [ 2.45,2.25-scBob,0.2], [0,0,0], [1.25,0.20,1.25], [0.32,0.92,1.0], [0.15,0.45,0.55]);
      drawPart(entityMat, GEO.octa, [ 2.45,2.75-scBob,0.2], [0,-t*2.4,0], [0.58,0.72,0.58], [0.45,0.96,1], [0.25,0.65,0.8]);
    }
    else if (w === 'clockwork') {
      // STAGE 6: CHRONOS PENDULUM (時光擺鐘王)
      drawPart(entityMat, GEO.box, [0,1.85,0], [0,0,0], [2.4,3.4,1.65], [0.54,0.34,0.18]); // Grandfather-clock torso
      drawPart(entityMat, GEO.box, [0,1.85,0.84], [0,0,0], [1.75,2.55,0.12], [0.20,0.14,0.10]); // Recessed inner frame
      // Swinging brass pendulum
      const pAng = Math.sin(t * 2.8) * 0.42;
      drawPart(entityMat, GEO.cyl, [Math.sin(pAng)*0.85,1.55,0.96], [0,0,pAng], [0.14,1.85,0.14], [0.95,0.78,0.28], [0.35,0.24,0.05]);
      drawPart(entityMat, GEO.cyl, [Math.sin(pAng)*1.55,0.85,0.98], [Math.PI/2,0,0], [0.92,0.20,0.92], [1.0,0.84,0.24], [0.5,0.38,0.06]);
      // Clock face head & rotating Roman halo
      drawPart(entityMat, GEO.cyl, [0,3.85,0.12], [Math.PI/2,0,0], [1.9,0.52,1.9], [0.96,0.92,0.80]);
      drawPart(entityMat, GEO.box, [0,4.08,0.42], [0,0,t*1.2], [0.12,0.65,0.08], [0.2,0.18,0.16]); // Hour/min hands
      drawPart(entityMat, GEO.box, [0.18,3.85,0.42], [0,0,-t*3.2], [0.10,0.78,0.08], [0.85,0.22,0.18]);
      drawPart(entityMat, GEO.cyl, [0,3.85,-0.55], [Math.PI/2,t*0.65,0], [3.6,0.18,3.6], [0.92,0.72,0.28], [0.42,0.28,0.04], 0.68);
      for (let i = 0; i < 6; i++) {
        const a = t * 0.65 + (i / 6) * Math.PI * 2;
        drawPart(entityMat, GEO.box, [Math.cos(a)*1.95, 3.85 + Math.sin(a)*1.95, -0.52], [0,0,a], [0.35,0.16,0.2], [1,0.88,0.32], [0.5,0.38,0.06]);
      }
      // Hourglass crown
      drawPart(entityMat, GEO.cone, [0,5.05,0.1], [Math.PI,0,0], [0.95,0.68,0.95], [0.98,0.82,0.28], [0.35,0.28,0.04]);
      drawPart(entityMat, GEO.cone, [0,5.55,0.1], [0,0,0], [0.95,0.68,0.95], [0.45,0.95,1.0], [0.25,0.55,0.72]);
      // Side gears
      [-1.95, 1.95].forEach((gx, gi) => {
        drawPart(entityMat, GEO.cyl, [gx,2.65,-0.1], [Math.PI/2,t*(gi===0?2.0:-2.0),0], [1.45,0.28,1.45], [0.82,0.64,0.26]);
      });
    }
    else if (w === 'frost') {
      // STAGE 7: PRISM FROST QUEEN (極光冰晶女王)
      drawPart(entityMat, GEO.taper, [0,1.65,0], [0,0,0], [2.8,3.2,2.4], [0.56,0.88,0.98], [0.18,0.42,0.62]); // Diamond crystal gown
      drawPart(entityMat, GEO.octa, [0,1.85,0.25], [0,t*1.6,0], [1.85,2.4,1.35], [0.78,0.96,1.0], [0.25,0.55,0.75], 0.55);
      drawPart(entityMat, GEO.box, [0,2.95,0], [0,0,0], [2.4,0.42,1.15], [0.86,0.96,1.0], [0.32,0.58,0.75]); // Frost collar
      drawPart(entityMat, GEO.sphere, [0,3.82,0.06], [0,0,0], [1.42,1.45,1.38], [0.92,0.96,1.0], [0.18,0.30,0.45]); // Head
      drawPart(entityMat, GEO.sphere, [-0.30,3.88,0.68], [0,0,0], [0.26,0.22,0.14], [0.35,0.95,1.0], [0.25,0.85,1.0]); // Eye L
      drawPart(entityMat, GEO.sphere, [ 0.30,3.88,0.68], [0,0,0], [0.26,0.22,0.14], [0.35,0.95,1.0], [0.25,0.85,1.0]); // Eye R
      // Prism crown
      drawPart(entityMat, GEO.cone, [0,4.85,0.05], [0,0,0], [0.46,1.15,0.46], [0.72,0.96,1.0], [0.45,0.78,1.0]);
      drawPart(entityMat, GEO.cone, [-0.52,4.62,0.05], [0,0,0.34], [0.36,0.88,0.36], [0.68,0.62,1.0], [0.38,0.32,0.75]);
      drawPart(entityMat, GEO.cone, [ 0.52,4.62,0.05], [0,0,-0.34], [0.36,0.88,0.36], [0.68,0.62,1.0], [0.38,0.32,0.75]);
      // Twin crystalline ice wings
      const wFlap = Math.sin(t * 2.6) * 0.18;
      drawPart(entityMat, GEO.octa, [-2.25,2.95+wFlap,-0.55], [0,0.25,0.48], [2.4,1.25,0.28], [0.62,0.92,1.0], [0.28,0.62,0.88], 0.78);
      drawPart(entityMat, GEO.octa, [ 2.25,2.95+wFlap,-0.55], [0,-0.25,-0.48], [2.4,1.25,0.28], [0.62,0.92,1.0], [0.28,0.62,0.88], 0.78);
      drawPart(entityMat, GEO.octa, [-1.85,1.85-wFlap,-0.55], [0,0.2,0.72], [1.75,0.85,0.24], [0.58,0.98,0.84], [0.22,0.62,0.52], 0.70);
      drawPart(entityMat, GEO.octa, [ 1.85,1.85-wFlap,-0.55], [0,-0.2,-0.72], [1.75,0.85,0.24], [0.58,0.98,0.84], [0.22,0.62,0.52], 0.70);
    }
    else if (w === 'harbor') {
      // STAGE 8: KRAKEN MERCHANT (星港海商王)
      drawPart(entityMat, GEO.box, [0,1.75,0], [0,0,0], [2.9,2.4,2.2], [0.38,0.24,0.16]); // Armored hull torso
      drawPart(entityMat, GEO.box, [0,2.55,0.95], [0,0,0], [2.4,0.55,0.55], [0.92,0.74,0.24], [0.35,0.24,0.04]); // Brass trim
      // Coin-chest shoulders
      [-2.05, 2.05].forEach((sx) => {
        drawPart(entityMat, GEO.box, [sx,2.55,0], [0,0,0], [1.15,0.95,1.05], [0.56,0.34,0.16]);
        drawPart(entityMat, GEO.cyl, [sx,3.06,0], [0,0,0], [0.72,0.24,0.72], [1.0,0.86,0.22], [0.52,0.40,0.06]); // Overflowing gold
      });
      // Billowing sail cape
      drawPart(entityMat, GEO.box, [0,2.65,-1.25], [-0.18+Math.sin(t*2.4)*0.08,0,0], [3.1,3.2,0.20], [0.96,0.94,0.86], [0.12,0.14,0.18]);
      // Head + Brass spyglass eye + Captain tricorne
      drawPart(entityMat, GEO.sphere, [0,3.55,0.12], [0,0,0], [1.55,1.45,1.5], [0.18,0.48,0.68]);
      drawPart(entityMat, GEO.cyl, [-0.36,3.62,0.88], [Math.PI/2,0,0], [0.42,0.62,0.42], [0.95,0.76,0.24], [0.45,0.35,0.05]); // Spyglass eye
      drawPart(entityMat, GEO.sphere, [-0.36,3.62,1.18], [0,0,0], [0.24,0.24,0.12], [0.35,0.98,0.92], [0.28,0.85,0.9]);
      drawPart(entityMat, GEO.sphere, [ 0.36,3.62,0.78], [0,0,0], [0.26,0.22,0.16], [1.0,0.92,0.28], [0.9,0.75,0.1]);
      drawPart(entityMat, GEO.cyl, [0,4.28,0.05], [0,0,0], [2.6,0.42,1.8], [0.16,0.22,0.36]);
      drawPart(entityMat, GEO.octa, [0,4.58,0.72], [0,0,0], [0.48,0.48,0.20], [1.0,0.86,0.22], [0.5,0.38,0.05]);
      // Lower tentacles
      for (let i = -2; i <= 2; i++) {
        drawPart(entityMat, GEO.cyl, [i*0.58,0.42,0.6+Math.sin(t*3+i)*0.22], [0.55,0,i*0.18], [0.34,1.15,0.34], [0.22,0.58,0.78]);
      }
    }
    else if (w === 'skyline') {
      // STAGE 9: GALE WEAVER (雲頂織風者)
      drawPart(entityMat, GEO.cyl, [0,1.95,0], [0,0,0], [2.6,2.8,2.6], [0.76,0.72,0.64]); // Millstone body
      drawPart(entityMat, GEO.cyl, [0,1.95,0], [0,0,0], [2.78,0.36,2.78], [0.52,0.36,0.20]); // Wood band
      drawPart(entityMat, GEO.sphere, [0,3.68,0.1], [0,0,0], [1.45,1.45,1.45], [0.94,0.90,0.82]); // Head
      drawPart(entityMat, GEO.sphere, [-0.30,3.72,0.76], [0,0,0], [0.26,0.22,0.14], [0.28,0.92,0.74], [0.2,0.75,0.58]);
      drawPart(entityMat, GEO.sphere, [ 0.30,3.72,0.76], [0,0,0], [0.26,0.22,0.14], [0.28,0.92,0.74], [0.2,0.75,0.58]);
      // Golden wheat crown
      for (let i = -2; i <= 2; i++) {
        drawPart(entityMat, GEO.cone, [i*0.32,4.55,0.08], [0,0,-i*0.18], [0.24,0.92,0.24], [1.0,0.84,0.28], [0.42,0.34,0.05]);
      }
      // 4 Spinning wooden sail wings on back
      for (let i = 0; i < 4; i++) {
        const a = t * 1.65 + (i / 4) * Math.PI * 2;
        const cx = Math.cos(a) * 1.85, cy = 2.65 + Math.sin(a) * 1.85;
        drawPart(entityMat, GEO.box, [cx, cy, -1.45], [0,0,a], [2.8,0.32,0.16], [0.54,0.34,0.18]);
        drawPart(entityMat, GEO.box, [cx, cy+0.12, -1.48], [0,0,a], [2.5,0.76,0.08], [0.98,0.95,0.86], [0.15,0.15,0.1]);
      }
      drawPart(entityMat, GEO.cyl, [0,2.65,-1.4], [Math.PI/2,0,0], [0.85,0.55,0.85], [0.96,0.78,0.24]);
    }
    else {
      // STAGE 10: PRIME SOVEREIGN (質數星穹之主)
      drawPart(entityMat, GEO.octa, [0,2.35,0], [t*0.8,t*1.2,0], [2.5,3.2,2.5], [0.34,0.22,0.72], [0.22,0.12,0.48]); // Faceted polyhedron core
      drawPart(entityMat, GEO.octa, [0,2.35,0], [-t*1.4,t*0.9,0], [1.55,1.95,1.55], [0.42,0.96,1.0], [0.32,0.72,0.95], 0.80);
      drawPart(entityMat, GEO.sphere, [0,4.15,0.05], [0,0,0], [1.35,1.35,1.35], [1.0,0.92,0.72], [0.45,0.36,0.12]); // Sovereign head
      drawPart(entityMat, GEO.octa, [-0.28,4.18,0.68], [0,0,0], [0.26,0.26,0.14], [0.35,0.98,1.0], [0.3,0.9,1.0]);
      drawPart(entityMat, GEO.octa, [ 0.28,4.18,0.68], [0,0,0], [0.26,0.26,0.14], [0.35,0.98,1.0], [0.3,0.9,1.0]);
      // Orbiting golden & cyan ratio rings
      drawPart(entityMat, GEO.cyl, [0,2.65,0], [Math.PI/2 + Math.sin(t)*0.35, t*1.1, 0], [4.2,0.16,4.2], [1.0,0.84,0.26], [0.65,0.48,0.08], 0.72);
      drawPart(entityMat, GEO.cyl, [0,2.65,0], [Math.cos(t*0.9)*0.55, -t*1.3, 0.55], [3.6,0.14,3.6], [0.36,0.95,1.0], [0.22,0.68,0.92], 0.72);
      // Dual scepters
      const sBob = Math.sin(t*3.2)*0.22;
      drawPart(entityMat, GEO.cyl, [-2.55,2.45+sBob,0.45], [0,0,0.18], [0.18,3.2,0.18], [0.96,0.80,0.26]);
      drawPart(entityMat, GEO.octa, [-2.82,4.12+sBob,0.45], [0,t*3.0,0], [0.72,0.72,0.72], [1.0,0.90,0.28], [0.75,0.60,0.12]);
      drawPart(entityMat, GEO.cyl, [ 2.55,2.45-sBob,0.45], [0,0,-0.18], [0.18,3.2,0.18], [0.36,0.92,1.0]);
      drawPart(entityMat, GEO.octa, [ 2.82,4.12-sBob,0.45], [0,-t*3.0,0], [0.72,0.72,0.72], [0.42,0.98,1.0], [0.28,0.75,0.95]);
    }

    // 3 Orbiting HP Shield Crystals (visually match remaining state.boss.hp!)
    for (let i = 0; i < state.boss.hp; i++) {
      const a = t * 1.9 + (i / Math.max(1, state.boss.hp)) * Math.PI * 2;
      const sx = bx + Math.cos(a) * 3.15;
      const sy = by + 3.25 + Math.sin(t * 3 + i * 2) * 0.25;
      const sz = bz + Math.sin(a) * 3.15;
      drawPart(null, GEO.octa, [sx, sy, sz], [0, t * 3.5, 0], [0.62, 0.92, 0.62], [0.45, 0.98, 1.0], [0.32, 0.78, 0.95]);
    }
  }

  const BIOMES = {
    sky:       { zenith:[0.18,0.56,0.96], horizon:[0.58,0.86,1.0], fog:[0.62,0.86,0.99], hemiLow:[0.30,0.42,0.56], hemiHigh:[0.98,1.0,1.0], rim:[0.98,0.96,0.84], rimS:0.32, fogS:56, fogE:142, sun:[0.55,0.82,0.42], aurora:0.0, mote:[1.0,0.78,0.88], moteEm:[0.45,0.22,0.32], moteGeo:'octa' },
    pyramid:   { zenith:[0.86,0.48,0.20], horizon:[0.98,0.74,0.42], fog:[0.96,0.74,0.44], hemiLow:[0.48,0.32,0.20], hemiHigh:[1.0,0.95,0.82], rim:[1.0,0.88,0.58], rimS:0.36, fogS:52, fogE:138, sun:[0.68,0.68,0.28], aurora:0.0, mote:[1.0,0.86,0.45], moteEm:[0.42,0.30,0.08], moteGeo:'sphere' },
    lava:      { zenith:[0.12,0.03,0.06], horizon:[0.42,0.12,0.08], fog:[0.26,0.08,0.10], hemiLow:[0.48,0.16,0.08], hemiHigh:[0.72,0.36,0.24], rim:[1.0,0.52,0.18], rimS:0.44, fogS:44, fogE:126, sun:[0.35,0.72,0.55], aurora:0.0, mote:[1.0,0.55,0.12], moteEm:[0.90,0.35,0.05], moteGeo:'octa' },
    ocean:     { zenith:[0.03,0.14,0.32], horizon:[0.08,0.38,0.62], fog:[0.06,0.30,0.52], hemiLow:[0.14,0.36,0.52], hemiHigh:[0.62,0.95,1.0], rim:[0.45,0.96,1.0], rimS:0.40, fogS:46, fogE:130, sun:[0.32,0.92,0.22], aurora:0.0, mote:[0.55,0.95,1.0], moteEm:[0.30,0.70,0.90], moteGeo:'sphere' },
    balance:   { zenith:[0.07,0.06,0.22], horizon:[0.24,0.18,0.48], fog:[0.18,0.14,0.40], hemiLow:[0.22,0.20,0.46], hemiHigh:[0.86,0.82,1.0], rim:[1.0,0.90,0.48], rimS:0.38, fogS:50, fogE:138, sun:[0.48,0.86,0.32], aurora:0.75, mote:[1.0,0.96,0.68], moteEm:[0.80,0.72,0.30], moteGeo:'octa' },
    clockwork: { zenith:[0.22,0.16,0.12], horizon:[0.66,0.46,0.24], fog:[0.52,0.38,0.22], hemiLow:[0.38,0.26,0.16], hemiHigh:[1.0,0.90,0.68], rim:[1.0,0.80,0.36], rimS:0.38, fogS:50, fogE:136, sun:[0.62,0.76,0.38], aurora:0.0, mote:[1.0,0.82,0.32], moteEm:[0.68,0.48,0.10], moteGeo:'octa' },
    frost:     { zenith:[0.08,0.20,0.42], horizon:[0.42,0.72,0.92], fog:[0.36,0.64,0.84], hemiLow:[0.32,0.48,0.68], hemiHigh:[0.92,0.98,1.0], rim:[0.58,0.98,1.0], rimS:0.42, fogS:52, fogE:140, sun:[0.45,0.82,0.45], aurora:0.95, mote:[0.92,0.98,1.0], moteEm:[0.42,0.72,0.92], moteGeo:'octa' },
    harbor:    { zenith:[0.14,0.40,0.74], horizon:[0.88,0.70,0.56], fog:[0.64,0.72,0.84], hemiLow:[0.26,0.38,0.52], hemiHigh:[0.98,0.92,0.86], rim:[1.0,0.88,0.68], rimS:0.34, fogS:54, fogE:142, sun:[0.70,0.62,0.35], aurora:0.0, mote:[0.78,0.96,1.0], moteEm:[0.28,0.56,0.72], moteGeo:'sphere' },
    skyline:   { zenith:[0.24,0.62,0.96], horizon:[0.74,0.92,0.94], fog:[0.70,0.88,0.96], hemiLow:[0.34,0.46,0.38], hemiHigh:[1.0,0.99,0.90], rim:[1.0,0.94,0.64], rimS:0.32, fogS:58, fogE:146, sun:[0.52,0.86,0.42], aurora:0.0, mote:[1.0,0.94,0.52], moteEm:[0.62,0.54,0.12], moteGeo:'sphere' },
    citadel:   { zenith:[0.05,0.03,0.18], horizon:[0.20,0.14,0.42], fog:[0.14,0.10,0.34], hemiLow:[0.20,0.18,0.44], hemiHigh:[0.82,0.88,1.0], rim:[0.46,0.96,1.0], rimS:0.46, fogS:50, fogE:140, sun:[0.42,0.88,0.36], aurora:1.0, mote:[0.78,0.92,1.0], moteEm:[0.52,0.62,0.95], moteGeo:'octa' }
  };

  function render() {
    resize(); const w = state.worldId, bm = BIOMES[w] || BIOMES.sky;
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    gl.clearColor(bm.fog[0], bm.fog[1], bm.fog[2], 1.0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    drawSkyBackdrop(bm.zenith, bm.horizon, bm.fog, state.time, bm.aurora, state.camYaw);

    const aspect = canvas.width / Math.max(1, canvas.height);
    Mat4.perspective(projMat, Math.PI/3.4, aspect, 0.3, 180);
    const eye = [state.camPos[0]+state.kickOffset[0], state.camPos[1]+state.kickOffset[1], state.camPos[2]];
    Mat4.lookAt(viewMat, eye, [state.player.x, state.player.y+1.5, state.player.z], [0,1,0]);
    Mat4.multiply(vpMat, projMat, viewMat);
    gl.uniformMatrix4fv(LOC.uProj,false,projMat); gl.uniformMatrix4fv(LOC.uView,false,viewMat);
    gl.uniform3fv(LOC.uCamPos,eye); gl.uniform3fv(LOC.uSunDir,bm.sun); gl.uniform3fv(LOC.uFogColor,bm.fog);
    gl.uniform3fv(LOC.uHemiLow,bm.hemiLow); gl.uniform3fv(LOC.uHemiHigh,bm.hemiHigh);
    gl.uniform3fv(LOC.uRimColor,bm.rim); gl.uniform1f(LOC.uRimStrength,bm.rimS);
    gl.uniform1f(LOC.uFogStart,bm.fogS); gl.uniform1f(LOC.uFogEnd,bm.fogE); gl.uniform1f(LOC.uTime,state.time);

    // Subtle Sun/Moon disc in upper horizon sky
    const discCol = (w==='balance'||w==='frost'||w==='citadel') ? [0.92,0.96,1.0] : (w==='lava' ? [1.0,0.42,0.18] : [1.0,0.94,0.62]);
    drawPart(null,GEO.sphere,[bm.sun[0]*82,bm.sun[1]*62+8,-92],[0,0,0],[7.5,7.5,7.5],discCol,discCol,0.82);

    // ================= STAGE 1: SKY MEADOW =================
    if (w === 'sky') {
      drawPart(null,GEO.cyl,[0,-0.55,0],[0,0,0],[23,1.1,23],[0.30,0.76,0.32]);
      drawPart(null,GEO.cyl,[0,-1.05,0],[0,0,0],[22.2,0.5,22.2],[0.52,0.46,0.38]); // Rim bevel
      drawPart(null,GEO.islandCone,[0,-4.6,0],[0,0,0],[11.2,7.2,11.2],[0.46,0.43,0.40]);
      drawPart(null,GEO.cyl,[-6.5,0.7,3.5],[0,0,0],[6.2,1.4,6.2],[0.34,0.80,0.34]);
      drawPart(null,GEO.cyl,[0,-0.55,-31],[0,0,0],[21.2,1.1,21.2],[0.32,0.74,0.38]);
      drawPart(null,GEO.cyl,[0,-1.05,-31],[0,0,0],[20.4,0.5,20.4],[0.48,0.44,0.42]); // Rim bevel
      drawPart(null,GEO.islandCone,[0,-4.5,-31],[0,0,0],[10.4,7.0,10.4],[0.44,0.42,0.44]);
      // Archway & 3 Stepping Pads + Glowing Rune Beacon
      drawPart(null,GEO.box,[-2.8,2.3,-10.5],[0,0,0],[1.2,4.6,1.2],[0.66,0.65,0.60]);
      drawPart(null,GEO.box,[ 2.8,2.3,-10.5],[0,0,0],[1.2,4.6,1.2],[0.66,0.65,0.60]);
      drawPart(null,GEO.box,[ 0.0,4.7,-10.5],[0,0,0],[7.2,1.1,1.4],[0.68,0.67,0.62]);
      const archCol = state.stageUnlocked ? [0.30,0.98,0.58] : [1.0,0.84,0.28];
      drawPart(null,GEO.octa,[0,6.1+Math.sin(state.time*3)*0.18,-10.5],[0,state.time*2.2,0],[0.72,0.95,0.72],archCol,[archCol[0]*0.55,archCol[1]*0.55,archCol[2]*0.55]);
      state.pads.forEach(pad=>{const c=state.stageUnlocked?[0.4,0.95,0.55]:(pad.active?[1,0.92,0.3]:[0.82,0.78,0.68]);drawPart(null,GEO.cyl,[pad.x,0.12,pad.z],[0,0,0],[2.4,0.24,2.4],c,[0.25,0.2,0.04]);});
      for(let i=0;i<5;i++){const tz=-11.8-i*2.15,t=Math.max(0,Math.min(1,state.bridgeAnim*1.45-i*0.12)),e=1-Math.pow(1-t,3),sx=(i%2===0?-1:1)*(3.5+i*0.7),sy=-2.4+Math.sin(state.time*2.2+i)*0.3;drawPart(null,GEO.box,[sx*(1-e),sy*(1-e)-0.22*e,tz],[0,0,(1-e)*0.5],[4.6,0.44,1.85],[0.76,0.75,0.70],[0.15,0.2,0.25]);}
      // Fuller multi-sphere trees + flowers/grass tufts
      SKY_TREES.forEach(tr=>{
        drawShadow(tr.x,tr.y,tr.z,1.35*tr.s);
        drawPart(null,GEO.cyl,[tr.x,tr.y+tr.s,tr.z],[0,0,0],[0.52*tr.s,2*tr.s,0.52*tr.s],[0.48,0.3,0.16]);
        drawPart(null,GEO.sphere,[tr.x,tr.y+2.5*tr.s,tr.z],[0,0,0],[2.3*tr.s,1.9*tr.s,2.3*tr.s],[0.22,0.72,0.28]);
        drawPart(null,GEO.sphere,[tr.x+0.55*tr.s,tr.y+3.0*tr.s,tr.z+0.3*tr.s],[0,0,0],[1.5*tr.s,1.4*tr.s,1.5*tr.s],[0.30,0.82,0.34]);
        drawPart(null,GEO.sphere,[tr.x-0.5*tr.s,tr.y+2.85*tr.s,tr.z-0.3*tr.s],[0,0,0],[1.4*tr.s,1.3*tr.s,1.4*tr.s],[0.26,0.78,0.32]);
      });
      [[-4.2,2.4],[4.6,4.8],[3.2,-3.0],[-3.8,-2.2],[6.0,-1.8]].forEach(([fx,fz],fi)=>{
        const fc = fi%2===0?[1.0,0.62,0.78]:[1.0,0.88,0.34];
        drawPart(null,GEO.sphere,[fx,0.18,fz],[0,0,0],[0.32,0.26,0.32],fc,[fc[0]*0.2,fc[1]*0.2,fc[2]*0.2]);
      });
      CLOUDS.forEach(cl=>drawPart(null,GEO.sphere,[cl.x,cl.y,cl.z],[0,0,0],[cl.s*1.6,cl.s*0.75,cl.s*1.1],[0.98,0.99,1],[0.25,0.28,0.32]));
    }
    // ================= STAGE 2: GOLDEN PYRAMID LABYRINTH =================
    else if (w === 'pyramid') {
      drawPart(null,GEO.box,[0,-0.6,-1.7],[0,0,0],[27.0,1.2,34.5],[0.92,0.76,0.44]);
      drawPart(null,GEO.box,[0,-2.6,-1.7],[0,0,0],[24.5,2.8,32.0],[0.72,0.52,0.28]);
      drawPart(null,GEO.cyl,[9.5,0.03,6.5],[0,0,0],[5.2,0.06,5.2],[0.18,0.76,0.92],[0.1,0.3,0.45]);
      // Braziers & Sandstone Labyrinth Pillars
      [[-11.5,8],[11.5,8],[-11.5,-2],[11.5,-2],[-11.5,-13],[11.5,-13]].forEach(([px,pz])=>{
        drawPart(null,GEO.box,[px,2.0,pz],[0,0,0],[1.6,4.0,1.6],[0.86,0.68,0.36]);
        drawPart(null,GEO.cone,[px,4.6,pz],[0,0,0],[1.8,1.2,1.8],[0.98,0.82,0.22],[0.25,0.18,0.02]);
        drawPart(null,GEO.octa,[px,5.35+Math.sin(state.time*4+px)*0.12,pz],[0,state.time*3,0],[0.36,0.48,0.36],[1.0,0.62,0.16],[0.75,0.36,0.04]);
      });
      drawPart(null,GEO.box,[0,0.9,-9.5],[0,0,0],[16.4,1.8,14.0],[0.88,0.68,0.32]);
      drawPart(null,GEO.box,[0,2.7,-10.5],[0,0,0],[9.2,1.8,8.2],[0.95,0.78,0.34]);
      state.jumpPads.forEach(pad => {
        const c = pad.active ? [0.3,0.98,0.88] : [0.55,0.48,0.38];
        const em = pad.active ? [0.25,0.75,0.85] : [0.05,0.05,0.05];
        drawPart(null,GEO.cyl,[pad.x,pad.y,pad.z],[0,0,0],[2.8,0.22,2.8],c,em);
        if (pad.active) {
          const pulse = 1 + Math.sin(state.time*5)*0.16;
          drawPart(null,GEO.cyl,[pad.x,pad.y+0.12,pad.z],[0,0,0],[3.2*pulse,0.06,3.2*pulse],[0.45,1,0.92],[0.25,0.75,0.8],0.35);
          drawPart(null,GEO.cyl,[pad.x,pad.y+1.1+Math.sin(state.time*6)*0.25,pad.z],[0,state.time*4,0],[1.8,1.8,1.8],[0.6,0.98,1],[0.3,0.7,0.9],0.28);
        }
      });
    }
    // ================= STAGE 3: LAVA GEAR FORTRESS =================
    else if (w === 'lava') {
      drawPart(null,GEO.box,[0,-2.8,-14],[0,0,0],[95,0.5,95],[0.95,0.28,0.06],[0.65,0.18,0.02]);
      drawPart(null,GEO.cyl,[0,-0.5,5.5],[0,0,0],[13.6,1.0,13.6],[0.26,0.24,0.30]);
      drawPart(null,GEO.box,[-5.5,-0.25,-4.5],[0,0,0],[3.8,0.5,7.2],[0.32,0.28,0.35]);
      drawPart(null,GEO.box,[ 5.5,-0.25,-4.5],[0,0,0],[3.8,0.5,7.2],[0.32,0.28,0.35]);
      drawPart(null,GEO.cyl,[-11.5,-0.5,-21.5],[0,0,0],[13.0,1.0,13.0],[0.26,0.24,0.30]);
      drawPart(null,GEO.cyl,[ 11.5,-0.5,-21.5],[0,0,0],[13.0,1.0,13.0],[0.26,0.24,0.30]);
      drawPart(null,GEO.cyl,[0,0.05,-28.5],[0,0,0],[12.4,1.1,12.4],[0.34,0.22,0.28],[0.15,0.04,0.02]);
      // Obsidian spikes around perimeter
      [[-20,-10],[20,-10],[-18,-32],[18,-32],[0,-40]].forEach(([sx,sz],si)=>{
        drawPart(null,GEO.cone,[sx,1.6,sz],[0,0,si%2?0.12:-0.12],[2.8,8.5,2.8],[0.20,0.14,0.20],[0.22,0.05,0.02]);
      });
      state.gears.forEach(g => {
        const pScale = 1 + Math.sin(state.time*4 + g.cx)*0.08;
        Mat4.fromTRS(entityMat, [g.cx, -0.1, g.cz], [0, g.ang, 0], [1,1,1]);
        drawPart(entityMat,GEO.cyl,[0,0,0],[0,0,0],[g.r*2,0.45,g.r*2],[0.48,0.44,0.42]);
        drawPart(entityMat,GEO.cyl,[0,0.25,0],[0,0,0],[1.8*pScale,0.32,1.8*pScale],[0.98,0.56,0.12],[0.7,0.3,0.04]);
        for(let t=0;t<8;t++){const a=(t/8)*Math.PI*2; drawPart(entityMat,GEO.box,[Math.cos(a)*g.r,0,Math.sin(a)*g.r],[0,-a,0],[1.2,0.42,1.1],[0.55,0.48,0.42]);}
      });
      if (state.stageUnlocked) {
        drawPart(null,GEO.box,[-5.5,0.0,-26.5],[0,0.35,0],[9.2,0.45,3.2],[0.25,0.78,0.92],[0.15,0.45,0.65]);
        drawPart(null,GEO.box,[ 5.5,0.0,-26.5],[0,-0.35,0],[9.2,0.45,3.2],[0.25,0.78,0.92],[0.15,0.45,0.65]);
      }
    }
    // ================= STAGE 4: CROSS-SHAPED ATLANTIS SUNKEN TEMPLE =================
    else if (w === 'ocean') {
      drawPart(null,GEO.cyl,[0,-0.55,1.0],[0,0,0],[15.2,1.1,15.2],[0.72,0.82,0.78]);
      drawPart(null,GEO.box,[0,-0.55,8.6],[0,0,0],[6.8,1.1,5.6],[0.68,0.80,0.78]);
      drawPart(null,GEO.box,[-10.8,0.6,-1.0],[0,0,0],[9.4,1.2,6.4],[0.88,0.48,0.64]);
      drawPart(null,GEO.box,[ 10.8,0.6,-1.0],[0,0,0],[9.4,1.2,6.4],[0.24,0.80,0.78]);
      // Coral fans & glowing sea pillars
      [[-14.5,1.5,-3.2],[14.5,1.5,-3.2],[-6.2,0.2,-3.8],[6.2,0.2,-3.8]].forEach(([cx,cy,cz],ci)=>{
        const cc = ci%2===0?[0.98,0.48,0.72]:[0.32,0.95,0.92];
        drawPart(null,GEO.octa,[cx,cy+0.9,cz],[0,state.time*0.8,0.2],[1.4,1.8,0.5],cc,[cc[0]*0.3,cc[1]*0.3,cc[2]*0.3]);
      });
      const ringPulse = 1 + Math.sin(state.time*3.2)*0.12;
      drawPart(null,GEO.cyl,[-12.0,1.24,-1.0],[0,0,0],[2.8*ringPulse,0.06,2.8*ringPulse],[1.0,0.55,0.75],[0.6,0.2,0.4],0.42);
      drawPart(null,GEO.cyl,[ 12.0,1.24,-1.0],[0,0,0],[2.8*ringPulse,0.06,2.8*ringPulse],[0.35,0.95,1.0],[0.15,0.55,0.65],0.42);
      drawPart(null,GEO.cyl,[0,-0.55,-30.5],[0,0,0],[18.0,1.1,18.0],[0.66,0.78,0.82]);
      if (state.stageUnlocked) {
        const jp=state.jellyPlat;
        drawPart(null,GEO.cyl,[jp.x,0.12,jp.z],[0,0,0],[5.2,0.35,5.2],[0.45,0.92,1.0],[0.25,0.65,0.9],0.88);
        drawPart(null,GEO.sphere,[jp.x,-0.3,jp.z],[0,0,0],[3.8,0.9,3.8],[0.88,0.42,0.98],[0.4,0.15,0.5],0.68);
        for(let i=0;i<5;i++){const tz=-8.2-i*2.8;drawPart(null,GEO.box,[0,-0.15,tz],[0,0,0],[4.4,0.35,2.2],[0.35,0.88,0.96],[0.15,0.45,0.65],0.75);}
      }
    }
    // ================= STAGE 5: STARLIGHT BALANCE CITADEL =================
    else if (w === 'balance') {
      const b = state.balance;
      drawPart(null,GEO.cyl,[0,-0.55,1.5],[0,0,0],[21.2,1.1,21.2],[0.32,0.30,0.56]);
      drawPart(null,GEO.islandCone,[0,-4.6,1.5],[0,0,0],[10.4,7.0,10.4],[0.20,0.18,0.38]);
      drawPart(null,GEO.cyl,[0,-0.55,-30.5],[0,0,0],[19.2,1.1,19.2],[0.36,0.30,0.58]);
      drawPart(null,GEO.islandCone,[0,-4.5,-30.5],[0,0,0],[9.6,6.8,9.6],[0.22,0.18,0.40]);
      [[-8.2,-1.5],[8.2,-1.5],[-7.5,-26.0],[7.5,-26.0]].forEach(([px,pz])=>{
        drawPart(null,GEO.cyl,[px,2.2,pz],[0,0,0],[0.9,4.4,0.9],[0.58,0.52,0.72]);
        drawPart(null,GEO.octa,[px,5.0+Math.sin(state.time*2.6+px)*0.2,pz],[0,state.time*1.8,0],[0.65,0.85,0.65],[0.98,0.86,0.32],[0.55,0.42,0.08]);
      });
      drawPart(null,GEO.cyl,[0,0.3,-9.8],[0,0,0],[2.8,0.6,2.8],[0.55,0.48,0.70]);
      drawPart(null,GEO.taper,[0,2.2,-9.8],[0,0,0],[1.4,3.4,1.4],[0.88,0.72,0.28],[0.22,0.16,0.03]);
      Mat4.fromTRS(entityMat,[0,3.85,-9.8],[0,0,b.tilt],[1,1,1]);
      drawPart(entityMat,GEO.box,[0,0,0],[0,0,0],[10.4,0.42,0.62],[0.95,0.80,0.28],[0.3,0.22,0.04]);
      drawPart(entityMat,GEO.sphere,[0,0,0],[0,0,0],[0.95,0.95,0.95],b.solved?[0.35,0.98,0.65]:[1,0.9,0.3],[0.3,0.4,0.1]);
      const lx = -Math.cos(b.tilt)*4.8, ly = 3.85 - Math.sin(b.tilt)*4.8;
      drawPart(null,GEO.cyl,[lx,ly-1.15,-9.8],[0,0,0],[0.14,2.2,0.14],[0.95,0.84,0.42]);
      drawPart(null,GEO.cyl,[lx,ly-2.1,-9.8],[0,0,0],[2.8,0.22,2.8],[0.96,0.78,0.22],[0.28,0.2,0.04]);
      drawPart(null,GEO.octa,[lx,ly-1.3,-9.8],[0,state.time*2,0],[1.05,1.25,1.05],[1,0.88,0.28],[0.55,0.4,0.05]);
      const rx = Math.cos(b.tilt)*4.8, ry = 3.85 + Math.sin(b.tilt)*4.8;
      drawPart(null,GEO.cyl,[rx,ry-1.15,-9.8],[0,0,0],[0.14,2.2,0.14],[0.55,0.92,1.0]);
      drawPart(null,GEO.cyl,[rx,ry-2.1,-9.8],[0,0,0],[2.8,0.22,2.8],b.solved?[0.35,0.98,0.65]:[0.25,0.88,1.0],[0.12,0.35,0.5]);
      b.placed.slice(0, 6).forEach((pl, idx) => {
        const ox = rx + (idx % 2 === 0 ? -0.45 : 0.45) * (b.placed.length > 1 ? 1 : 0);
        const oy = ry - 1.65 + Math.floor(idx / 2) * 0.65;
        drawPart(null,GEO.sphere,[ox,oy,-9.8],[0,0,0],[0.62,0.62,0.62],pl.color,[pl.color[0]*0.4,pl.color[1]*0.4,pl.color[2]*0.4]);
      });
      b.orbs.forEach(orb => {
        drawPart(null,GEO.cyl,[orb.x,0.25,orb.z],[0,0,0],[2.0,0.5,2.0],[0.42,0.40,0.66]);
        drawPart(null,GEO.sphere,[orb.x,1.15+Math.sin(state.time*3.2+orb.x)*0.15,orb.z],[0,0,0],[0.95,0.95,0.95],orb.color,[orb.color[0]*0.5,orb.color[1]*0.5,orb.color[2]*0.5]);
      });
      if (!b.solved) {
        drawPart(null,GEO.cyl,[b.resetPad.x,0.12,b.resetPad.z],[0,0,0],[2.0,0.24,2.0],b.current>0?[0.98,0.42,0.48]:[0.45,0.48,0.62],[0.25,0.08,0.1]);
      }
      const rbColors = [[1,0.45,0.65],[1,0.72,0.25],[1,0.95,0.3],[0.35,0.96,0.65],[0.35,0.85,1],[0.72,0.5,1]];
      for(let i=0;i<6;i++){
        const tz=-10.2-i*2.15, t=Math.max(0,Math.min(1,state.bridgeAnim*1.45-i*0.1)), e=1-Math.pow(1-t,3);
        const col=rbColors[i];
        drawPart(null,GEO.box,[0,-2.6*(1-e)-0.22*e,tz],[0,0,0],[4.6,0.42,1.9],col,[col[0]*0.45,col[1]*0.45,col[2]*0.45],0.92);
      }
    }
    // ================= STAGE 6: CLOCKWORK SPIRE =================
    else if (w === 'clockwork') {
      // South bronze plaza (0, 12), r=10.5, y=0
      drawPart(null,GEO.cyl,[0,-0.55,12.0],[0,0,0],[21.0,1.1,21.0],[0.52,0.38,0.24]);
      drawPart(null,GEO.cyl,[0,-1.05,12.0],[0,0,0],[19.8,0.5,19.8],[0.76,0.58,0.26]);
      drawPart(null,GEO.islandCone,[0,-4.6,12.0],[0,0,0],[10.2,6.8,10.2],[0.28,0.20,0.14]);
      // West & East dial wings (±14, 2), r=4.6, y=1.0
      [-14.0, 14.0].forEach((wx, wi) => {
        drawPart(null,GEO.cyl,[wx,0.5,2.0],[0,0,0],[9.2,1.0,9.2],[0.64,0.48,0.26]);
        drawPart(null,GEO.cyl,[wx,1.02,2.0],[0,state.time*(wi===0?0.6:-0.6),0],[8.2,0.08,8.2],[0.94,0.88,0.72]);
        drawPart(null,GEO.box,[wx,1.09,2.0],[0,state.time*(wi===0?0.9:-0.9),0],[0.28,0.08,5.6],[0.28,0.20,0.14]);
      });
      // Connecting ramps south plaza -> west/east dial wings
      [[-9.7,5.7,0.68],[9.7,5.7,-0.68]].forEach(([rx,rz,ryaw])=>{
        drawPart(null,GEO.box,[rx,0.35,rz],[0.16,ryaw,0],[4.4,0.42,6.6],[0.72,0.54,0.28]);
      });
      // North belfry (0, -14), r=9.6, y=1.4
      drawPart(null,GEO.cyl,[0,0.7,-14.0],[0,0,0],[19.2,1.4,19.2],[0.48,0.34,0.22]);
      drawPart(null,GEO.islandCone,[0,-3.6,-14.0],[0,0,0],[9.4,7.2,9.4],[0.24,0.18,0.12]);
      // Giant floating brass gears in the backdrop
      [[-18,4,-12,5.5,0.4],[18,5,-12,5.0,-0.5],[0,8,-26,8.0,0.25]].forEach(([gx,gy,gz,gr,gs])=>{
        drawPart(null,GEO.cyl,[gx,gy,gz],[Math.PI/2,state.time*gs,0],[gr*2,0.45,gr*2],[0.78,0.60,0.26],[0.2,0.14,0.03]);
      });
      // Unlocked bridge (0, 1.5) -> (0, -5)
      if (state.stageUnlocked) {
        for (let i=0;i<4;i++) {
          const tz = 1.0 - i*1.9, t = Math.max(0,Math.min(1,state.bridgeAnim*1.4-i*0.12)), e = 1-Math.pow(1-t,3);
          const hy = (i/3)*1.4;
          drawPart(null,GEO.box,[0,hy-0.2-2.2*(1-e),tz],[0.18,0,0],[4.8,0.42,2.1],[0.88,0.70,0.30],[0.28,0.20,0.04]);
        }
      }
    }
    // ================= STAGE 7: AURORA FROST VALE =================
    else if (w === 'frost') {
      // South landing (0, 13), r=10.0, y=0
      drawPart(null,GEO.cyl,[0,-0.55,13.0],[0,0,0],[20.0,1.1,20.0],[0.86,0.94,1.0]);
      drawPart(null,GEO.islandCone,[0,-4.6,13.0],[0,0,0],[9.8,6.8,9.8],[0.42,0.68,0.88]);
      // West & East prism wings (±13.5, 0), r=5.2, y=0.8
      [-13.5, 13.5].forEach((wx) => {
        drawPart(null,GEO.cyl,[wx,0.4,0.0],[0,0,0],[10.4,0.8,10.4],[0.78,0.92,1.0],[0.12,0.28,0.42]);
        drawPart(null,GEO.cone,[wx,2.8,-2.8],[0,0,0],[1.8,4.0,1.8],[0.55,0.92,1.0],[0.22,0.55,0.78],0.84);
      });
      // Side ice causeways
      [[-9.4,5.0,0.68],[9.4,5.0,-0.68]].forEach(([rx,rz,ryaw])=>{
        drawPart(null,GEO.box,[rx,0.28,rz],[0.12,ryaw,0],[4.2,0.38,7.8],[0.68,0.90,1.0],[0.16,0.38,0.56],0.88);
      });
      // North sanctuary (0, -14.5), r=9.5, y=0.6
      drawPart(null,GEO.cyl,[0,0.3,-14.5],[0,0,0],[19.0,0.6,19.0],[0.80,0.92,1.0]);
      drawPart(null,GEO.islandCone,[0,-4.0,-14.5],[0,0,0],[9.3,7.0,9.3],[0.38,0.62,0.84]);
      // Tall glowing ice crystals framing the valley
      [[-10.5,14],[10.5,14],[-9.2,-19],[9.2,-19]].forEach(([cx,cz])=>{
        drawPart(null,GEO.octa,[cx,2.4,cz],[0,state.time*0.4,0.12],[2.0,5.2,2.0],[0.60,0.94,1.0],[0.26,0.60,0.85],0.82);
      });
      // Unlocked frozen pond bridge (0, 4) -> (0, -6)
      if (state.stageUnlocked) {
        for (let i=0;i<5;i++) {
          const tz = 3.2 - i*2.1, t = Math.max(0,Math.min(1,state.bridgeAnim*1.4-i*0.1)), e = 1-Math.pow(1-t,3);
          const hy = (i/4)*0.6;
          drawPart(null,GEO.box,[0,hy-0.18-2.0*(1-e),tz],[0,0,0],[4.8,0.36,2.1],[0.56,0.92,1.0],[0.22,0.52,0.78],0.86);
        }
      }
    }
    // ================= STAGE 8: STARLIGHT HARBOR =================
    else if (w === 'harbor') {
      // Shimmering ocean surface below
      drawPart(null,GEO.box,[0,-2.4,0],[0,0,0],[110,0.4,110],[0.08,0.38,0.62],[0.04,0.14,0.28],0.92);
      // South dock (0, 13.5), r=10.5, y=0
      drawPart(null,GEO.cyl,[0,-0.55,13.5],[0,0,0],[21.0,1.1,21.0],[0.58,0.42,0.26]);
      // U-shaped wooden piers at x=±12.5, z ∈ [-10, 10], half-width 2.8, y=0.5
      [-12.5, 12.5].forEach((px) => {
        drawPart(null,GEO.box,[px,0.0,0.0],[0,0,0],[5.6,1.0,21.0],[0.64,0.46,0.28]);
        // Harbor bollards & warm lanterns
        [-8,0,8].forEach((lz)=>{
          drawPart(null,GEO.cyl,[px+(px<0?2.3:-2.3),1.3,lz],[0,0,0],[0.34,1.8,0.34],[0.36,0.24,0.14]);
          drawPart(null,GEO.octa,[px+(px<0?2.3:-2.3),2.35,lz],[0,state.time*2,0],[0.45,0.55,0.45],[1.0,0.88,0.42],[0.72,0.54,0.12]);
        });
      });
      // South & North connectors matching terrain.js
      [-9.8, 9.8].forEach((cx) => {
        drawPart(null,GEO.box,[cx,-0.15,9.0],[0,0,0],[5.8,1.0,4.4],[0.62,0.44,0.26]);
        drawPart(null,GEO.box,[cx,0.15,-10.9],[0,0,0],[5.8,1.0,4.6],[0.62,0.44,0.26]);
      });
      // North lighthouse platform (0, -14), r=9.8, y=0.8
      drawPart(null,GEO.cyl,[0,0.4,-14.0],[0,0,0],[19.6,0.8,19.6],[0.68,0.66,0.60]);
      // Towering red-white lighthouse behind the Boss
      drawPart(null,GEO.taper,[0,3.8,-22.2],[0,0,0],[3.8,6.0,3.8],[0.96,0.95,0.92]);
      drawPart(null,GEO.taper,[0,6.2,-22.2],[0,0,0],[3.0,2.2,3.0],[0.88,0.24,0.22]);
      drawPart(null,GEO.cyl,[0,8.2,-22.2],[0,0,0],[2.2,1.6,2.2],[1.0,0.92,0.45],[0.95,0.82,0.22]);
      drawPart(null,GEO.cone,[0,9.8,-22.2],[0,0,0],[2.8,1.8,2.8],[0.88,0.24,0.22]);
      // Rotating golden light beam
      drawPart(null,GEO.cone,[Math.sin(state.time*0.9)*7.5,8.2,-22.2+Math.cos(state.time*0.9)*7.5],[Math.PI/2,state.time*0.9,0],[3.8,14.0,3.8],[1.0,0.94,0.52],[0.8,0.72,0.22],0.16);
      // Unlocked center dock bridge (0, 3.5) -> (0, -5)
      if (state.stageUnlocked) {
        for (let i=0;i<4;i++) {
          const tz = 2.6 - i*2.4, t = Math.max(0,Math.min(1,state.bridgeAnim*1.4-i*0.12)), e = 1-Math.pow(1-t,3);
          const hy = (i/3)*0.8;
          drawPart(null,GEO.box,[0,hy-0.2-2.0*(1-e),tz],[0,0,0],[5.0,0.40,2.3],[0.76,0.56,0.34],[0.15,0.10,0.04]);
        }
      }
    }
    // ================= STAGE 9: SKYLINE WINDMILLS =================
    else if (w === 'skyline') {
      // South meadow (0, 13.5), r=10.5, y=0
      drawPart(null,GEO.cyl,[0,-0.55,13.5],[0,0,0],[21.0,1.1,21.0],[0.36,0.78,0.38]);
      drawPart(null,GEO.islandCone,[0,-4.6,13.5],[0,0,0],[10.2,6.8,10.2],[0.48,0.42,0.36]);
      // Mid terrace (0, 1.5), r=7.8, y=1.0
      drawPart(null,GEO.cyl,[0,0.5,1.5],[0,0,0],[15.6,1.0,15.6],[0.40,0.82,0.40]);
      drawPart(null,GEO.islandCone,[0,-3.6,1.5],[0,0,0],[7.5,6.2,7.5],[0.46,0.40,0.36]);
      // Bridge south <-> mid
      drawPart(null,GEO.box,[0,0.32,8.5],[0.24,0,0],[5.0,0.42,4.6],[0.72,0.54,0.32]);
      // West & East windmill terraces (±13.5, 1.5), r=4.8, y=1.0
      [-13.5, 13.5].forEach((wx, wi) => {
        drawPart(null,GEO.cyl,[wx,0.5,1.5],[0,0,0],[9.6,1.0,9.6],[0.42,0.84,0.40]);
        drawPart(null,GEO.box,[wx*0.62,0.8,1.5],[0,0,0],[4.4,0.40,4.2],[0.72,0.54,0.32]); // Bridge to mid
        // Spinning Windmill Tower!
        drawPart(null,GEO.taper,[wx,3.4,-1.0],[0,0,0],[2.6,4.8,2.6],[0.94,0.90,0.82]);
        drawPart(null,GEO.cone,[wx,6.4,-1.0],[0,0,0],[3.0,1.6,3.0],[0.86,0.34,0.24]);
        for (let b=0;b<4;b++) {
          const a = state.time*(wi===0?1.3:-1.3) + (b/4)*Math.PI*2;
          drawPart(null,GEO.box,[wx+Math.cos(a)*1.6,4.6+Math.sin(a)*1.6,0.42],[0,0,a],[3.2,0.62,0.12],[0.98,0.95,0.86]);
        }
      });
      // North summit (0, -14), r=9.5, y=2.0
      drawPart(null,GEO.cyl,[0,1.0,-14.0],[0,0,0],[19.0,2.0,19.0],[0.44,0.86,0.44]);
      drawPart(null,GEO.islandCone,[0,-3.4,-14.0],[0,0,0],[9.2,7.0,9.2],[0.44,0.40,0.38]);
      // Unlocked bridge mid <-> north summit
      if (state.stageUnlocked) {
        for (let i=0;i<4;i++) {
          const tz = -5.6 - i*1.75, t = Math.max(0,Math.min(1,state.bridgeAnim*1.4-i*0.12)), e = 1-Math.pow(1-t,3);
          const hy = 1.0 + (i/3)*1.0;
          drawPart(null,GEO.box,[0,hy-0.2-2.0*(1-e),tz],[0.16,0,0],[4.8,0.40,2.0],[0.82,0.66,0.38],[0.20,0.16,0.04]);
        }
      }
      CLOUDS.forEach(cl=>drawPart(null,GEO.sphere,[cl.x,cl.y-1,cl.z],[0,0,0],[cl.s*1.6,cl.s*0.75,cl.s*1.1],[0.98,0.99,1],[0.25,0.28,0.32]));
    }
    // ================= STAGE 10: PRIME CITADEL =================
    else if (w === 'citadel') {
      // Outer south astrolabe (0, 14), r=10.0, y=0
      drawPart(null,GEO.cyl,[0,-0.55,14.0],[0,0,0],[20.0,1.1,20.0],[0.24,0.20,0.46]);
      drawPart(null,GEO.cyl,[0,-1.05,14.0],[0,0,0],[19.0,0.5,19.0],[0.94,0.78,0.28],[0.25,0.20,0.04]);
      drawPart(null,GEO.islandCone,[0,-4.8,14.0],[0,0,0],[9.8,7.0,9.8],[0.14,0.10,0.30]);
      // Mid ring (0, 2.0), r=5.5, y=0.6
      drawPart(null,GEO.cyl,[0,0.3,2.0],[0,0,0],[11.0,0.6,11.0],[0.28,0.24,0.54]);
      drawPart(null,GEO.cyl,[0,0.62,2.0],[0,state.time*0.4,0],[10.2,0.06,10.2],[0.38,0.92,1.0],[0.22,0.55,0.78],0.35);
      // Bridge south <-> mid
      drawPart(null,GEO.box,[0,0.12,8.4],[0.14,0,0],[4.8,0.38,4.8],[0.36,0.30,0.66],[0.18,0.14,0.36]);
      // West & East orbital islands (±14.5, 1.0), r=5.2, y=0.6
      [-14.5, 14.5].forEach((ox) => {
        drawPart(null,GEO.cyl,[ox,0.3,1.0],[0,0,0],[10.4,0.6,10.4],[0.26,0.22,0.50]);
        drawPart(null,GEO.box,[ox*0.54,0.4,1.5],[0,0,0],[6.4,0.38,4.2],[0.36,0.30,0.66]); // Bridge to mid
        drawPart(null,GEO.octa,[ox,3.2+Math.sin(state.time*2+ox)*0.2,1.0],[0,state.time*1.5,0],[1.4,2.0,1.4],[0.45,0.95,1.0],[0.28,0.68,0.92]);
      });
      // North grand dome (0, -14.5), r=10.5, y=1.2
      drawPart(null,GEO.cyl,[0,0.6,-14.5],[0,0,0],[21.0,1.2,21.0],[0.26,0.22,0.52]);
      drawPart(null,GEO.islandCone,[0,-3.8,-14.5],[0,0,0],[10.2,7.2,10.2],[0.16,0.12,0.34]);
      // Rotating giant astrolabe rings framing the Grand Dome
      drawPart(null,GEO.cyl,[0,5.5,-16.5],[Math.PI/2,state.time*0.25,0],[26.0,0.35,26.0],[0.98,0.84,0.28],[0.42,0.34,0.08],0.58);
      drawPart(null,GEO.cyl,[0,5.5,-16.5],[Math.PI/2+0.5,-state.time*0.35,0],[22.0,0.28,22.0],[0.38,0.95,1.0],[0.22,0.58,0.82],0.52);
      // Unlocked star-bridge mid <-> north grand dome
      if (state.stageUnlocked) {
        for (let i=0;i<5;i++) {
          const tz = -3.6 - i*1.55, t = Math.max(0,Math.min(1,state.bridgeAnim*1.4-i*0.1)), e = 1-Math.pow(1-t,3);
          const hy = 0.6 + (i/4)*0.6;
          drawPart(null,GEO.box,[0,hy-0.18-2.0*(1-e),tz],[0.1,0,0],[5.0,0.38,1.8],[0.52,0.88,1.0],[0.28,0.58,0.85],0.88);
        }
      }
    }

    // Atmospheric motes on ALL 10 stages!
    const mGeo = GEO[bm.moteGeo] || GEO.octa;
    state.ambientMotes.forEach((m, mi) => {
      const mx = m.x + Math.sin(state.time * 1.6 + mi) * 0.35;
      drawPart(null, mGeo, [mx, m.y, m.z], [state.time * 2.2, state.time * 1.5, 0], [m.r * 0.85, m.r * 0.85, m.r * 0.85], bm.mote, bm.moteEm, w==='ocean'?0.55:0.85);
    });

    // --- COMMON STAGE ELEMENTS (Locks, Sprint Ring, Boss, Altars, Chests, NPCs, Monsters, Mage) ---
    state.locks.forEach((lk, i) => {
      const c = lk.unlocked ? [0.35,0.98,0.65] : (i===0?[0.98,0.38,0.62]:[0.25,0.88,1.0]);
      drawPart(null,GEO.cyl,[lk.x,lk.y+0.4,lk.z],[0,0,0],[1.6,0.8,1.6],[0.45,0.52,0.58]);
      drawPart(null,GEO.octa,[lk.x,lk.y+1.6+Math.sin(state.time*3+i)*0.15,lk.z],[0,state.time*2.2,0],[0.9,1.2,0.9],c,[c[0]*0.5,c[1]*0.5,c[2]*0.5]);
    });

    // Boss Shrine & Unique 3D Sculpt
    drawBoss(w);

    // 3D Starlight Sprint Ring + Active Stars
    drawPart(null,GEO.cyl,[state.sprint.ringX,0.14,state.sprint.ringZ],[0,0,0],[2.2,0.18,2.2],[1,0.85,0.2],[0.45,0.35,0.05]);
    if (state.sprint.active) state.sprint.stars.forEach(s=>{if(!s.got)drawPart(null,GEO.octa,[s.x,s.y+Math.sin(state.time*5+s.x)*0.2,s.z],[0,state.time*4,0],[0.78,0.78,0.78],[1,0.92,0.22],[0.7,0.55,0.1]);});
    if (state.player.targetPos){const tp=state.player.targetPos;drawPart(null,GEO.cyl,[tp.x,state.player.y+0.08,tp.z],[0,0,0],[0.9,0.05,0.9],[0.3,0.95,1],[0.2,0.6,0.9],0.75);}

    state.altars.forEach(a=>{drawPart(null,GEO.cyl,[a.x,0.25,a.z],[0,0,0],[2,0.5,2],[0.55,0.65,0.7]);drawPart(null,GEO.octa,[a.x,1.35+Math.sin(state.time*3)*0.15,a.z],[0,state.time*2,0],[0.7,0.9,0.7],a.done?[0.4,0.9,0.5]:[0.2,0.92,0.75],[0.15,0.55,0.4]);});
    state.chests.forEach(c=>{drawShadow(c.x,c.y,c.z,0.8);Mat4.fromTRS(entityMat,[c.x,c.y,c.z],[0,0.4,0],[1,1,1]);drawPart(entityMat,GEO.box,[0,0.35,0],[0,0,0],[1.15,0.7,0.85],[0.68,0.42,0.16]);drawPart(entityMat,GEO.box,[0,0.75+c.openAnim*0.18,-c.openAnim*0.28],[-c.openAnim*1.35,0,0],[1.2,0.34,0.88],[0.82,0.56,0.2]);if(!c.opened||c.openAnim<0.9)drawPart(entityMat,GEO.octa,[0,0.95+Math.sin(state.time*4)*0.12,0],[0,state.time*2.5,0],[0.36,0.45,0.36],[0.3,0.92,1],[0.25,0.75,0.95]);});
    if (state.npcs && state.npcs.length) state.npcs.forEach(drawNpc);
    state.monsters.forEach(drawMonster); drawMage(state.player);
    drawPart(null,GEO.octa,[state.fairy.x,state.fairy.y,state.fairy.z],[0,state.time*4,0],[0.38,0.38,0.38],[1,0.94,0.42],[0.85,0.72,0.15]);
    state.pickups.forEach(c=>drawPart(null,GEO.cyl,[c.x,c.y+Math.sin(c.phase)*0.2,c.z],[Math.PI/2,c.phase,0],[0.55,0.12,0.55],[1,0.86,0.18],[0.45,0.35,0.05]));
    state.orbs.forEach(o=>drawPart(null,GEO.sphere,[o.x,o.y,o.z],[0,0,0],[o.ult?1.15:0.75,o.ult?1.15:0.75,o.ult?1.15:0.75],o.color,[0.5,0.9,1]));
    state.particles.forEach(pt=>{const s=pt.size*(pt.life/pt.maxLife);drawPart(null,GEO.octa,[pt.x,pt.y,pt.z],[state.time*5,state.time*4,0],[s,s,s],pt.color,pt.color);});

    updateWorldLabels();
  }

  const labelContainer=document.getElementById('world-labels'), labelPool=new Map();
  function syncLabel(id,cls,html,wx,wy,wz,visible){let el=labelPool.get(id);if(!visible){if(el)el.style.display='none';return;}const p=projectToScreen(wx,wy,wz);if(!p.visible){if(el)el.style.display='none';return;}if(!el){el=document.createElement('div');labelContainer.appendChild(el);labelPool.set(id,el);}el.className='world-tag '+cls;el.innerHTML=html;el.style.display='block';el.style.left=p.x+'px';el.style.top=p.y+'px';}

  function updateWorldLabels() {
    labelPool.forEach(el => { el.style.display = 'none'; });
    if (state.worldId === 'sky') {
      syncLabel('gate','gate-eq',state.bridgePuzzle?`🚪 ${state.bridgePuzzle.text}`:'',0,4.6,-10.5,!state.stageUnlocked);
      state.pads.forEach((pad,i)=>{const pct=Math.min(100,Math.round((pad.hold/0.5)*100));syncLabel('pad_'+i,'pad-tag'+(pad.active?' active':''),`${pad.val}${pad.active&&!state.stageUnlocked?`<span class="pad-progress" style="width:${pct}%"></span>`:''}`,pad.x,0.9,pad.z,!state.stageUnlocked);});
    }
    if (state.worldId === 'balance') {
      const b = state.balance;
      syncLabel('bal_sum','gate-eq',b.solved?L('⚖️ 已平衡！彩虹橋升起','⚖️ Balanced!'):`⚖️ ${L('左','L')} ${b.target} ｜ ${L('右','R')} ${b.current}`,0,5.2,-9.8,true);
      b.orbs.forEach(orb => syncLabel(orb.id,'pad-tag',`+${orb.val}`,orb.x,2.35,orb.z,!b.solved));
      syncLabel('bal_reset','boost-tag',L('↻ 清空','↻ Reset'),b.resetPad.x,1.0,b.resetPad.z,!b.solved && b.current>0);
    }
    if (state.npcs && state.npcs.length) {
      state.npcs.forEach((npc, i) => {
        const d = Math.hypot(state.player.x - npc.x, state.player.z - npc.z);
        syncLabel('npc_' + (npc.id || i), 'npc-tag', `${npc.avatar||'💬'} ${isEN() ? (npc.nameEn||'Guide') : (npc.nameZh||'旅人')}`, npc.x, (npc.y||0) + 2.35, npc.z, d < 14);
      });
    }
    state.locks.forEach(lk => syncLabel(lk.id,'lock-tag',(lk.unlocked?'✅ ':'🔮 ')+(isEN()?lk.en:lk.zh),lk.x,lk.y+4.1,lk.z,Math.hypot(state.player.x-lk.x,state.player.z-lk.z)<22));
    state.jumpPads.forEach((jp,i) => syncLabel('jp_'+i,'boost-tag',jp.active?(isEN()?jp.labelEn:jp.labelZh):L('🔒 先解開方尖碑','🔒 Unlock Obelisk'),jp.x,jp.y+1.2,jp.z,Math.hypot(state.player.x-jp.x,state.player.z-jp.z)<18));
    syncLabel('sprint','sprint-tag',L('⭐ 3D 追逐星光賽跑','⭐ 3D Starlight Sprint'),state.sprint.ringX,1.3,state.sprint.ringZ,!state.sprint.active&&Math.hypot(state.player.x-state.sprint.ringX,state.player.z-state.sprint.ringZ)<16);
    state.monsters.forEach(m=>{if(m.alive&&Math.hypot(state.player.x-m.x,state.player.z-m.z)<16)syncLabel('mon_'+m.id,'monster-eq',m.eq.text,m.x,m.y+2.35,m.z,true);});
    state.altars.forEach(a=>{if(!a.done&&Math.hypot(state.player.x-a.x,state.player.z-a.z)<16)syncLabel('alt_'+a.id,'altar-tag',isEN()?a.en:a.zh,a.x,2.5,a.z,true);});
    syncLabel('boss','gate-eq',`👑 ${isEN()?state.boss.en:state.boss.zh} (${state.boss.hp}/3)`,state.boss.x,state.boss.y+7.6,state.boss.z,state.boss.active&&Math.hypot(state.player.x-state.boss.x,state.player.z-state.boss.z)<28);
    state.chests.forEach(c=>{if(!c.opened&&Math.hypot(state.player.x-c.x,state.player.z-c.z)<12)syncLabel('chest_'+c.id,'chest-tag',L('💎 寶箱','💎 Chest'),c.x,c.y+1.65,c.z,true);});
  }

  let lastT = performance.now();
  initWorld(state.worldId, false);
  showStartModal();
  function loop(now){const dt=(now-lastT)/1000;lastT=now;update(dt);render();requestAnimationFrame(loop);}
  requestAnimationFrame(loop);
