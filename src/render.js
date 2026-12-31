  // =========================================================================
  // 13. RENDERING 4 COMPLETELY DIFFERENT 3D WORLDS!
  // =========================================================================
  const projMat=Mat4.create(), viewMat=Mat4.create(), vpMat=Mat4.create(), entityMat=Mat4.create();
  function resize(){const dpr=Math.min(window.devicePixelRatio||1,2),w=canvas.clientWidth,h=canvas.clientHeight;if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);}gl.viewport(0,0,canvas.width,canvas.height);}
  window.addEventListener('resize', resize);
  function projectToScreen(wx,wy,wz){const x=vpMat[0]*wx+vpMat[4]*wy+vpMat[8]*wz+vpMat[12],y=vpMat[1]*wx+vpMat[5]*wy+vpMat[9]*wz+vpMat[13],z=vpMat[2]*wx+vpMat[6]*wy+vpMat[10]*wz+vpMat[14],w=vpMat[3]*wx+vpMat[7]*wy+vpMat[11]*wz+vpMat[15];if(w<=0.1)return{visible:false,x:0,y:0};const nx=x/w,ny=y/w;return{visible:nx>=-1.15&&nx<=1.15&&ny>=-1.15&&ny<=1.15&&z/w<1,x:(nx*0.5+0.5)*canvas.clientWidth,y:(1-(ny*0.5+0.5))*canvas.clientHeight};}
  function drawShadow(x,y,z,r){if(window.__THREE_ACTIVE)return;gl.depthMask(false);drawPart(null,GEO.cyl,[x,y+0.04,z],[0,0,0],[r*2,0.02,r*2],[0.06,0.12,0.14],[0,0,0],0.4);gl.depthMask(true);}

  const FALLBACK_MAGE_PRESET = {
    portraitId:'mage', gender:'boy',
    hairColor:[0.26,0.20,0.36], skinColor:[1.0,0.85,0.70],
    outfitColor:[0.18,0.50,0.88], accentColor:[1.0,0.86,0.22], eyeColor:[0.14,0.24,0.48],
    hairStyle:'swept', accessory:'none'
  };
  const FALLBACK_FAIRY_PRESET = {
    portraitId:'fairy', gender:'girl',
    hairColor:[0.58,0.92,1.0], skinColor:[1.0,0.89,0.82],
    outfitColor:[0.38,0.74,0.96], accentColor:[0.96,0.68,1.0], eyeColor:[0.20,0.68,0.95],
    hairStyle:'bob', accessory:'none'
  };
  const HAT_FIT = {
    star:    { brimLift: 0.08, brooch: false, tuckTuft: false },
    goggles: { brimLift: 0.08, brooch: false, tuckTuft: false },
    ribbon:  { brimLift: 0.02, brooch: true,  broochY: 1.96, broochZ: 0.34, tuckTuft: false },
    pearl:   { brimLift: 0.02, brooch: true,  broochY: 2.02, broochZ: 0.34, tuckTuft: false },
    scarf:   { brimLift: 0.00, brooch: false, tuckTuft: false },
    cape:    { brimLift: 0.00, brooch: false, tuckTuft: false },
    spiky:   { brimLift: 0.00, brooch: false, tuckTuft: true  }
  };
  const RAINBOW_TRAIL_COLS = [
    [1.0, 0.36, 0.42],
    [1.0, 0.84, 0.24],
    [0.32, 0.96, 0.68],
    [0.44, 0.66, 1.0]
  ];

  function drawCharacterRig({ preset, leg = 0, bob = 0, blink = false, isPlayer = false, castTilt = -0.35, waveTimer = 0, nx = 0, t = 0, dist = 0, hatItem = null, wandCol = null, showHat = false, trailId = 'none' }) {
    const p = preset || FALLBACK_MAGE_PRESET;
    const gender = p.gender === 'boy' ? 'boy' : 'girl';
    const skinCol = p.skinColor || [1.0, 0.86, 0.74];
    const hairCol = p.hairColor || (gender === 'girl' ? [0.28, 0.16, 0.18] : [0.20, 0.22, 0.34]);
    // ALWAYS preserve the character's original robe/outfit color regardless of hat
    const outfitCol = p.outfitColor || (gender === 'girl' ? [0.92, 0.42, 0.58] : [0.22, 0.54, 0.86]);
    const accentCol = p.accentColor || [1.0, 0.84, 0.28];
    const eyeCol = p.eyeColor || (gender === 'girl' ? [0.22, 0.48, 0.82] : [0.18, 0.36, 0.54]);
    const hairStyle = p.hairStyle || (gender === 'girl' ? 'twintails' : 'spiky');
    const acc = p.accessory || 'none';
    const fit = HAT_FIT[acc] || { brimLift: 0, brooch: false, tuckTuft: false };
    const brimLift = showHat ? fit.brimLift : 0;
    const tuckTuft = showHat && (hairStyle === 'spiky' || fit.tuckTuft);
    const hatCol = (hatItem && hatItem.color) || [0.18, 0.50, 0.88];
    const phase = nx || 0;
    const activeWandCol = wandCol || [0.40, 0.90, 1.0];

    // Animated walking legs / boots
    drawPart(entityMat, GEO.box, [-0.18, 0.18, leg * 0.32], [leg, 0, 0], [0.21, 0.34, 0.28], [0.34, 0.20, 0.14]);
    drawPart(entityMat, GEO.box, [ 0.18, 0.18,-leg * 0.32], [-leg, 0, 0], [0.21, 0.34, 0.28], [0.34, 0.20, 0.14]);

    // Slim taper torso in preset.outfitColor
    drawPart(entityMat, GEO.taper, [0, 0.68, 0], [0, 0, 0], gender === 'girl' ? [0.76, 0.80, 0.66] : [0.64, 0.78, 0.56], outfitCol);

    // White collar & accent belt/sash
    drawPart(entityMat, GEO.cyl, [0, 1.04, 0], [0, 0, 0], [0.58, 0.12, 0.50], [0.98, 0.96, 0.92]);
    drawPart(entityMat, GEO.cyl, [0, 0.62, 0], [0, 0, 0], [0.66, 0.10, 0.58], accentCol, [accentCol[0]*0.2, accentCol[1]*0.2, accentCol[2]*0.2]);

    // Left arm (swings with walk for player, idle sway for NPC) & right arm (wand / wave)
    if (isPlayer) {
      const armSwing = leg * 0.65;
      drawPart(entityMat, GEO.cyl, [-0.40, 0.78, -armSwing * 0.18], [-armSwing, 0, 0.26], [0.16, 0.52, 0.16], outfitCol);
      drawPart(entityMat, GEO.sphere, [-0.48, 0.53, -armSwing * 0.30], [0, 0, 0], [0.15, 0.15, 0.15], skinCol);
      const raiseY = castTilt < -0.8 ? 0.26 : 0;
      drawPart(entityMat, GEO.cyl, [0.42, 0.88 + raiseY * 0.6, 0.16], [castTilt - 0.35, 0, -0.22], [0.16, 0.52, 0.16], outfitCol);
      drawPart(entityMat, GEO.sphere, [0.50, 0.82 + raiseY * 0.9, 0.36], [0, 0, 0], [0.15, 0.15, 0.15], skinCol);
      drawPart(entityMat, GEO.cyl, [0.54, 1.15 + raiseY, 0.55], [castTilt - 0.5, 0, -0.15], [0.08, 0.95, 0.08], [0.52, 0.32, 0.14]);
      drawPart(entityMat, GEO.octa, [0.58, 1.45 + (castTilt < -0.8 ? 0.38 : 0), 0.88], [t*2, t*3, 0], [0.34, 0.34, 0.34], activeWandCol, [activeWandCol[0]*0.6, activeWandCol[1]*0.6, activeWandCol[2]*0.6]);
    } else {
      const armIdle = Math.sin(t * 2.2 + phase) * 0.08;
      drawPart(entityMat, GEO.cyl, [-0.40, 0.78, 0], [0, 0, 0.26 + armIdle], [0.16, 0.52, 0.16], outfitCol);
      drawPart(entityMat, GEO.sphere, [-0.48, 0.52, 0], [0, 0, 0], [0.15, 0.15, 0.15], skinCol);
      if (waveTimer > 0) {
        const waveAng = Math.sin(t * 9.5) * 0.42;
        drawPart(entityMat, GEO.cyl, [0.42, 1.04, 0.08], [-0.25, 0, -2.35 + waveAng], [0.16, 0.54, 0.16], outfitCol);
        drawPart(entityMat, GEO.sphere, [0.56 + Math.sin(waveAng) * 0.18, 1.32, 0.12], [0, 0, 0], [0.16, 0.16, 0.16], skinCol);
      } else {
        drawPart(entityMat, GEO.cyl, [0.40, 0.78, 0], [0, 0, -0.26 - armIdle], [0.16, 0.52, 0.16], outfitCol);
        drawPart(entityMat, GEO.sphere, [0.48, 0.52, 0], [0, 0, 0], [0.15, 0.15, 0.15], skinCol);
      }
    }

    // Head
    drawPart(entityMat, GEO.sphere, [0, 1.40, 0], [0, 0, 0], [0.76, 0.74, 0.72], skinCol);

    // Base hair dome & layered hairstyle (consistent across NPC and player!)
    drawPart(entityMat, GEO.sphere, [0, 1.50, -0.06], [0, 0, 0], [0.84, 0.72, 0.80], hairCol);
    if (gender === 'boy' || hairStyle === 'spiky' || hairStyle === 'swept' || hairStyle === 'goggles') {
      drawPart(entityMat, GEO.box, [-0.14, 1.66, 0.28], [0.22, 0, 0.25], [0.34, 0.18, 0.22], hairCol);
      drawPart(entityMat, GEO.box, [ 0.16, 1.68, 0.26], [0.22, 0,-0.22], [0.30, 0.16, 0.20], hairCol);
      // Consistent top hair tuft for spiky/swept/goggles; tucked cleanly inside crown when wearing a hat
      if (!tuckTuft && (hairStyle === 'spiky' || hairStyle === 'swept' || hairStyle === 'goggles')) {
        drawPart(entityMat, GEO.cone, [0.02, 1.92, -0.02], [-0.25, 0, 0.22], [0.28, 0.36, 0.28], hairCol);
      }
    } else {
      drawPart(entityMat, GEO.box, [0, 1.66, 0.28], [0.2, 0, 0], [0.58, 0.18, 0.22], hairCol);
      if (hairStyle === 'twintails') {
        const sway = Math.sin(t * 2.8 + phase) * 0.08;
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

    // Signature accessory (smart hat fit keeps every identity visible!)
    if (acc === 'star') {
      drawPart(entityMat, GEO.octa, [0.28, 1.72, 0.28], [0, t * 1.4, 0], [0.18, 0.18, 0.10], [1.0, 0.90, 0.25], [0.5, 0.4, 0.05]);
    } else if (acc === 'ribbon' && !(showHat && fit.brooch)) {
      drawPart(entityMat, GEO.box, [-0.14, 1.80, 0.02], [0, 0, 0.25], [0.26, 0.14, 0.14], accentCol);
      drawPart(entityMat, GEO.box, [ 0.14, 1.80, 0.02], [0, 0,-0.25], [0.26, 0.14, 0.14], accentCol);
      drawPart(entityMat, GEO.sphere, [0, 1.80, 0.06], [0, 0, 0], [0.12, 0.12, 0.12], accentCol);
    } else if (acc === 'pearl' && !(showHat && fit.brooch)) {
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

    // Wizard hat / crown with smart brim lift & signature brooch relocation
    if (showHat) {
      drawPart(entityMat, GEO.cyl, [0, 1.82 + brimLift, -0.02], [-0.12, 0, 0], [1.40, 0.10, 1.40], hatCol);
      drawPart(entityMat, GEO.cone, [0, 2.30 + brimLift, -0.14], [-0.28, 0, 0], [0.82, 0.98, 0.82], hatCol);
      if (fit.brooch && acc === 'ribbon') {
        const em = [accentCol[0]*0.38, accentCol[1]*0.38, accentCol[2]*0.38];
        drawPart(entityMat, GEO.box, [-0.14, fit.broochY, fit.broochZ], [0, 0, 0.25], [0.24, 0.12, 0.10], accentCol, em);
        drawPart(entityMat, GEO.box, [ 0.14, fit.broochY, fit.broochZ], [0, 0,-0.25], [0.24, 0.12, 0.10], accentCol, em);
        drawPart(entityMat, GEO.sphere, [0, fit.broochY, fit.broochZ + 0.03], [0, 0, 0], [0.11, 0.11, 0.11], accentCol, em);
      } else if (fit.brooch && acc === 'pearl') {
        drawPart(entityMat, GEO.sphere, [0, fit.broochY, fit.broochZ], [0, 0, 0], [0.16, 0.16, 0.14], [0.95, 0.98, 1.0], [0.45, 0.55, 0.65]);
      } else {
        drawPart(entityMat, GEO.octa, [0, 2.04 + brimLift, 0.32], [0, t * 1.5, 0], [0.22, 0.22, 0.11], [1.0, 0.86, 0.2], [0.4, 0.32, 0.05]);
      }
    }

    // Fairy preset ALWAYS keeps all 4 shimmering translucent butterfly wings regardless of hat
    if (p.portraitId === 'fairy' || p.hasWings) {
      const flap = Math.sin(t * 7.5) * 0.32;
      drawPart(entityMat, GEO.octa, [-0.52, 1.08, -0.36], [0.18, 0.35 + flap, 0.48], [0.68, 0.44, 0.08], [0.58, 0.96, 1.0], [0.32, 0.72, 0.95], 0.66);
      drawPart(entityMat, GEO.octa, [ 0.52, 1.08, -0.36], [0.18,-0.35 - flap,-0.48], [0.68, 0.44, 0.08], [0.58, 0.96, 1.0], [0.32, 0.72, 0.95], 0.66);
      drawPart(entityMat, GEO.octa, [-0.42, 0.76, -0.38], [0.14, 0.30 + flap, 0.78], [0.46, 0.32, 0.07], [0.96, 0.68, 1.0], [0.58, 0.32, 0.78], 0.60);
      drawPart(entityMat, GEO.octa, [ 0.42, 0.76, -0.38], [0.14,-0.30 - flap,-0.78], [0.46, 0.32, 0.07], [0.96, 0.68, 1.0], [0.58, 0.32, 0.78], 0.60);
    }

    // Equipped SHOP_TRAILS cosmetics (player only)
    if (isPlayer && trailId && trailId !== 'none') {
      if (trailId === 'rainbow_trail') {
        for (let i = 0; i < 4; i++) {
          const a = t * 2.8 + (i / 4) * Math.PI * 2;
          const col = RAINBOW_TRAIL_COLS[i];
          drawPart(entityMat, GEO.octa, [Math.cos(a) * 0.96, 1.02 + Math.sin(t * 4.4 + i * 1.5) * 0.24, Math.sin(a) * 0.96], [t * 3.8, t * 2.6 + i, 0], [0.18, 0.22, 0.18], col, [col[0]*0.6, col[1]*0.6, col[2]*0.6], 0.92);
        }
      } else if (trailId === 'frost_aura') {
        for (let i = 0; i < 4; i++) {
          const a = -t * 2.4 + (i / 4) * Math.PI * 2;
          drawPart(entityMat, GEO.octa, [Math.cos(a) * 0.92, 0.92 + Math.sin(t * 3.6 + i * 1.6) * 0.26, Math.sin(a) * 0.92], [t * 2.2, t * 4.2 + i, 0], [0.16, 0.24, 0.08], [0.58, 0.96, 1.0], [0.30, 0.78, 1.0], 0.88);
        }
      } else if (trailId === 'phoenix_wings') {
        const flap = Math.sin(t * 6.2) * 0.28;
        drawPart(entityMat, GEO.octa, [-0.58, 1.12, -0.38], [0.18, 0.34 + flap, 0.44], [0.84, 0.52, 0.09], [1.0, 0.46, 0.12], [0.95, 0.36, 0.04], 0.78);
        drawPart(entityMat, GEO.octa, [ 0.58, 1.12, -0.38], [0.18,-0.34 - flap,-0.44], [0.84, 0.52, 0.09], [1.0, 0.46, 0.12], [0.95, 0.36, 0.04], 0.78);
        drawPart(entityMat, GEO.octa, [-0.46, 0.76, -0.40], [0.14, 0.28 + flap, 0.74], [0.56, 0.36, 0.07], [1.0, 0.82, 0.20], [0.92, 0.58, 0.08], 0.72);
        drawPart(entityMat, GEO.octa, [ 0.46, 0.76, -0.40], [0.14,-0.28 - flap,-0.74], [0.56, 0.36, 0.07], [1.0, 0.82, 0.20], [0.92, 0.58, 0.08], 0.72);
      } else if (trailId === 'lantern_cape') {
        const flutter = Math.sin(t * 3.8) * 0.10;
        drawPart(entityMat, GEO.box, [0, 0.74, -0.38], [0.22 + flutter, 0, 0], [0.76, 0.88, 0.08], [0.88, 0.16, 0.24], [0.35, 0.06, 0.08]);
        drawPart(entityMat, GEO.box, [0, 0.34, -0.46], [0.28 + flutter, 0, 0], [0.72, 0.14, 0.09], [1.0, 0.84, 0.24], [0.55, 0.40, 0.06]);
        drawPart(entityMat, GEO.sphere, [0, 0.62, -0.46], [0, 0, 0], [0.22, 0.26, 0.18], [1.0, 0.82, 0.26], [0.85, 0.56, 0.08], 0.90);
      } else if (trailId === 'astral_halo') {
        const haloY = (showHat ? 2.96 + brimLift : 2.16) + Math.sin(t * 3.2) * 0.06;
        drawPart(entityMat, GEO.cyl, [0, haloY, -0.06], [0.16, t * 1.4, Math.sin(t * 2.0) * 0.08], [1.08, 0.06, 1.08], [1.0, 0.88, 0.28], [0.75, 0.58, 0.10], 0.78);
        drawPart(entityMat, GEO.octa, [0, haloY + 0.08, 0.46], [0, t * 3.2, 0], [0.14, 0.16, 0.14], [1.0, 0.96, 0.65], [0.9, 0.78, 0.25], 0.92);
      }
    }

    // Distance-cull tiny eye/sparkle/blush sub-parts for far NPCs to protect mobile FPS
    if (isPlayer || dist < 24) {
      if (blink) {
        drawPart(entityMat, GEO.box, [-0.16, 1.41, 0.33], [0, 0, 0], [0.15, 0.03, 0.04], [0.18, 0.14, 0.16]);
        drawPart(entityMat, GEO.box, [ 0.16, 1.41, 0.33], [0, 0, 0], [0.15, 0.03, 0.04], [0.18, 0.14, 0.16]);
      } else {
        drawPart(entityMat, GEO.sphere, [-0.16, 1.42, 0.32], [0, 0, 0], [0.15, 0.19, 0.06], [1.0, 1.0, 1.0]);
        drawPart(entityMat, GEO.sphere, [ 0.16, 1.42, 0.32], [0, 0, 0], [0.15, 0.19, 0.06], [1.0, 1.0, 1.0]);
        drawPart(entityMat, GEO.sphere, [-0.16, 1.41, 0.35], [0, 0, 0], [0.09, 0.12, 0.04], eyeCol);
        drawPart(entityMat, GEO.sphere, [ 0.16, 1.41, 0.35], [0, 0, 0], [0.09, 0.12, 0.04], eyeCol);
        drawPart(entityMat, GEO.sphere, [-0.13, 1.46, 0.37], [0, 0, 0], [0.035, 0.035, 0.02], [1, 1, 1], [0.9, 0.9, 0.9]);
        drawPart(entityMat, GEO.sphere, [ 0.19, 1.46, 0.37], [0, 0, 0], [0.035, 0.035, 0.02], [1, 1, 1], [0.9, 0.9, 0.9]);
      }
      drawPart(entityMat, GEO.sphere, [-0.26, 1.31, 0.30], [0, 0, 0], [0.12, 0.07, 0.04], [1.0, 0.54, 0.60], [0.22, 0.05, 0.06], 0.45);
      drawPart(entityMat, GEO.sphere, [ 0.26, 1.31, 0.30], [0, 0, 0], [0.12, 0.07, 0.04], [1.0, 0.54, 0.60], [0.22, 0.05, 0.06], 0.45);
    }
  }

  function drawMage(p) {
    const t = state.time;
    const bob = p.grounded ? Math.abs(Math.sin(p.walkPhase)) * 0.12 : 0.05;
    const leg = p.grounded && Math.hypot(p.vx, p.vz) > 0.4 ? Math.sin(p.walkPhase) * 0.55 : 0;
    const gh = getGroundHeight(p.x, p.z);
    if (gh > -100) {
      drawShadow(p.x, gh, p.z, Math.max(0.45, 0.75 - (p.y - gh) * 0.1));
      if (!p.grounded) drawPart(null, GEO.cyl, [p.x, gh + 0.05, p.z], [0, 0, 0], [1.1, 0.03, 1.1], [0.4, 0.95, 1.0], [0.2, 0.6, 0.8], 0.55);
    }
    const avatarId = (typeof getActiveProfile === 'function' && getActiveProfile()?.avatarId) || 'mage';
    const preset = (typeof NPC_PROFILES !== 'undefined' && NPC_PROFILES[avatarId])
      || (avatarId === 'fairy' ? FALLBACK_FAIRY_PRESET : FALLBACK_MAGE_PRESET);
    const equippedHat = saveData.equippedHat || 'blue';
    const hatItem = SHOP_HATS.find(h => h.id === equippedHat) || SHOP_HATS[0];
    const wandCol = (SHOP_WANDS.find(w => w.id === saveData.equippedWand) || SHOP_WANDS[0]).color;
    // Mage wears classic blue hat by default; 6 anime avatars & fairy hide default 'blue'/'none' hat
    const showHat = avatarId === 'mage'
      ? (equippedHat !== 'none')
      : (equippedHat !== 'none' && equippedHat !== 'blue');
    const trailId = saveData.equippedTrail || 'none';
    const castTilt = p.castAnim > 0 || state.activeEncounter ? -1.15 : -0.35 - leg * 0.5;
    const blink = Math.sin(t * 0.9) > 0.97;

    Mat4.fromTRS(entityMat, [p.x, p.y + bob, p.z], [0, p.yaw, 0], [1, 1, 1]);
    drawCharacterRig({
      preset, leg, bob, blink, isPlayer: true, castTilt, waveTimer: 0,
      nx: p.walkPhase || 0, t, dist: 0, hatItem, wandCol, showHat, trailId
    });

    // Streak fire aura & speed boost aura: 4 tiny spinning glowing star motes orbiting the player
    const hasStreakAura = (typeof mathGen !== 'undefined' && mathGen.streak >= 3);
    const hasSpeedAura = (state.speedBoostTimer || 0) > 0;
    if (hasStreakAura || hasSpeedAura) {
      for (let i = 0; i < 4; i++) {
        const a = t * 3.4 + (i / 4) * Math.PI * 2;
        const mr = 0.88;
        const mx = Math.cos(a) * mr;
        const mz = Math.sin(a) * mr;
        const my = 0.96 + Math.sin(t * 5.2 + i * 1.6) * 0.22;
        const useSpeed = hasSpeedAura && (!hasStreakAura || i % 2 === 1);
        const col = useSpeed ? [0.25, 0.96, 1.0] : [1.0, 0.72, 0.16];
        const em = useSpeed ? [0.18, 0.78, 1.0] : [1.0, 0.45, 0.06];
        drawPart(entityMat, GEO.octa, [mx, my, mz], [t * 4.5, t * 3.8 + i, 0], [0.17, 0.22, 0.17], col, em, 0.92);
      }
    }

    // Stage 11 carried cart stack above head/hat
    if (state.worldId === 'carnival' && state.carnival && state.carnival.cart && state.carnival.cart.length > 0) {
      const stackBase = showHat ? 2.95 : 2.35;
      state.carnival.cart.slice(0, 6).forEach((item, idx) => {
        const col = item.color || [1.0, 0.78, 0.25];
        const sy = stackBase + idx * 0.44 + Math.sin(t * 4 + idx * 0.9) * 0.04;
        const swayX = Math.sin(t * 3 + idx * 0.7) * 0.04;
        drawPart(entityMat, GEO.box, [swayX, sy, -0.06], [0, t * 1.4 + idx * 0.5, 0], [0.42, 0.36, 0.42], col, [col[0]*0.45, col[1]*0.45, col[2]*0.45]);
      });
    }
  }

  function drawNpc(npc) {
    const nx = npc.x, ny = npc.y || 0, nz = npc.z;
    const dist = Math.hypot(state.player.x - nx, state.player.z - nz);
    const t = state.time;
    const idleBob = Math.sin(t * 2.6 + nx) * 0.04;
    const yaw = npc.yaw !== undefined ? npc.yaw : 0;
    const blink = (npc.blinkTimer !== undefined && npc.blinkTimer <= 0);

    drawShadow(nx, ny, nz, 0.62);
    // Subtle friendly aura ring under NPC when player is nearby
    if (dist < 6.0) {
      const rp = 1 + Math.sin(t * 3.8) * 0.08;
      drawPart(null, GEO.cyl, [nx, ny + 0.04, nz], [0, 0, 0], [1.45 * rp, 0.03, 1.45 * rp], [1.0, 0.9, 0.45], [0.45, 0.35, 0.08], 0.35);
    }

    Mat4.fromTRS(entityMat, [nx, ny + idleBob, nz], [0, yaw, 0], [1, 1, 1]);
    drawCharacterRig({
      preset: npc, leg: 0, bob: idleBob, blink, isPlayer: false,
      castTilt: 0, waveTimer: npc.waveTimer || 0, nx, t, dist,
      hatItem: null, wandCol: null, showHat: false, trailId: 'none'
    });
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
      clockwork:[0.58,0.44,0.26], frost:[0.62,0.86,0.96], harbor:[0.24,0.46,0.62], skyline:[0.56,0.72,0.48], citadel:[0.28,0.22,0.52], carnival:[0.68,0.24,0.32]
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
    else if (w === 'carnival') {
      // STAGE 11: LANTERN JESTER (幻燈戲法師)
      // Festive crimson-gold lantern cape fluttering behind
      drawPart(entityMat, GEO.box, [0,2.25,-0.92], [-0.18 + Math.sin(t*2.8)*0.08,0,0], [2.9,2.8,0.22], [0.88,0.18,0.28], [0.32,0.06,0.08]);
      drawPart(entityMat, GEO.box, [0,0.95,-1.08], [-0.28 + Math.sin(t*2.8)*0.10,0,0], [2.4,0.42,0.18], [1.0,0.82,0.22], [0.55,0.40,0.06]);
      // Diamond Harlequin torso (two-tone crimson & indigo + gold diamond chest)
      drawPart(entityMat, GEO.taper, [0,1.68,0], [0,0,0], [2.15,2.75,1.85], [0.84,0.20,0.34], [0.22,0.05,0.10]);
      drawPart(entityMat, GEO.octa, [0,2.15,0.88], [0,0,0], [0.68,0.92,0.24], [1.0,0.86,0.24], [0.58,0.45,0.08]);
      // Ruffled golden collar
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        drawPart(entityMat, GEO.cone, [Math.cos(a)*0.95, 2.86, Math.sin(a)*0.75], [Math.sin(a)*0.45, 0, -Math.cos(a)*0.45], [0.52, 0.56, 0.52], i%2===0?[1.0,0.84,0.24]:[0.98,0.94,0.88], [0.22,0.18,0.04]);
      }
      // Mischievous glowing porcelain mask head
      drawPart(entityMat, GEO.sphere, [0,3.62,0.08], [0,0,0], [1.48,1.52,1.42], [0.98,0.95,0.90], [0.20,0.16,0.18]);
      drawPart(entityMat, GEO.sphere, [-0.34,3.68,0.72], [0,0,0.22], [0.34,0.20,0.14], [1.0,0.90,0.18], [1.0,0.76,0.10]); // Left glowing eye
      drawPart(entityMat, GEO.sphere, [ 0.34,3.68,0.72], [0,0,-0.22], [0.34,0.20,0.14], [0.28,0.98,1.0], [0.22,0.85,1.0]); // Right glowing eye
      drawPart(entityMat, GEO.sphere, [0,3.44,0.80], [0,0,0], [0.24,0.24,0.20], [0.96,0.24,0.34], [0.45,0.08,0.10]); // Jester nose
      // Two-tone diamond Jester Hat + golden jingle bells!
      drawPart(entityMat, GEO.cone, [-0.72,4.58,0.06], [0.12,0,0.68], [0.95,1.65,0.95], [0.92,0.22,0.36], [0.28,0.06,0.10]);
      drawPart(entityMat, GEO.sphere, [-1.42,5.02,0.18], [0,0,0], [0.38,0.38,0.38], [1.0,0.88,0.24], [0.75,0.58,0.10]);
      drawPart(entityMat, GEO.cone, [ 0.72,4.58,0.06], [0.12,0,-0.68], [0.95,1.65,0.95], [0.24,0.72,0.98], [0.08,0.28,0.48]);
      drawPart(entityMat, GEO.sphere, [ 1.42,5.02,0.18], [0,0,0], [0.38,0.38,0.38], [1.0,0.88,0.24], [0.75,0.58,0.10]);
      drawPart(entityMat, GEO.octa, [0,4.45,0.42], [0,t*2.4,0], [0.46,0.56,0.24], [1.0,0.88,0.24], [0.65,0.50,0.08]);
      // Spinning star wand hovering on right side
      const wBob = Math.sin(t*3.6)*0.22;
      drawPart(entityMat, GEO.cyl, [2.15,2.35+wBob,0.52], [0,0,-0.25], [0.16,3.1,0.16], [0.96,0.78,0.22], [0.35,0.25,0.04]);
      drawPart(entityMat, GEO.octa, [2.52,3.95+wBob,0.52], [t*2.2,t*3.6,0], [0.78,0.78,0.78], [1.0,0.92,0.28], [0.85,0.68,0.12]);
      // Orbiting festival lantern orbs
      const orbCols = [[1.0,0.34,0.32],[1.0,0.84,0.22],[0.32,0.95,0.92],[0.92,0.42,0.98]];
      for (let i = 0; i < 4; i++) {
        const a = -t * 1.4 + (i / 4) * Math.PI * 2;
        const oc = orbCols[i];
        drawPart(entityMat, GEO.sphere, [Math.cos(a)*2.25, 1.55+Math.sin(t*4+i)*0.22, Math.sin(a)*1.85], [0,0,0], [0.46,0.58,0.46], oc, [oc[0]*0.6,oc[1]*0.6,oc[2]*0.6]);
      }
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
    citadel:   { zenith:[0.05,0.03,0.18], horizon:[0.20,0.14,0.42], fog:[0.14,0.10,0.34], hemiLow:[0.20,0.18,0.44], hemiHigh:[0.82,0.88,1.0], rim:[0.46,0.96,1.0], rimS:0.46, fogS:50, fogE:140, sun:[0.42,0.88,0.36], aurora:1.0, mote:[0.78,0.92,1.0], moteEm:[0.52,0.62,0.95], moteGeo:'octa' },
    carnival:  { zenith:[0.11,0.08,0.28], horizon:[0.88,0.42,0.34], fog:[0.28,0.16,0.34], hemiLow:[0.30,0.20,0.36], hemiHigh:[1.0,0.86,0.72], rim:[1.0,0.80,0.42], rimS:0.42, fogS:48, fogE:138, sun:[0.56,0.72,0.34], aurora:0.45, mote:[1.0,0.78,0.28], moteEm:[0.85,0.46,0.10], moteGeo:'octa' }
  };

  function render() {
    const useThree = Boolean(window.__THREE_ENGINE && window.__THREE_ENGINE.ready);
    window.__THREE_ACTIVE = useThree;
    resize(); const w = state.worldId, bm = BIOMES[w] || BIOMES.sky;
    const aspect = canvas.width / Math.max(1, canvas.height);
    // BUG-03: Compensate vertical FOV on portrait viewports so horizontal FOV never collapses into tunnel vision.
    const baseFov = Math.PI / 3.4;
    const fov = aspect < 1 ? Math.min(Math.PI * 0.47, 2 * Math.atan(Math.tan(baseFov / 2) / Math.max(0.55, aspect))) : baseFov;
    Mat4.perspective(projMat, fov, aspect, 1.2, 160);
    const eye = [state.camPos[0]+state.kickOffset[0], state.camPos[1]+state.kickOffset[1], state.camPos[2]];
    const target = [state.player.x, state.player.y+1.5, state.player.z];
    Mat4.lookAt(viewMat, eye, target, [0,1,0]);
    Mat4.multiply(vpMat, projMat, viewMat);

    if (useThree) {
      window.__THREE_ENGINE.beginFrame(w, bm, fov, aspect, eye, target, state);
    } else {
      // BUG-11: Keep gl.CULL_FACE disabled because several legacy scaled/open primitives rely on double-sided visibility;
      // translucent rings, halos, and shockwaves explicitly disable depth writes with gl.depthMask(false) and restore true.
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(bm.fog[0], bm.fog[1], bm.fog[2], 1.0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      drawSkyBackdrop(bm.zenith, bm.horizon, bm.fog, state.time, bm.aurora, state.camYaw);
      gl.uniformMatrix4fv(LOC.uProj,false,projMat); gl.uniformMatrix4fv(LOC.uView,false,viewMat);
      gl.uniform3fv(LOC.uCamPos,eye); gl.uniform3fv(LOC.uSunDir,bm.sun); gl.uniform3fv(LOC.uFogColor,bm.fog);
      gl.uniform3fv(LOC.uHemiLow,bm.hemiLow); gl.uniform3fv(LOC.uHemiHigh,bm.hemiHigh);
      gl.uniform3fv(LOC.uRimColor,bm.rim); gl.uniform1f(LOC.uRimStrength,bm.rimS);
      gl.uniform1f(LOC.uFogStart,bm.fogS); gl.uniform1f(LOC.uFogEnd,bm.fogE); gl.uniform1f(LOC.uTime,state.time);
    }

    // Subtle Sun/Moon disc in upper horizon sky
    const discCol = w==='carnival' ? [1.0,0.84,0.48] : ((w==='balance'||w==='frost'||w==='citadel') ? [0.92,0.96,1.0] : (w==='lava' ? [1.0,0.42,0.18] : [1.0,0.94,0.62]));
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
      // BUG-17: Tapered sandstone base and smaller rimmed oasis disc to avoid bottom-edge slab and pillar clipping
      drawPart(null,GEO.box,[0,-0.6,-1.7],[0,0,0],[27.0,1.2,34.5],[0.88,0.72,0.42]);
      drawPart(null,GEO.islandCone,[0,-3.9,-1.7],[0,0,0],[13.2,5.6,15.8],[0.64,0.48,0.28]);
      drawPart(null,GEO.cyl,[6.2,0.03,9.2],[0,0,0],[4.6,0.08,4.6],[0.78,0.66,0.42]);
      drawPart(null,GEO.cyl,[6.2,0.09,9.2],[0,0,0],[4.0,0.06,4.0],[0.20,0.72,0.88],[0.08,0.24,0.36]);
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
      drawPart(null,GEO.box,[-5.5,-0.25,-3.0],[0,0,0],[4.4,0.5,11.0],[0.32,0.28,0.35]);
      drawPart(null,GEO.box,[ 5.5,-0.25,-3.0],[0,0,0],[4.4,0.5,11.0],[0.32,0.28,0.35]);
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
      drawPart(null,GEO.box,[0,-0.64,8.6],[0,0,0],[6.8,1.1,5.6],[0.68,0.80,0.78]);
      drawPart(null,GEO.box,[-10.8,0.6,-1.0],[0,0,0],[9.4,1.2,6.4],[0.88,0.48,0.64]);
      drawPart(null,GEO.box,[ 10.8,0.6,-1.0],[0,0,0],[9.4,1.2,6.4],[0.24,0.80,0.78]);
      // Coral fans & glowing sea pillars
      [[-14.5,1.5,-3.2],[14.5,1.5,-3.2],[-6.2,0.2,-3.8],[6.2,0.2,-3.8]].forEach(([cx,cy,cz],ci)=>{
        const cc = ci%2===0?[0.98,0.48,0.72]:[0.32,0.95,0.92];
        drawPart(null,GEO.octa,[cx,cy+0.9,cz],[0,state.time*0.8,0.2],[1.4,1.8,0.5],cc,[cc[0]*0.3,cc[1]*0.3,cc[2]*0.3]);
      });
      const ringPulse = 1 + Math.sin(state.time*3.2)*0.12;
      gl.depthMask(false);
      drawPart(null,GEO.cyl,[-12.0,1.29,-1.0],[0,0,0],[2.8*ringPulse,0.06,2.8*ringPulse],[1.0,0.55,0.75],[0.6,0.2,0.4],0.42);
      drawPart(null,GEO.cyl,[ 12.0,1.29,-1.0],[0,0,0],[2.8*ringPulse,0.06,2.8*ringPulse],[0.35,0.95,1.0],[0.15,0.55,0.65],0.42);
      gl.depthMask(true);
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
        drawPart(null,GEO.cyl,[wx,1.05,2.0],[0,state.time*(wi===0?0.6:-0.6),0],[8.2,0.08,8.2],[0.94,0.88,0.72]);
        drawPart(null,GEO.box,[wx,1.15,2.0],[0,state.time*(wi===0?0.9:-0.9),0],[0.28,0.06,5.6],[0.28,0.20,0.14]);
      });
      // Connecting ramps south plaza -> west/east dial wings
      [[-9.7,5.7,0.68],[9.7,5.7,-0.68]].forEach(([rx,rz,ryaw])=>{
        drawPart(null,GEO.box,[rx,0.35,rz],[0.16,ryaw,0],[4.4,0.42,6.6],[0.72,0.54,0.28]);
      });
      // North belfry (0, -14), r=9.6, y=1.4
      drawPart(null,GEO.cyl,[0,0.7,-14.0],[0,0,0],[19.2,1.4,19.2],[0.48,0.34,0.22]);
      drawPart(null,GEO.islandCone,[0,-3.6,-14.0],[0,0,0],[9.4,7.2,9.4],[0.24,0.18,0.12]);
      // Giant floating toothed brass gears in the backdrop (BUG-13)
      [[-18,4,-12,5.5,0.4],[18,5,-12,5.0,-0.5],[0,8,-26,8.0,0.25]].forEach(([gx,gy,gz,gr,gs])=>{
        drawPart(null,GEO.gear,[gx,gy,gz],[Math.PI/2,state.time*gs,0],[gr*2,3.4,gr*2],[0.78,0.60,0.26],[0.18,0.12,0.03]);
        drawPart(null,GEO.cyl,[gx,gy,gz],[Math.PI/2,0,0],[gr*0.42,0.6,gr*0.42],[0.46,0.34,0.18]);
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
      // BUG-12: Lower snow albedo so toon+hemi lighting never clips to pure #FFFFFF
      // South landing (0, 13), r=10.0, y=0
      drawPart(null,GEO.cyl,[0,-0.55,13.0],[0,0,0],[20.0,1.1,20.0],[0.66,0.78,0.90]);
      drawPart(null,GEO.islandCone,[0,-4.6,13.0],[0,0,0],[9.8,6.8,9.8],[0.34,0.52,0.72]);
      // West & East prism wings (±13.5, 0), r=5.2, y=0.8
      [-13.5, 13.5].forEach((wx) => {
        drawPart(null,GEO.cyl,[wx,0.4,0.0],[0,0,0],[10.4,0.8,10.4],[0.60,0.74,0.88],[0.06,0.16,0.26]);
        drawPart(null,GEO.cone,[wx,2.8,-2.8],[0,0,0],[1.8,4.0,1.8],[0.48,0.82,0.96],[0.16,0.42,0.62],0.84);
      });
      // Side ice causeways
      [[-9.4,5.0,0.68],[9.4,5.0,-0.68]].forEach(([rx,rz,ryaw])=>{
        drawPart(null,GEO.box,[rx,0.28,rz],[0.12,ryaw,0],[4.2,0.38,7.8],[0.54,0.76,0.90],[0.10,0.26,0.42],0.88);
      });
      // North sanctuary (0, -14.5), r=9.5, y=0.6
      drawPart(null,GEO.cyl,[0,0.3,-14.5],[0,0,0],[19.0,0.6,19.0],[0.64,0.77,0.89]);
      drawPart(null,GEO.islandCone,[0,-4.0,-14.5],[0,0,0],[9.3,7.0,9.3],[0.30,0.48,0.68]);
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
      // Bridge south <-> mid (clean step between south y=0.0 and mid terrace y=1.0)
      drawPart(null,GEO.box,[0,0.40,10.0],[0.26,0,0],[4.6,0.28,3.2],[0.72,0.54,0.32]);
      // West & East windmill terraces (±13.5, 1.5), r=4.8, y=1.0
      [-13.5, 13.5].forEach((wx, wi) => {
        drawPart(null,GEO.cyl,[wx,0.5,1.5],[0,0,0],[9.6,1.0,9.6],[0.42,0.84,0.40]);
        drawPart(null,GEO.box,[wx*0.62,0.72,1.5],[0,0,0],[4.4,0.36,4.2],[0.72,0.54,0.32]); // Bridge to mid (top 0.90, clean 0.10 below 1.00 terraces)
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
      // Rotating giant hollow astrolabe rings framing the Grand Dome (BUG-02, BUG-11)
      gl.depthMask(false);
      drawPart(null,GEO.ring,[0,5.5,-16.5],[Math.PI/2,state.time*0.25,0],[26.0,3.2,26.0],[0.98,0.84,0.28],[0.42,0.34,0.08],0.58);
      drawPart(null,GEO.ring,[0,5.5,-16.5],[Math.PI/2+0.5,-state.time*0.35,0],[22.0,2.6,22.0],[0.38,0.95,1.0],[0.22,0.58,0.82],0.52);
      gl.depthMask(true);
      // Unlocked star-bridge mid <-> north grand dome
      if (state.stageUnlocked) {
        for (let i=0;i<5;i++) {
          const tz = -3.6 - i*1.55, t = Math.max(0,Math.min(1,state.bridgeAnim*1.4-i*0.1)), e = 1-Math.pow(1-t,3);
          const hy = 0.6 + (i/4)*0.6;
          drawPart(null,GEO.box,[0,hy-0.18-2.0*(1-e),tz],[0.1,0,0],[5.0,0.38,1.8],[0.52,0.88,1.0],[0.28,0.58,0.85],0.88);
        }
      }
    }
    // ================= STAGE 11: STARLIGHT LANTERN CARNIVAL =================
    else if (w === 'carnival' && state.carnival) {
      const c = state.carnival, t = state.time;
      // Central circular festival plaza (0, 6.0), r=11.5, top strictly at y=0.0 (zero z-fighting)
      drawPart(null,GEO.cyl,[0,-0.62,6.0],[0,0,0],[23.0,1.0,23.0],[0.26,0.18,0.28]);
      drawPart(null,GEO.cyl,[0,-0.12,6.0],[0,0,0],[23.4,0.14,23.4],[0.96,0.72,0.26],[0.36,0.22,0.04]);
      drawPart(null,GEO.cyl,[0,-0.20,6.0],[0,0,0],[23.0,0.40,23.0],[0.48,0.34,0.42]);
      drawPart(null,GEO.islandCone,[0,-4.8,6.0],[0,0,0],[11.2,7.2,11.2],[0.22,0.14,0.26]);

      // Ring of floating paper lanterns slowly bobbing around the plaza perimeter + warm lantern posts
      const lanternCols = [[1.0,0.36,0.30],[1.0,0.76,0.22],[1.0,0.52,0.68],[0.36,0.92,0.96]];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const lx = Math.cos(a) * 10.6, lz = 6.0 + Math.sin(a) * 10.6;
        const bob = Math.sin(t * 2.1 + i * 1.1) * 0.28;
        const lc = lanternCols[i % lanternCols.length];
        if (i % 2 === 0 && Math.abs(lx) > 3.5) {
          drawPart(null,GEO.cyl,[lx,1.45,lz],[0,0,0],[0.26,2.9,0.26],[0.34,0.22,0.18]);
          drawPart(null,GEO.sphere,[lx,3.05+bob*0.35,lz],[0,0,0],[0.86,1.02,0.86],lc,[lc[0]*0.7,lc[1]*0.55,lc[2]*0.3]);
          drawPart(null,GEO.cyl,[lx,3.60+bob*0.35,lz],[0,0,0],[0.44,0.14,0.44],[0.98,0.82,0.26]);
        } else {
          // Floating sky lantern bobbing softly overhead
          drawPart(null,GEO.sphere,[lx*1.12,4.6+bob,lz],[0,t*0.5+i,0],[0.78,0.98,0.78],lc,[lc[0]*0.75,lc[1]*0.55,lc[2]*0.3],0.92);
          drawPart(null,GEO.cyl,[lx*1.12,5.12+bob,lz],[0,0,0],[0.38,0.10,0.38],[1.0,0.86,0.32]);
        }
      }

      // West bridge: straight flat plank aligned to terrain.js x in [-8.5,-5.5], z in [-0.5,4.5], clean step below y=0.0
      drawPart(null,GEO.box,[-7.0,-0.29,2.0],[0,0,0],[3.2,0.42,5.0],[0.56,0.36,0.26]);
      // West Tile Hop Platform (-11.5, 2.0): x in [-15.8,-7.2], z in [-2.3,6.3], solid top at y=0.0
      drawPart(null,GEO.box,[-11.5,-0.62,2.0],[0,0,0],[8.6,1.0,8.6],[0.24,0.20,0.40]);
      drawPart(null,GEO.box,[-11.5,-0.12,2.0],[0,0,0],[9.0,0.14,9.0],c.stamps.tile?[0.30,0.92,0.58]:[0.28,0.76,0.98],c.stamps.tile?[0.16,0.52,0.28]:[0.10,0.34,0.54]);
      drawPart(null,GEO.box,[-11.5,-0.20,2.0],[0,0,0],[8.6,0.40,8.6],[0.34,0.32,0.56]);
      // 9 floating Tile Hop pads seated cleanly on y=0.0
      (c.tileGrid || []).forEach((tile) => {
        const dy = tile.dropY || 0;
        let col = [0.28,0.46,0.86], em = [0.10,0.22,0.48];
        if (tile.stepped && tile.ok) { col = [1.0,0.84,0.24]; em = [0.72,0.52,0.10]; }
        else if (tile.stepped && !tile.ok) { col = [0.96,0.32,0.30]; em = [0.55,0.12,0.10]; }
        drawPart(null,GEO.box,[tile.x,0.11+dy,tile.z],[0,0,0],[1.95,0.22,1.95],col,em);
        drawPart(null,GEO.box,[tile.x,0.24+dy,tile.z],[0,0,0],[1.55,0.04,1.55],[col[0]*0.85+0.15,col[1]*0.85+0.15,col[2]*0.85+0.15],em);
      });

      // East bridge: sloped smoothly from x=5.5 (y=0.0) to x=8.2 (y=0.4), z in [0.2,3.8]
      drawPart(null,GEO.box,[6.85,-0.02,2.0],[0,0,0.147],[3.0,0.40,3.6],[0.56,0.36,0.26]);
      // East Block Builder Platform (11.5, 2.0): circular r=5.6 (diam 11.2), top strictly at y=0.4
      drawPart(null,GEO.cyl,[11.5,-0.24,2.0],[0,0,0],[11.2,1.0,11.2],[0.26,0.22,0.40]);
      drawPart(null,GEO.cyl,[11.5,0.28,2.0],[0,0,0],[11.6,0.14,11.6],c.stamps.blocks?[1.0,0.84,0.26]:[0.98,0.62,0.24],c.stamps.blocks?[0.55,0.40,0.06]:[0.42,0.22,0.05]);
      drawPart(null,GEO.cyl,[11.5,0.20,2.0],[0,0,0],[11.2,0.40,11.2],[0.42,0.34,0.52]);
      // 4 Blueprint bases + stacked 3D glowing magic cubes seated cleanly on y=0.4
      (c.blockSlots || []).forEach((slot, si) => {
        const sc = slot.color || [0.36,0.88,1.0];
        drawPart(null,GEO.cyl,[slot.x,0.52,slot.z],[0,0,0],[2.1,0.24,2.1],[0.42,0.36,0.56],[sc[0]*0.2,sc[1]*0.2,sc[2]*0.2]);
        const cnt = slot.count || 0;
        for (let k = 0; k < cnt; k++) {
          const isTop = k === cnt - 1;
          const bob = isTop ? Math.sin(t * 3.8 + si) * 0.06 : 0;
          drawPart(null,GEO.box,[slot.x,1.04+k*0.84+bob,slot.z],[0,isTop?Math.sin(t*1.6+si)*0.12:0,0],[1.22,0.78,1.22],sc,[sc[0]*0.42,sc[1]*0.42,sc[2]*0.42]);
        }
        if (c.stamps.blocks) {
          drawPart(null,GEO.octa,[slot.x,1.50+cnt*0.84+Math.sin(t*4+si)*0.12,slot.z],[0,t*2.8,0],[0.52,0.68,0.52],[1.0,0.90,0.24],[0.85,0.65,0.12]);
        }
      });

      // 4 Tented Market Stalls on plaza
      (c.marketItems || []).forEach((it, ii) => {
        const ic = it.color || [1.0,0.56,0.32];
        // Wooden stand base & 4 thin canopy posts
        drawPart(null,GEO.box,[it.x,0.55,it.z],[0,0,0],[2.1,1.1,1.5],[0.56,0.36,0.20]);
        drawPart(null,GEO.box,[it.x,1.14,it.z],[0,0,0],[2.25,0.14,1.65],[0.78,0.56,0.34]);
        [[-0.92,-0.62],[0.92,-0.62],[-0.92,0.62],[0.92,0.62]].forEach(([px,pz])=>{
          drawPart(null,GEO.cyl,[it.x+px,1.88,it.z+pz],[0,0,0],[0.12,1.55,0.12],[0.46,0.28,0.16]);
        });
        // Striped canopy roof
        drawPart(null,GEO.box,[it.x,2.68,it.z],[0,0,0],[2.35,0.22,1.75],ii%2===0?[0.94,0.30,0.32]:[0.24,0.68,0.96],[0.15,0.06,0.06]);
        drawPart(null,GEO.box,[it.x,2.80,it.z],[0,0,0],[1.4,0.16,1.80],[0.98,0.94,0.86],[0.12,0.10,0.08]);
        // Bobbing 3D item cube on counter
        drawPart(null,GEO.octa,[it.x,1.68+Math.sin(t*3.2+ii)*0.14,it.z],[0,t*2.4+ii,0],[0.68,0.68,0.68],ic,[ic[0]*0.55,ic[1]*0.55,ic[2]*0.55]);
      });

      // Checkout Counter (glowing amber)
      if (c.checkoutPos) {
        const cp = c.checkoutPos;
        const glow = c.stamps.market ? [0.35,0.98,0.65] : [1.0,0.78,0.22];
        drawPart(null,GEO.cyl,[cp.x,0.45,cp.z],[0,0,0],[2.8,0.9,2.8],[0.52,0.34,0.20]);
        drawPart(null,GEO.cyl,[cp.x,0.94,cp.z],[0,0,0],[3.0,0.16,3.0],glow,[glow[0]*0.55,glow[1]*0.45,glow[2]*0.12]);
        drawPart(null,GEO.octa,[cp.x,1.85+Math.sin(t*3.6)*0.16,cp.z],[0,t*2.6,0],[0.58,0.74,0.58],glow,[glow[0]*0.7,glow[1]*0.6,glow[2]*0.2]);
      }

      // Clear Cart Pad (soft slate disc)
      if (c.clearPos) {
        const clp = c.clearPos;
        const hasCart = (c.cart && c.cart.length > 0);
        drawPart(null,GEO.cyl,[clp.x,0.08,clp.z],[0,0,0],[2.2,0.16,2.2],hasCart?[0.82,0.44,0.52]:[0.44,0.46,0.56],hasCart?[0.35,0.12,0.16]:[0.05,0.05,0.08]);
      }

      // North Rainbow Track (x ∈ [-4.5, 4.5], z ∈ [-15.8, -4.2], top strictly at y=0.6)
      const rbCols = [[1.0,0.32,0.44],[1.0,0.62,0.20],[1.0,0.90,0.24],[0.30,0.96,0.60],[0.28,0.82,1.0],[0.68,0.44,1.0]];
      const trackSegs = 6;
      for (let i = 0; i < trackSegs; i++) {
        const tz = -5.1 - i * 1.95;
        const rc = rbCols[i % rbCols.length];
        if (c.finaleUnlocked) {
          const pulse = 0.42 + Math.sin(t * 4 + i * 0.8) * 0.14;
          drawPart(null,GEO.box,[0,0.40,tz],[0,0,0],[9.0,0.40,1.88],rc,[rc[0]*pulse,rc[1]*pulse,rc[2]*pulse]);
        } else {
          drawPart(null,GEO.box,[0,0.40,tz],[0,0,0],[9.0,0.38,1.82],[0.36,0.34,0.52],[0.06,0.06,0.12],0.45);
        }
      }

      // 3 Floating Sequence Rings (multi-segment glowing hoop framing each number)
      (c.rings || []).forEach((ring, ri) => {
        const isActive = c.finaleUnlocked && !c.ringsDone && ri === c.ringNextIdx;
        const rCol = ring.passed ? [0.35,0.98,0.65] : (isActive ? [1.0,0.88,0.24] : (ring.color || [0.32,0.90,1.0]));
        const rEm = ring.passed ? [0.25,0.72,0.42] : (isActive ? [0.85,0.68,0.14] : [rCol[0]*0.32,rCol[1]*0.32,rCol[2]*0.32]);
        const rRad = isActive ? 2.15 + Math.sin(t * 5) * 0.12 : 2.0;
        const cy = 2.65 + Math.sin(t * 2.5 + ri * 1.4) * 0.12;
        const segs = 12;
        for (let s = 0; s < segs; s++) {
          const a = (s / segs) * Math.PI * 2;
          drawPart(null,GEO.box,[ring.x + Math.cos(a)*rRad, cy + Math.sin(a)*rRad, ring.z],[0,0,a + Math.PI/2],[0.48,0.34,0.34],rCol,rEm,c.finaleUnlocked?0.94:0.35);
        }
      });

      // North Jester Stage (0, -21.0), r=8.4, top strictly at y=0.8 (zero z-fighting)
      drawPart(null,GEO.cyl,[0,0.18,-21.0],[0,0,0],[16.8,1.0,16.8],[0.30,0.18,0.32]);
      drawPart(null,GEO.cyl,[0,0.68,-21.0],[0,0,0],[17.2,0.14,17.2],[0.98,0.76,0.26],[0.40,0.26,0.04]);
      drawPart(null,GEO.cyl,[0,0.60,-21.0],[0,0,0],[16.8,0.40,16.8],[0.46,0.26,0.40]);
      drawPart(null,GEO.islandCone,[0,-4.2,-21.0],[0,0,0],[8.2,7.2,8.2],[0.20,0.12,0.28]);

      // 3 Moving Math Energy Gates when c.gateActive
      if (c.gateActive && c.gates) {
        c.gates.forEach((g) => {
          const gc = g.color || [0.36,0.92,1.0];
          const gx = g.x, gz = g.z;
          // Twin glowing arch pillars + crossbar + translucent energy curtain
          drawPart(null,GEO.box,[gx-1.15,2.25,gz],[0,0,0],[0.36,2.9,0.36],[0.98,0.84,0.32],[0.45,0.35,0.08]);
          drawPart(null,GEO.box,[gx+1.15,2.25,gz],[0,0,0],[0.36,2.9,0.36],[0.98,0.84,0.32],[0.45,0.35,0.08]);
          drawPart(null,GEO.box,[gx,3.72,gz],[0,0,0],[2.7,0.36,0.40],[0.98,0.84,0.32],[0.55,0.42,0.08]);
          drawPart(null,GEO.box,[gx,2.22,gz],[0,0,0],[1.98,2.65,0.18],gc,[gc[0]*0.6,gc[1]*0.6,gc[2]*0.6],0.48);
        });
      }

      // 3D Starbeam Attack when c.gateBeamTimer > 0
      if (c.gateBeamTimer > 0 && c.gateBeamTarget) {
        const sx = state.player.x, sy = state.player.y + 1.45, sz = state.player.z;
        const tx = c.gateBeamTarget.x, ty = c.gateBeamTarget.y, tz = c.gateBeamTarget.z;
        const dx = tx - sx, dy = ty - sy, dz = tz - sz;
        const len = Math.max(0.2, Math.hypot(dx, dy, dz));
        const yaw = Math.atan2(dx, dz), pitch = Math.atan2(Math.hypot(dx, dz), dy);
        const mx = (sx + tx) * 0.5, my = (sy + ty) * 0.5, mz = (sz + tz) * 0.5;
        drawPart(null,GEO.cyl,[mx,my,mz],[pitch,yaw,0],[0.52,len,0.52],[0.35,0.96,1.0],[0.32,0.88,1.0],0.68);
        drawPart(null,GEO.cyl,[mx,my,mz],[pitch,yaw,0],[0.24,len,0.24],[1.0,0.94,0.42],[1.0,0.90,0.35],0.95);
        drawPart(null,GEO.sphere,[tx,ty,tz],[0,0,0],[1.45,1.45,1.45],[1.0,0.92,0.36],[1.0,0.82,0.25],0.85);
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

    // --- ROAMING BONUS EVENTS ---
    if (state.bonusEvents && state.bonusEvents.length) {
      const bt = state.time;
      state.bonusEvents.forEach((ev, ei) => {
        if (!ev || ev.done || ev.collected) return;
        const ex = ev.x, ey = ev.y || 0, ez = ev.z;
        if (ev.type === 'bubble') {
          const by = ey + 1.15 + Math.sin(bt * 2.6 + ei * 1.3) * 0.24;
          const irid = 0.5 + 0.5 * Math.sin(bt * 3.1 + ei);
          drawShadow(ex, ey, ez, 0.52);
          drawPart(null, GEO.octa, [ex, by, ez], [bt * 0.6, bt * 3.4, 0], [0.46, 0.56, 0.46], [1.0, 0.86, 0.20], [0.85, 0.65, 0.08]);
          drawPart(null, GEO.sphere, [ex, by, ez], [0, bt * 0.8, 0], [1.42, 1.42, 1.42], [0.48 + irid * 0.42, 0.82 + irid * 0.14, 1.0], [0.22 + irid * 0.22, 0.45, 0.72], 0.58);
        } else if (ev.type === 'golden_chest') {
          drawShadow(ex, ey, ez, 0.92);
          Mat4.fromTRS(entityMat, [ex, ey, ez], [0, 0.35 + Math.sin(bt * 1.4 + ei) * 0.06, 0], [1, 1, 1]);
          drawPart(entityMat, GEO.box, [0, 0.36, 0], [0, 0, 0], [1.22, 0.72, 0.88], [0.98, 0.78, 0.18], [0.42, 0.30, 0.04]);
          drawPart(entityMat, GEO.box, [0, 0.36, 0], [0, 0, 0], [1.28, 0.20, 0.94], [1.0, 0.92, 0.42], [0.55, 0.42, 0.08]);
          drawPart(entityMat, GEO.box, [0, 0.78, -0.10], [-0.28 + Math.sin(bt * 3.0) * 0.06, 0, 0], [1.26, 0.32, 0.92], [1.0, 0.84, 0.24], [0.50, 0.38, 0.06]);
          drawPart(entityMat, GEO.octa, [0, 1.48 + Math.sin(bt * 4.0 + ei) * 0.22, 0], [0, bt * 2.8, 0], [0.42, 0.62, 0.42], [1.0, 0.94, 0.38], [0.90, 0.72, 0.14]);
        } else if (ev.type === 'fairy_quiz') {
          const pulse = 1 + Math.sin(bt * 4.0 + ei) * 0.14;
          drawPart(null, GEO.cyl, [ex, ey + 0.05, ez], [0, 0, 0], [2.4 * pulse, 0.05, 2.4 * pulse], [1.0, 0.86, 0.28], [0.65, 0.50, 0.08], 0.48);
          drawPart(null, GEO.octa, [ex, ey + 1.45 + Math.sin(bt * 3.4 + ei) * 0.22, ez], [bt * 0.8, bt * 2.6, 0], [0.68, 0.88, 0.68], [1.0, 0.92, 0.34], [0.85, 0.68, 0.14]);
          drawPart(null, GEO.octa, [ex + Math.cos(bt * 4) * 0.78, ey + 1.55 + Math.sin(bt * 5) * 0.16, ez + Math.sin(bt * 4) * 0.78], [0, bt * 5, 0], [0.22, 0.22, 0.22], [0.45, 0.98, 1.0], [0.35, 0.82, 1.0]);
        } else if (ev.type === 'dice_shrine') {
          drawShadow(ex, ey, ez, 0.98);
          drawPart(null, GEO.cyl, [ex, ey + 0.32, ez], [0, 0, 0], [1.95, 0.64, 1.95], [0.40, 0.44, 0.54]);
          drawPart(null, GEO.cyl, [ex, ey + 0.66, ez], [0, 0, 0], [1.55, 0.12, 1.55], [0.96, 0.80, 0.26], [0.42, 0.30, 0.05]);
          const dy = ey + 1.55 + Math.sin(bt * 2.8 + ei) * 0.18;
          Mat4.fromTRS(entityMat, [ex, dy, ez], [bt * 1.4, bt * 1.9, bt * 1.1], [1, 1, 1]);
          drawPart(entityMat, GEO.box, [0, 0, 0], [0, 0, 0], [0.92, 0.92, 0.92], [0.97, 0.95, 0.88], [0.22, 0.20, 0.12]);
          const pCol = [1.0, 0.82, 0.18], pEm = [0.95, 0.68, 0.10];
          drawPart(entityMat, GEO.sphere, [0, 0.47, 0], [0, 0, 0], [0.18, 0.10, 0.18], pCol, pEm);
          drawPart(entityMat, GEO.sphere, [0, -0.47, 0], [0, 0, 0], [0.18, 0.10, 0.18], pCol, pEm);
          drawPart(entityMat, GEO.sphere, [0.47, 0.16, 0.16], [0, 0, 0], [0.10, 0.18, 0.18], pCol, pEm);
          drawPart(entityMat, GEO.sphere, [0.47, -0.16, -0.16], [0, 0, 0], [0.10, 0.18, 0.18], pCol, pEm);
          drawPart(entityMat, GEO.sphere, [-0.47, 0, 0], [0, 0, 0], [0.10, 0.18, 0.18], pCol, pEm);
          drawPart(entityMat, GEO.sphere, [0, 0.18, 0.47], [0, 0, 0], [0.18, 0.18, 0.10], pCol, pEm);
          drawPart(entityMat, GEO.sphere, [0, -0.18, -0.47], [0, 0, 0], [0.18, 0.18, 0.10], pCol, pEm);
        } else if (ev.type === 'hop_ring' && ev.stones) {
          ev.stones.forEach((stone) => {
            const sy = stone.y !== undefined ? stone.y : ey;
            const stepped = !!(stone.stepped || stone.done);
            const isNext = !stepped && stone.idx === ev.nextIdx;
            const pulse = isNext ? 1 + Math.sin(bt * 5.2) * 0.12 : 1;
            const sCol = stepped ? [0.42, 0.96, 0.56] : (isNext ? [0.28, 0.96, 1.0] : [0.36, 0.32, 0.72]);
            const sEm = stepped ? [0.22, 0.62, 0.28] : (isNext ? [0.22, 0.74, 0.95] : [0.12, 0.10, 0.32]);
            drawPart(null, GEO.cyl, [stone.x, sy + 0.10, stone.z], [0, 0, 0], [2.1 * pulse, 0.20, 2.1 * pulse], sCol, sEm, 0.92);
          });
        }
      });
    }

    // --- COMBO FEVER VFX (#1) ---
    if (state.feverActive || (state.streak >= 5)) {
      const ft = state.time, px = state.player.x, py = state.player.y, pz = state.player.z;
      gl.depthMask(false);
      drawPart(null, GEO.ring, [px, py + 0.14, pz], [0, ft * 2.8, 0], [3.0 + Math.sin(ft * 6) * 0.2, 0.7, 3.0 + Math.sin(ft * 6) * 0.2], [1.0, 0.86, 0.22], [0.95, 0.72, 0.10], 0.72);
      drawPart(null, GEO.ring, [px, py + 1.05, pz], [0.22, -ft * 3.4, Math.sin(ft * 3) * 0.18], [2.2, 0.45, 2.2], [1.0, 0.94, 0.45], [1.0, 0.82, 0.18], 0.56);
      gl.depthMask(true);
      for (let i = 0; i < 6; i++) {
        const a = ft * 3.6 + (i / 6) * Math.PI * 2;
        const r = 1.35 + Math.sin(ft * 5 + i) * 0.2;
        drawPart(null, GEO.octa, [px + Math.cos(a) * r, py + 0.65 + ((ft * 1.6 + i * 0.3) % 1.6), pz + Math.sin(a) * r], [ft * 4, ft * 5, 0], [0.18, 0.22, 0.18], [1.0, 0.92, 0.32], [1.0, 0.78, 0.14], 0.9);
      }
    }

    // --- 3D MATH PET RENDERER (#6): 4 species × 3 evolution stages ---
    if (typeof saveData !== 'undefined' && saveData && saveData.equippedPet && saveData.equippedPet !== 'none') {
      const petId = saveData.equippedPet;
      const pt = state.time;
      const pPos = state.petPos || { x: state.player.x + 1.6, y: state.player.y + 0.1, z: state.player.z + 1.0 };
      const petStage = Math.max(0, Math.min(2,
        (state.petStage !== undefined ? state.petStage
          : (saveData.petStages && saveData.petStages[petId] !== undefined ? saveData.petStages[petId]
            : (saveData.pets && saveData.pets[petId] && saveData.pets[petId].stage !== undefined ? saveData.pets[petId].stage : 0))) | 0
      ));
      const joy = (state.petJoyTimer || 0) > 0 ? Math.abs(Math.sin(pt * 12)) * 0.55 : 0;
      const bob = Math.sin(pt * 3.2) * 0.12 + joy;
      const py = (pPos.y || 0) + bob;
      const speciesCols = {
        slime:          { body: [0.34, 0.92, 0.66], accent: [0.76, 1.0, 0.88], em: [0.16, 0.48, 0.32] },
        cloud_fox:      { body: [0.98, 0.96, 1.0],  accent: [0.56, 0.84, 1.0], em: [0.28, 0.42, 0.64] },
        turtle:         { body: [0.28, 0.76, 0.54], accent: [0.98, 0.80, 0.30], em: [0.14, 0.38, 0.28] },
        lantern_dragon: { body: [0.98, 0.44, 0.26], accent: [1.0, 0.88, 0.32], em: [0.62, 0.24, 0.08] }
      };
      const sc = speciesCols[petId] || speciesCols.slime;
      drawShadow(pPos.x, (getGroundHeight(pPos.x, pPos.z) > -100 ? getGroundHeight(pPos.x, pPos.z) : (pPos.y || 0)), pPos.z, 0.52);
      Mat4.fromTRS(entityMat, [pPos.x, py, pPos.z], [0, Math.sin(pt * 1.4) * 0.35 + (joy > 0 ? pt * 4 : 0), 0], [1, 1, 1]);
      if (petStage === 0) {
        // Stage 0: glowing speckled egg
        drawPart(entityMat, GEO.sphere, [0, 0.42, 0], [0, 0, Math.sin(pt * 4) * 0.08], [0.62, 0.78, 0.62], [0.98, 0.96, 0.88], sc.em);
        drawPart(entityMat, GEO.sphere, [0.18, 0.52, 0.22], [0, 0, 0], [0.18, 0.16, 0.10], sc.body, sc.em);
        drawPart(entityMat, GEO.sphere, [-0.16, 0.36, 0.24], [0, 0, 0], [0.14, 0.14, 0.10], sc.accent, sc.em);
      } else {
        // Stage 1 (baby) & Stage 2 (radiant)
        const sMul = petStage === 2 ? 1.18 : 1.0;
        if (petId === 'slime') {
          drawPart(entityMat, GEO.sphere, [0, 0.38 * sMul, 0], [0, 0, 0], [0.76 * sMul, 0.62 * sMul, 0.76 * sMul], sc.body, sc.em, 0.92);
          drawPart(entityMat, GEO.sphere, [0, 0.62 * sMul, 0], [0, 0, 0], [0.24 * sMul, 0.24 * sMul, 0.24 * sMul], sc.accent, sc.accent, 0.75);
        } else if (petId === 'cloud_fox') {
          drawPart(entityMat, GEO.sphere, [0, 0.46 * sMul, 0], [0, 0, 0], [0.68 * sMul, 0.54 * sMul, 0.82 * sMul], sc.body, sc.em);
          drawPart(entityMat, GEO.cone, [-0.18 * sMul, 0.82 * sMul, 0.12 * sMul], [0, 0, 0.25], [0.22 * sMul, 0.32 * sMul, 0.18 * sMul], sc.accent, sc.em);
          drawPart(entityMat, GEO.cone, [ 0.18 * sMul, 0.82 * sMul, 0.12 * sMul], [0, 0,-0.25], [0.22 * sMul, 0.32 * sMul, 0.18 * sMul], sc.accent, sc.em);
          drawPart(entityMat, GEO.sphere, [0, 0.48 * sMul, -0.52 * sMul], [0, 0, 0], [0.38 * sMul, 0.34 * sMul, 0.48 * sMul], sc.accent, sc.em);
        } else if (petId === 'turtle') {
          drawPart(entityMat, GEO.sphere, [0, 0.36 * sMul, 0], [0, 0, 0], [0.80 * sMul, 0.48 * sMul, 0.86 * sMul], sc.accent, [0.24, 0.18, 0.04]);
          drawPart(entityMat, GEO.sphere, [0, 0.34 * sMul, 0.46 * sMul], [0, 0, 0], [0.34 * sMul, 0.30 * sMul, 0.36 * sMul], sc.body, sc.em);
        } else {
          // lantern_dragon
          drawPart(entityMat, GEO.sphere, [0, 0.56 * sMul, 0], [0, 0, 0], [0.64 * sMul, 0.72 * sMul, 0.64 * sMul], sc.body, sc.em);
          drawPart(entityMat, GEO.cone, [-0.16 * sMul, 0.98 * sMul, 0], [0, 0, 0.28], [0.16 * sMul, 0.30 * sMul, 0.16 * sMul], sc.accent, sc.em);
          drawPart(entityMat, GEO.cone, [ 0.16 * sMul, 0.98 * sMul, 0], [0, 0,-0.28], [0.16 * sMul, 0.30 * sMul, 0.16 * sMul], sc.accent, sc.em);
        }
        // Cute eyes
        drawPart(entityMat, GEO.sphere, [-0.14 * sMul, 0.46 * sMul, 0.34 * sMul], [0, 0, 0], [0.09, 0.11, 0.05], [0.10, 0.12, 0.18]);
        drawPart(entityMat, GEO.sphere, [ 0.14 * sMul, 0.46 * sMul, 0.34 * sMul], [0, 0, 0], [0.09, 0.11, 0.05], [0.10, 0.12, 0.18]);
        // Stage 2: radiant golden halo ring + floating wings/crown
        if (petStage === 2) {
          gl.depthMask(false);
          drawPart(entityMat, GEO.ring, [0, 1.05 * sMul, 0], [0.15, pt * 2.5, 0], [1.15, 0.45, 1.15], [1.0, 0.88, 0.26], [0.95, 0.76, 0.14], 0.78);
          gl.depthMask(true);
          const flap = Math.sin(pt * 6.5) * 0.30;
          drawPart(entityMat, GEO.octa, [-0.54 * sMul, 0.62 * sMul, -0.10], [0.12, flap, 0.45], [0.46, 0.28, 0.08], [1.0, 0.92, 0.42], [0.85, 0.68, 0.14], 0.82);
          drawPart(entityMat, GEO.octa, [ 0.54 * sMul, 0.62 * sMul, -0.10], [0.12,-flap,-0.45], [0.46, 0.28, 0.08], [1.0, 0.92, 0.42], [0.85, 0.68, 0.14], 0.82);
        }
      }
    }

    // --- MULTI-PHASE BOSS ARENA VFX (#9) ---
    if (state.bossArena && state.bossArena.active) {
      const ba = state.bossArena;
      const bx = ba.x !== undefined ? ba.x : state.boss.x;
      const by = (ba.y !== undefined ? ba.y : state.boss.y) + 0.22;
      const bz = ba.z !== undefined ? ba.z : state.boss.z;
      const sr = ba.shockRadius !== undefined ? ba.shockRadius : (ba.ringRadius !== undefined ? ba.ringRadius : ((state.time * 4.5) % 10.5) + 1.5);
      if (sr > 0.4) {
        gl.depthMask(false);
        drawPart(null, GEO.ring, [bx, by, bz], [0, state.time * 1.4, 0], [sr * 2, 1.1, sr * 2], [1.0, 0.38, 0.32], [0.95, 0.28, 0.16], Math.max(0.22, 0.82 - sr * 0.05));
        gl.depthMask(true);
      }
      if (Array.isArray(ba.orbs)) {
        ba.orbs.forEach((orb, oi) => {
          if (orb.collected) return;
          const oy = (orb.y !== undefined ? orb.y : state.boss.y + 1.2) + Math.sin(state.time * 4.2 + oi * 1.8) * 0.22;
          const oc = orb.color || [0.36, 0.92, 1.0];
          drawPart(null, GEO.sphere, [orb.x, oy, orb.z], [0, state.time * 2.4, 0], [1.1, 1.1, 1.1], oc, [oc[0]*0.65, oc[1]*0.65, oc[2]*0.65], 0.92);
          gl.depthMask(false);
          drawPart(null, GEO.ring, [orb.x, oy, orb.z], [Math.PI * 0.35, state.time * 3.0 + oi, 0], [1.85, 0.45, 1.85], [1.0, 0.94, 0.42], [0.85, 0.70, 0.18], 0.65);
          gl.depthMask(true);
        });
      }
    }

    // --- HIDDEN STICKER PICKUP (#10) ---
    {
      const stDef = state.sticker || (typeof WORLDS !== 'undefined' && WORLDS[w] && WORLDS[w].sticker);
      if (stDef) {
        const stId = stDef.id || w;
        const owned = (typeof saveData !== 'undefined' && saveData && saveData.stickers)
          ? (Array.isArray(saveData.stickers) ? saveData.stickers.includes(stId) : !!saveData.stickers[stId])
          : false;
        if (!owned && !stDef.collected) {
          const sx = stDef.x, sy = stDef.y || 0, sz = stDef.z;
          drawPart(null, GEO.cyl, [sx, sy + 0.18, sz], [0, 0, 0], [1.3, 0.36, 1.3], [0.94, 0.80, 0.30], [0.35, 0.26, 0.05]);
          drawPart(null, GEO.octa, [sx, sy + 1.25 + Math.sin(state.time * 3.4) * 0.18, sz], [state.time * 0.8, state.time * 2.8, 0], [0.68, 0.90, 0.68], [1.0, 0.90, 0.28], [0.95, 0.76, 0.16]);
          gl.depthMask(false);
          drawPart(null, GEO.ring, [sx, sy + 0.42, sz], [0, state.time * 1.8, 0], [1.9, 0.42, 1.9], [1.0, 0.94, 0.48], [0.9, 0.72, 0.18], 0.62);
          gl.depthMask(true);
        }
      }
    }

    // --- STAGE 6–10 TOYBOX PROPS (#8) ---
    {
      const toyNodes = state.toyNodes || (typeof WORLDS !== 'undefined' && WORLDS[w] && WORLDS[w].toyNodes);
      if (Array.isArray(toyNodes) && toyNodes.length) {
        gl.depthMask(false);
        toyNodes.forEach((tn, ti) => {
          const tx = tn.x, ty = (tn.y || 0) + 0.09, tz = tn.z;
          const active = !!tn.active || !!tn.done;
          const col = tn.done ? [0.32, 0.98, 0.58] : (active ? [1.0, 0.86, 0.26] : [0.36, 0.88, 1.0]);
          const pulse = 1 + Math.sin(state.time * 3.6 + ti) * 0.08;
          drawPart(null, GEO.ring, [tx, ty, tz], [0, state.time * (ti % 2 ? -1.1 : 1.1), 0], [2.4 * pulse, 0.42, 2.4 * pulse], col, [col[0]*0.55, col[1]*0.55, col[2]*0.55], active ? 0.82 : 0.56);
        });
        gl.depthMask(true);
      }
    }

    updateWorldLabels();
  }

  const labelContainer=document.getElementById('world-labels'), labelPool=new Map();
  let _pendingLabels = [];
  function _getHudSafeRects() {
    const rects = [];
    const ht = document.getElementById('hud-top');
    const qb = document.getElementById('quest-box');
    if (ht && ht.offsetParent !== null) {
      const r = ht.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) rects.push({ l: r.left - 6, r: r.right + 6, t: r.top - 4, b: r.bottom + 6 });
    }
    if (qb && qb.offsetParent !== null) {
      const r = qb.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) rects.push({ l: r.left - 6, r: r.right + 6, t: r.top - 4, b: r.bottom + 6 });
    }
    return rects;
  }
  function syncLabel(id,cls,html,wx,wy,wz,visible,fadeDist=0){
    const el=labelPool.get(id);
    if(!visible){ if(el && el.style.display!=='none') el.style.display='none'; return; }
    const p=projectToScreen(wx,wy,wz);
    if(!p.visible){ if(el && el.style.display!=='none') el.style.display='none'; return; }
    const dist = fadeDist > 0 ? Math.hypot(state.player.x - wx, state.player.z - wz) : 0;
    const opacity = fadeDist > 0 ? Math.max(0.28, Math.min(1, 1 - Math.max(0, dist - fadeDist * 0.6) / (fadeDist * 0.55))) : 1;
    const prio = cls.indexOf('gate-eq') >= 0 ? 3 : (cls.indexOf('boss') >= 0 || cls.indexOf('monster-eq') >= 0 ? 2 : (cls.indexOf('npc-tag') >= 0 ? 1 : 0));
    _pendingLabels.push({ id, cls, html, x: p.x, y: p.y, opacity, prio, faded: opacity < 0.72 });
  }
  function flushLabels() {
    if (!_pendingLabels.length) return;
    const vw = canvas.clientWidth || window.innerWidth || 1280;
    const vh = canvas.clientHeight || window.innerHeight || 720;
    const safe = _getHudSafeRects();
    // Sort higher priority first so important equations anchor their spot and lesser tags nudge away
    _pendingLabels.sort((a, b) => b.prio - a.prio || a.y - b.y);
    const placed = [];
    for (let i = 0; i < _pendingLabels.length; i++) {
      const it = _pendingLabels[i];
      const hw = Math.min(120, Math.max(38, it.html.replace(/<[^>]*>/g, '').length * 5.2 + 16));
      const hh = 15;
      let x = Math.max(hw + 6, Math.min(vw - hw - 6, it.x));
      let y = Math.max(hh + 6, Math.min(vh - hh - 6, it.y));
      // Push down below HUD safe zones (#hud-top / #quest-box)
      for (let s = 0; s < safe.length; s++) {
        const sr = safe[s];
        if (x + hw > sr.l && x - hw < sr.r && y + hh > sr.t && y - hh < sr.b) {
          y = Math.min(vh - hh - 6, sr.b + hh + 4);
        }
      }
      // Simple 2D push-apart against already placed labels
      for (let p = 0; p < placed.length; p++) {
        const o = placed[p];
        const dx = x - o.x, dy = y - o.y;
        const ox = (hw + o.hw) * 0.88 - Math.abs(dx);
        const oy = (hh + o.hh + 4) - Math.abs(dy);
        if (ox > 0 && oy > 0) {
          y = (dy >= 0) ? Math.min(vh - hh - 6, o.y + o.hh + hh + 5) : Math.max(hh + 6, o.y - o.hh - hh - 5);
        }
      }
      placed.push({ x, y, hw, hh });
      let el = labelPool.get(it.id);
      if (!el) {
        el = document.createElement('div');
        el._lastHtml = ''; el._lastCls = ''; el._lastX = -9999; el._lastY = -9999; el._lastOp = '';
        labelContainer.appendChild(el);
        labelPool.set(it.id, el);
      }
      const nextCls = 'world-tag ' + it.cls + (it.faded ? ' faded' : '');
      if (el._lastCls !== nextCls) { el.className = nextCls; el._lastCls = nextCls; }
      if (el._lastHtml !== it.html) { el.innerHTML = it.html; el._lastHtml = it.html; }
      if (el.style.display !== 'block') el.style.display = 'block';
      const rx = Math.round(x), ry = Math.round(y);
      if (el._lastX !== rx) { el.style.left = rx + 'px'; el._lastX = rx; }
      if (el._lastY !== ry) { el.style.top = ry + 'px'; el._lastY = ry; }
      const opStr = it.opacity.toFixed(2);
      if (el._lastOp !== opStr) { el.style.opacity = opStr; el._lastOp = opStr; }
    }
    _pendingLabels.length = 0;
  }

  function updateWorldLabels() {
    _pendingLabels.length = 0;
    labelPool.forEach(el => { if (el.style.display !== 'none') el.style.display = 'none'; });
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
    if (state.worldId === 'carnival' && state.carnival) {
      const c = state.carnival;
      const tileRuleTxt = c.tileRule ? (isEN() ? (c.tileRule.en || c.tileRule) : (c.tileRule.zh || c.tileRule)) : '';
      const blockSum = (c.blockSlots || []).reduce((s, sl) => s + (sl.count || 0), 0);
      const blockDescTxt = c.blockDesc ? (isEN() ? (c.blockDesc.en || c.blockDesc) : (c.blockDesc.zh || c.blockDesc)) : '';
      const finalSum = Math.max(0, (c.cartSum || 0) - (c.cartDiscount || 0));
      // West Tile Hop rule banner & unstepped tile numbers
      syncLabel('carn_tile_hdr','gate-eq',c.stamps.tile?L('✅ 磚塊挑戰完成','✅ Tiles Done'):`🎯 ${tileRuleTxt} (${c.tileFound||0}/${c.tileNeeded||0})`,-11.5,3.2,2.0,Math.hypot(state.player.x+11.5,state.player.z-2.0)<20);
      (c.tileGrid || []).forEach((tile, ti) => {
        const showTile = !tile.stepped && !c.stamps.tile && Math.hypot(state.player.x - tile.x, state.player.z - tile.z) < 16;
        syncLabel('carn_t_'+ti,'pad-tag',`${tile.label !== undefined ? tile.label : tile.val}`,tile.x,1.05+(tile.dropY||0),tile.z,showTile);
      });
      // East Block Builder progress pill
      syncLabel('carn_blk_hdr','gate-eq',c.stamps.blocks?L('✅ 積木塔完成','✅ Blocks Done'):`🧱 ${blockSum}/${c.blockTarget}${blockDescTxt?' · '+blockDescTxt:''}`,11.5,4.2,2.0,Math.hypot(state.player.x-11.5,state.player.z-2.0)<20);
      // Market stall price pills + Checkout + Clear pad
      (c.marketItems || []).forEach((it, ii) => {
        const showStall = !c.stamps.market && Math.hypot(state.player.x - it.x, state.player.z - it.z) < 16;
        syncLabel('carn_m_'+ii,'pad-tag',`${it.icon||'🎁'} $${it.price}`,it.x,3.35,it.z,showStall);
      });
      if (c.checkoutPos) {
        const cp = c.checkoutPos;
        syncLabel('carn_chk','gate-eq',c.stamps.market?L('✅ 結帳完成','✅ Checked Out'):`🎯 $${finalSum}/$${c.cartTarget}`,cp.x,2.65,cp.z,Math.hypot(state.player.x-cp.x,state.player.z-cp.z)<18);
      }
      if (c.clearPos) {
        const clp = c.clearPos;
        syncLabel('carn_clr','boost-tag',L('↩ 清空','↩ Clear'),clp.x,1.15,clp.z,!c.stamps.market && c.cart && c.cart.length>0);
      }
      // Sequence Rings & rule banner
      const rd = c.ringDesc ? (isEN() ? (c.ringDesc.en || c.ringDesc) : (c.ringDesc.zh || c.ringDesc)) : '';
      syncLabel('carn_ring_hdr','gate-eq',`🎵 ${c.ringNextIdx||0}/3 ｜ ${rd}`,0,6.2,-9.5,c.finaleUnlocked && !c.ringsDone);
      (c.rings || []).forEach((ring, ri) => {
        const showRing = c.finaleUnlocked && !c.ringsDone && !ring.passed;
        const isNext = ri === c.ringNextIdx;
        syncLabel('carn_r_'+ri,'pad-tag'+(isNext?' active':''),`${ring.label !== undefined ? ring.label : ring.val}`,ring.x,4.85,ring.z,showRing);
      });
      // Math Gate formula pills + Boss target banner
      if (c.gateActive && c.gates) {
        c.gates.forEach((g, gi) => {
          syncLabel('carn_g_'+gi,'pad-tag active',`${g.label || (g.op + g.val)}`,g.x,4.45,g.z,true);
        });
        syncLabel('carn_g_hdr','gate-eq',`⚡ ${c.gateStartVal} → ${c.gateTargetVal}`,0,6.4,-17.5,true);
      }
    }
    if (state.npcs && state.npcs.length) {
      state.npcs.forEach((npc, i) => {
        const d = Math.hypot(state.player.x - npc.x, state.player.z - npc.z);
        syncLabel('npc_' + (npc.id || i), 'npc-tag', `${npc.avatar||'💬'} ${isEN() ? (npc.nameEn||'Guide') : (npc.nameZh||'旅人')}`, npc.x, (npc.y||0) + 2.35, npc.z, d < 14);
      });
    }
    state.locks.forEach(lk => syncLabel(lk.id,'lock-tag',(lk.unlocked?'✅ ':'🔮 ')+(isEN()?lk.en:lk.zh),lk.x,lk.y+4.1,lk.z,Math.hypot(state.player.x-lk.x,state.player.z-lk.z)<22,22));
    state.jumpPads.forEach((jp,i) => syncLabel('jp_'+i,'boost-tag',jp.active?(isEN()?jp.labelEn:jp.labelZh):L('🔒 先解開方尖碑','🔒 Unlock Obelisk'),jp.x,jp.y+1.2,jp.z,Math.hypot(state.player.x-jp.x,state.player.z-jp.z)<18,18));
    syncLabel('sprint','sprint-tag',L('⭐ 3D 追逐星光賽跑','⭐ 3D Starlight Sprint'),state.sprint.ringX,1.3,state.sprint.ringZ,!state.sprint.active&&Math.hypot(state.player.x-state.sprint.ringX,state.player.z-state.sprint.ringZ)<16,16);
    state.monsters.forEach(m=>{if(m.alive&&Math.hypot(state.player.x-m.x,state.player.z-m.z)<16)syncLabel('mon_'+m.id,'monster-eq',m.eq.text,m.x,m.y+2.35,m.z,true,16);});
    state.altars.forEach(a=>{if(!a.done&&Math.hypot(state.player.x-a.x,state.player.z-a.z)<16)syncLabel('alt_'+a.id,'altar-tag',isEN()?a.en:a.zh,a.x,2.5,a.z,true,16);});
    syncLabel('boss','gate-eq',`👑 ${isEN()?state.boss.en:state.boss.zh} (${state.boss.hp}/${state.boss.maxHp||3})`,state.boss.x,state.boss.y+7.6,state.boss.z,state.boss.active&&Math.hypot(state.player.x-state.boss.x,state.player.z-state.boss.z)<28);
    if (state.bossArena && state.bossArena.active && Array.isArray(state.bossArena.orbs)) {
      state.bossArena.orbs.forEach((orb, oi) => {
        if (orb.collected) return;
        const lbl = orb.label !== undefined ? orb.label : (orb.val !== undefined ? orb.val : '?');
        syncLabel('ba_orb_' + oi, 'pad-tag active', `${lbl}`, orb.x, (orb.y !== undefined ? orb.y : state.boss.y + 1.2) + 1.05, orb.z, true);
      });
    }
    {
      const stDef = state.sticker || (typeof WORLDS !== 'undefined' && WORLDS[state.worldId] && WORLDS[state.worldId].sticker);
      if (stDef && !stDef.collected) {
        const stId = stDef.id || state.worldId;
        const owned = (typeof saveData !== 'undefined' && saveData && saveData.stickers)
          ? (Array.isArray(saveData.stickers) ? saveData.stickers.includes(stId) : !!saveData.stickers[stId])
          : false;
        if (!owned) {
          const sd = Math.hypot(state.player.x - stDef.x, state.player.z - stDef.z);
          syncLabel('sticker_' + stId, 'chest-tag', isEN() ? (stDef.nameEn || '✨ Sticker') : (stDef.nameZh || '✨ 隱藏貼紙'), stDef.x, (stDef.y || 0) + 2.15, stDef.z, sd < 18, 18);
        }
      }
    }
    state.chests.forEach(c=>{if(!c.opened&&Math.hypot(state.player.x-c.x,state.player.z-c.z)<12)syncLabel('chest_'+c.id,'chest-tag',L('💎 寶箱','💎 Chest'),c.x,c.y+1.65,c.z,true,12);});
    if (state.bonusEvents && state.bonusEvents.length) {
      state.bonusEvents.forEach((ev, ei) => {
        if (!ev || ev.done || ev.collected) return;
        const bid = 'bev_' + (ev.id || ei);
        const ex = ev.x, ey = ev.y || 0, ez = ev.z;
        const dist = Math.hypot(state.player.x - ex, state.player.z - ez);
        if (ev.type === 'bubble') {
          syncLabel(bid, 'chest-tag', '🫧 +15 🪙', ex, ey + 2.15, ez, dist < 24, 24);
        } else if (ev.type === 'golden_chest') {
          syncLabel(bid, 'chest-tag', '🌟 閃光寶箱', ex, ey + 2.35, ez, dist < 24, 24);
        } else if (ev.type === 'fairy_quiz') {
          syncLabel(bid, 'altar-tag', '✨ 快問 +20 🪙', ex, ey + 2.55, ez, dist < 24, 24);
        } else if (ev.type === 'dice_shrine') {
          syncLabel(bid, 'sprint-tag', '🎲 幸運骰子', ex, ey + 2.45, ez, dist < 24, 24);
        } else if (ev.type === 'hop_ring' && ev.stones) {
          ev.stones.forEach((stone, si) => {
            const stepped = !!(stone.stepped || stone.done);
            if (stepped) return;
            const sd = Math.hypot(state.player.x - stone.x, state.player.z - stone.z);
            const isNext = stone.idx === ev.nextIdx;
            syncLabel(bid + '_s_' + si, 'pad-tag' + (isNext ? ' active' : ''), `${stone.label !== undefined ? stone.label : stone.val}`, stone.x, (stone.y !== undefined ? stone.y : ey) + 1.05, stone.z, sd < 24, 24);
          });
        }
      });
    }
    flushLabels();
    if (window.__THREE_ACTIVE && window.__THREE_ENGINE) window.__THREE_ENGINE.endFrame();
  }

  let lastT = performance.now();
  initWorld(state.worldId, false);
  showStartModal();
  function loop(now){const dt=(now-lastT)/1000;lastT=now;update(dt);render();requestAnimationFrame(loop);}
  requestAnimationFrame(loop);
