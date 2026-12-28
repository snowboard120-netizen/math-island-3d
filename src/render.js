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
    drawPart(entityMat,GEO.cyl,[0,1.72,-0.02],[-0.12,0,0],[1.45,0.10,1.45],hatCol);
    drawPart(entityMat,GEO.cone,[0,2.22,-0.14],[-0.28,0,0],[0.85,1.05,0.85],hatCol);
    drawPart(entityMat,GEO.octa,[0,1.96,0.34],[0,state.time*1.5,0],[0.24,0.24,0.12],[1.0,0.86,0.2],[0.4,0.32,0.05]);
    const castTilt=p.castAnim>0||state.activeEncounter?-1.15:-0.35-leg*0.5;
    drawPart(entityMat,GEO.cyl,[0.54,1.15+(castTilt<-0.8?0.28:0),0.55],[castTilt-0.5,0,-0.15],[0.08,0.95,0.08],[0.52,0.32,0.14]);
    drawPart(entityMat,GEO.octa,[0.58,1.45+(castTilt<-0.8?0.38:0),0.88],[state.time*2,state.time*3,0],[0.34,0.34,0.34],wandCol,[wandCol[0]*0.6,wandCol[1]*0.6,wandCol[2]*0.6]);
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
    const pedCol = w==='pyramid' ? [0.92,0.74,0.26] : (w==='lava' ? [0.30,0.16,0.20] : (w==='ocean' ? [0.22,0.56,0.68] : (w==='balance' ? [0.38,0.32,0.64] : [0.46,0.50,0.62])));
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
    else {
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

    // 3 Orbiting HP Shield Crystals (visually match remaining state.boss.hp!)
    for (let i = 0; i < state.boss.hp; i++) {
      const a = t * 1.9 + (i / Math.max(1, state.boss.hp)) * Math.PI * 2;
      const sx = bx + Math.cos(a) * 3.15;
      const sy = by + 3.25 + Math.sin(t * 3 + i * 2) * 0.25;
      const sz = bz + Math.sin(a) * 3.15;
      drawPart(null, GEO.octa, [sx, sy, sz], [0, t * 3.5, 0], [0.62, 0.92, 0.62], [0.45, 0.98, 1.0], [0.32, 0.78, 0.95]);
    }
  }

  function render() {
    resize(); const w = state.worldId;
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const bg = w==='sky' ? [0.36,0.74,0.98] : (w==='pyramid' ? [0.95,0.68,0.36] : (w==='lava' ? [0.18,0.06,0.10] : (w==='ocean' ? [0.06,0.25,0.44] : [0.13,0.11,0.30])));
    const fog = w==='sky' ? [0.55,0.84,0.99] : (w==='pyramid' ? [0.96,0.74,0.44] : (w==='lava' ? [0.24,0.08,0.10] : (w==='ocean' ? [0.06,0.28,0.48] : [0.17,0.14,0.38])));
    gl.clearColor(bg[0], bg[1], bg[2], 1.0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const aspect = canvas.width / Math.max(1, canvas.height);
    Mat4.perspective(projMat, Math.PI/3.4, aspect, 0.3, 180);
    const eye = [state.camPos[0]+state.kickOffset[0], state.camPos[1]+state.kickOffset[1], state.camPos[2]];
    Mat4.lookAt(viewMat, eye, [state.player.x, state.player.y+1.5, state.player.z], [0,1,0]);
    Mat4.multiply(vpMat, projMat, viewMat);
    gl.uniformMatrix4fv(LOC.uProj,false,projMat); gl.uniformMatrix4fv(LOC.uView,false,viewMat);
    gl.uniform3fv(LOC.uCamPos,eye); gl.uniform3fv(LOC.uSunDir,[0.55,0.82,0.42]); gl.uniform3fv(LOC.uFogColor,fog);

    // ================= STAGE 1: SKY MEADOW =================
    if (w === 'sky') {
      drawPart(null,GEO.cyl,[0,-0.55,0],[0,0,0],[23,1.1,23],[0.30,0.76,0.32]);
      drawPart(null,GEO.islandCone,[0,-4.6,0],[0,0,0],[11.2,7.2,11.2],[0.46,0.43,0.40]);
      drawPart(null,GEO.cyl,[-6.5,0.7,3.5],[0,0,0],[6.2,1.4,6.2],[0.34,0.80,0.34]);
      drawPart(null,GEO.cyl,[0,-0.55,-31],[0,0,0],[21.2,1.1,21.2],[0.32,0.74,0.38]);
      drawPart(null,GEO.islandCone,[0,-4.5,-31],[0,0,0],[10.4,7.0,10.4],[0.44,0.42,0.44]);
      // Archway & 3 Stepping Pads + Glowing Rune Beacon
      drawPart(null,GEO.box,[-2.8,2.3,-10.5],[0,0,0],[1.2,4.6,1.2],[0.66,0.65,0.60]);
      drawPart(null,GEO.box,[ 2.8,2.3,-10.5],[0,0,0],[1.2,4.6,1.2],[0.66,0.65,0.60]);
      drawPart(null,GEO.box,[ 0.0,4.7,-10.5],[0,0,0],[7.2,1.1,1.4],[0.68,0.67,0.62]);
      const archCol = state.stageUnlocked ? [0.30,0.98,0.58] : [1.0,0.84,0.28];
      drawPart(null,GEO.octa,[0,6.1+Math.sin(state.time*3)*0.18,-10.5],[0,state.time*2.2,0],[0.72,0.95,0.72],archCol,[archCol[0]*0.55,archCol[1]*0.55,archCol[2]*0.55]);
      state.pads.forEach(pad=>{const c=state.stageUnlocked?[0.4,0.95,0.55]:(pad.active?[1,0.92,0.3]:[0.82,0.78,0.68]);drawPart(null,GEO.cyl,[pad.x,0.12,pad.z],[0,0,0],[2.4,0.24,2.4],c,[0.25,0.2,0.04]);});
      for(let i=0;i<5;i++){const tz=-11.8-i*2.15,t=Math.max(0,Math.min(1,state.bridgeAnim*1.45-i*0.12)),e=1-Math.pow(1-t,3),sx=(i%2===0?-1:1)*(3.5+i*0.7),sy=-2.4+Math.sin(state.time*2.2+i)*0.3;drawPart(null,GEO.box,[sx*(1-e),sy*(1-e)-0.22*e,tz],[0,0,(1-e)*0.5],[4.6,0.44,1.85],[0.76,0.75,0.70],[0.15,0.2,0.25]);}
      SKY_TREES.forEach(tr=>{drawShadow(tr.x,tr.y,tr.z,1.3*tr.s);drawPart(null,GEO.cyl,[tr.x,tr.y+tr.s,tr.z],[0,0,0],[0.5*tr.s,2*tr.s,0.5*tr.s],[0.48,0.3,0.16]);drawPart(null,GEO.sphere,[tr.x,tr.y+2.6*tr.s,tr.z],[0,0,0],[2.4*tr.s,2*tr.s,2.4*tr.s],[0.22,0.72,0.28]);});
      CLOUDS.forEach(cl=>drawPart(null,GEO.sphere,[cl.x,cl.y,cl.z],[0,0,0],[cl.s*1.6,cl.s*0.75,cl.s*1.1],[0.98,0.99,1],[0.25,0.28,0.32]));
    }
    // ================= STAGE 2: GOLDEN PYRAMID LABYRINTH =================
    else if (w === 'pyramid') {
      // Wide Square Desert Courtyard
      drawPart(null,GEO.box,[0,-0.6,-1.7],[0,0,0],[27.0,1.2,34.5],[0.92,0.76,0.44]);
      drawPart(null,GEO.box,[0,-2.6,-1.7],[0,0,0],[24.5,2.8,32.0],[0.72,0.52,0.28]);
      // Oasis Water Pond in South-East corner
      drawPart(null,GEO.cyl,[9.5,0.03,6.5],[0,0,0],[5.2,0.06,5.2],[0.18,0.76,0.92],[0.1,0.3,0.45]);
      // Decorative Sandstone Labyrinth Pillars
      [[-11.5,8],[11.5,8],[-11.5,-2],[11.5,-2],[-11.5,-13],[11.5,-13]].forEach(([px,pz])=>{
        drawPart(null,GEO.box,[px,2.0,pz],[0,0,0],[1.6,4.0,1.6],[0.86,0.68,0.36]);
        drawPart(null,GEO.cone,[px,4.6,pz],[0,0,0],[1.8,1.2,1.8],[0.98,0.82,0.22],[0.25,0.18,0.02]);
      });
      // 3-Tier Stepped Golden Pyramid!
      drawPart(null,GEO.box,[0,0.9,-9.5],[0,0,0],[16.4,1.8,14.0],[0.88,0.68,0.32]); // Tier 2 (y=1.8)
      drawPart(null,GEO.box,[0,2.7,-10.5],[0,0,0],[9.2,1.8,8.2],[0.95,0.78,0.34]);  // Summit Tier 3 (y=3.6)
      // Wind Jump Boost Pads + Pulsing Guide Rings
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
      // Glowing Molten Lava Sea Below!
      drawPart(null,GEO.box,[0,-2.8,-14],[0,0,0],[95,0.5,95],[0.95,0.28,0.06],[0.65,0.18,0.02]);
      // South Obsidian Island + Side Stepping Rocks + West/East Valve Islands + North Boss Core
      drawPart(null,GEO.cyl,[0,-0.5,5.5],[0,0,0],[13.6,1.0,13.6],[0.26,0.24,0.30]);
      drawPart(null,GEO.box,[-5.5,-0.25,-4.5],[0,0,0],[3.8,0.5,7.2],[0.32,0.28,0.35]);
      drawPart(null,GEO.box,[ 5.5,-0.25,-4.5],[0,0,0],[3.8,0.5,7.2],[0.32,0.28,0.35]);
      drawPart(null,GEO.cyl,[-11.5,-0.5,-21.5],[0,0,0],[13.0,1.0,13.0],[0.26,0.24,0.30]);
      drawPart(null,GEO.cyl,[ 11.5,-0.5,-21.5],[0,0,0],[13.0,1.0,13.0],[0.26,0.24,0.30]);
      drawPart(null,GEO.cyl,[0,0.05,-28.5],[0,0,0],[12.4,1.1,12.4],[0.34,0.22,0.28],[0.15,0.04,0.02]);
      // 2 Giant Rotating Stone Gears + Pulsing Magma Hub!
      state.gears.forEach(g => {
        const pScale = 1 + Math.sin(state.time*4 + g.cx)*0.08;
        Mat4.fromTRS(entityMat, [g.cx, -0.1, g.cz], [0, g.ang, 0], [1,1,1]);
        drawPart(entityMat,GEO.cyl,[0,0,0],[0,0,0],[g.r*2,0.45,g.r*2],[0.48,0.44,0.42]);
        drawPart(entityMat,GEO.cyl,[0,0.25,0],[0,0,0],[1.8*pScale,0.32,1.8*pScale],[0.98,0.56,0.12],[0.7,0.3,0.04]);
        for(let t=0;t<8;t++){const a=(t/8)*Math.PI*2; drawPart(entityMat,GEO.box,[Math.cos(a)*g.r,0,Math.sin(a)*g.r],[0,-a,0],[1.2,0.42,1.1],[0.55,0.48,0.42]);}
      });
      // Unlocked Cooled Obsidian Bridges to North Boss Core
      if (state.stageUnlocked) {
        drawPart(null,GEO.box,[-5.5,0.0,-26.5],[0,0.35,0],[9.2,0.45,3.2],[0.25,0.78,0.92],[0.15,0.45,0.65]);
        drawPart(null,GEO.box,[ 5.5,0.0,-26.5],[0,-0.35,0],[9.2,0.45,3.2],[0.25,0.78,0.92],[0.15,0.45,0.65]);
      }
      // Rising glowing lava embers
      state.ambientMotes.forEach(b=>drawPart(null,GEO.octa,[b.x,b.y,b.z],[state.time*4,0,0],[b.r,b.r,b.r],[1,0.55,0.12],[0.9,0.35,0.05]));
    }
    // ================= STAGE 4: CROSS-SHAPED ATLANTIS SUNKEN TEMPLE =================
    else if (w === 'ocean') {
      drawPart(null,GEO.cyl,[0,-0.55,1.0],[0,0,0],[15.2,1.1,15.2],[0.72,0.82,0.78]);
      drawPart(null,GEO.box,[0,-0.55,8.6],[0,0,0],[6.8,1.1,5.6],[0.68,0.80,0.78]);
      // West Pink Coral Wing & East Cyan Coral Wing (Raised y=1.2) + Guiding Glow Rings
      drawPart(null,GEO.box,[-10.8,0.6,-1.0],[0,0,0],[9.4,1.2,6.4],[0.88,0.48,0.64]);
      drawPart(null,GEO.box,[ 10.8,0.6,-1.0],[0,0,0],[9.4,1.2,6.4],[0.24,0.80,0.78]);
      const ringPulse = 1 + Math.sin(state.time*3.2)*0.12;
      drawPart(null,GEO.cyl,[-12.0,1.24,-1.0],[0,0,0],[2.8*ringPulse,0.06,2.8*ringPulse],[1.0,0.55,0.75],[0.6,0.2,0.4],0.42);
      drawPart(null,GEO.cyl,[ 12.0,1.24,-1.0],[0,0,0],[2.8*ringPulse,0.06,2.8*ringPulse],[0.35,0.95,1.0],[0.15,0.55,0.65],0.42);
      // North Sanctuary
      drawPart(null,GEO.cyl,[0,-0.55,-30.5],[0,0,0],[18.0,1.1,18.0],[0.66,0.78,0.82]);
      // Moving Jellyfish Ferry & Causeway
      if (state.stageUnlocked) {
        const jp=state.jellyPlat;
        drawPart(null,GEO.cyl,[jp.x,0.12,jp.z],[0,0,0],[5.2,0.35,5.2],[0.45,0.92,1.0],[0.25,0.65,0.9],0.88);
        drawPart(null,GEO.sphere,[jp.x,-0.3,jp.z],[0,0,0],[3.8,0.9,3.8],[0.88,0.42,0.98],[0.4,0.15,0.5],0.68);
        for(let i=0;i<5;i++){const tz=-8.2-i*2.8;drawPart(null,GEO.box,[0,-0.15,tz],[0,0,0],[4.4,0.35,2.2],[0.35,0.88,0.96],[0.15,0.45,0.65],0.75);}
      }
      state.ambientMotes.forEach(b=>drawPart(null,GEO.sphere,[b.x+Math.sin(state.time*2+b.z)*0.4,b.y,b.z],[0,0,0],[b.r,b.r,b.r],[0.55,0.95,1],[0.3,0.7,0.9],0.55));
    }
    // ================= STAGE 5: STARLIGHT BALANCE CITADEL =================
    else {
      const b = state.balance;
      // South Observatory Plaza & North Citadel
      drawPart(null,GEO.cyl,[0,-0.55,1.5],[0,0,0],[21.2,1.1,21.2],[0.32,0.30,0.56]);
      drawPart(null,GEO.islandCone,[0,-4.6,1.5],[0,0,0],[10.4,7.0,10.4],[0.20,0.18,0.38]);
      drawPart(null,GEO.cyl,[0,-0.55,-30.5],[0,0,0],[19.2,1.1,19.2],[0.36,0.30,0.58]);
      drawPart(null,GEO.islandCone,[0,-4.5,-30.5],[0,0,0],[9.6,6.8,9.6],[0.22,0.18,0.40]);
      // Giant Observatory Golden Pillars
      [[-8.2,-1.5],[8.2,-1.5],[-7.5,-26.0],[7.5,-26.0]].forEach(([px,pz])=>{
        drawPart(null,GEO.cyl,[px,2.2,pz],[0,0,0],[0.9,4.4,0.9],[0.58,0.52,0.72]);
        drawPart(null,GEO.octa,[px,5.0+Math.sin(state.time*2.6+px)*0.2,pz],[0,state.time*1.8,0],[0.65,0.85,0.65],[0.98,0.86,0.32],[0.55,0.42,0.08]);
      });

      // GIANT 3D BALANCE SCALE at (0, 0, -9.8)
      drawPart(null,GEO.cyl,[0,0.3,-9.8],[0,0,0],[2.8,0.6,2.8],[0.55,0.48,0.70]);
      drawPart(null,GEO.taper,[0,2.2,-9.8],[0,0,0],[1.4,3.4,1.4],[0.88,0.72,0.28],[0.22,0.16,0.03]);
      Mat4.fromTRS(entityMat,[0,3.85,-9.8],[0,0,b.tilt],[1,1,1]);
      drawPart(entityMat,GEO.box,[0,0,0],[0,0,0],[10.4,0.42,0.62],[0.95,0.80,0.28],[0.3,0.22,0.04]);
      drawPart(entityMat,GEO.sphere,[0,0,0],[0,0,0],[0.95,0.95,0.95],b.solved?[0.35,0.98,0.65]:[1,0.9,0.3],[0.3,0.4,0.1]);
      // Left Target Pan (Golden) & Stacked Crystal
      const lx = -Math.cos(b.tilt)*4.8, ly = 3.85 - Math.sin(b.tilt)*4.8;
      drawPart(null,GEO.cyl,[lx,ly-1.15,-9.8],[0,0,0],[0.14,2.2,0.14],[0.95,0.84,0.42]);
      drawPart(null,GEO.cyl,[lx,ly-2.1,-9.8],[0,0,0],[2.8,0.22,2.8],[0.96,0.78,0.22],[0.28,0.2,0.04]);
      drawPart(null,GEO.octa,[lx,ly-1.3,-9.8],[0,state.time*2,0],[1.05,1.25,1.05],[1,0.88,0.28],[0.55,0.4,0.05]);
      // Right Player Pan (Cyan) & Dynamically Stacked Weight Orbs
      const rx = Math.cos(b.tilt)*4.8, ry = 3.85 + Math.sin(b.tilt)*4.8;
      drawPart(null,GEO.cyl,[rx,ry-1.15,-9.8],[0,0,0],[0.14,2.2,0.14],[0.55,0.92,1.0]);
      drawPart(null,GEO.cyl,[rx,ry-2.1,-9.8],[0,0,0],[2.8,0.22,2.8],b.solved?[0.35,0.98,0.65]:[0.25,0.88,1.0],[0.12,0.35,0.5]);
      b.placed.slice(0, 6).forEach((pl, idx) => {
        const ox = rx + (idx % 2 === 0 ? -0.45 : 0.45) * (b.placed.length > 1 ? 1 : 0);
        const oy = ry - 1.65 + Math.floor(idx / 2) * 0.65;
        drawPart(null,GEO.sphere,[ox,oy,-9.8],[0,0,0],[0.62,0.62,0.62],pl.color,[pl.color[0]*0.4,pl.color[1]*0.4,pl.color[2]*0.4]);
      });

      // 3 Glowing Weight Pedestals + Center Reset Pedestal
      b.orbs.forEach(orb => {
        drawPart(null,GEO.cyl,[orb.x,0.25,orb.z],[0,0,0],[2.0,0.5,2.0],[0.42,0.40,0.66]);
        drawPart(null,GEO.sphere,[orb.x,1.15+Math.sin(state.time*3.2+orb.x)*0.15,orb.z],[0,0,0],[0.95,0.95,0.95],orb.color,[orb.color[0]*0.5,orb.color[1]*0.5,orb.color[2]*0.5]);
      });
      if (!b.solved) {
        drawPart(null,GEO.cyl,[b.resetPad.x,0.12,b.resetPad.z],[0,0,0],[2.0,0.24,2.0],b.current>0?[0.98,0.42,0.48]:[0.45,0.48,0.62],[0.25,0.08,0.1]);
      }

      // Rainbow Star Bridge to North Citadel when balanced!
      const rbColors = [[1,0.45,0.65],[1,0.72,0.25],[1,0.95,0.3],[0.35,0.96,0.65],[0.35,0.85,1],[0.72,0.5,1]];
      for(let i=0;i<6;i++){
        const tz=-10.2-i*2.15, t=Math.max(0,Math.min(1,state.bridgeAnim*1.45-i*0.1)), e=1-Math.pow(1-t,3);
        const col=rbColors[i];
        drawPart(null,GEO.box,[0,-2.6*(1-e)-0.22*e,tz],[0,0,0],[4.6,0.42,1.9],col,[col[0]*0.45,col[1]*0.45,col[2]*0.45],0.92);
      }
      // Twinkling night sky stars
      state.ambientMotes.forEach(s=>drawPart(null,GEO.octa,[s.x,s.y,s.z],[state.time*2.5,state.time*1.8,0],[s.r*0.8,s.r*0.8,s.r*0.8],[1,0.96,0.68],[0.8,0.72,0.3]));
    }

    // --- COMMON STAGE ELEMENTS (Locks, Sprint Ring, Boss, Altars, Chests, Monsters, Mage) ---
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
