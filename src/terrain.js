  // =========================================================================
  // 8. STAGE-SPECIFIC 3D TERRAIN COLLISION (4 Unique Geometries!)
  // =========================================================================
  function getGroundHeight(x, z) {
    const w = state.worldId;
    if (w === 'sky') {
      if (Math.hypot(x + 6.5, z - 3.5) < 3.1) return 1.4;
      if (Math.hypot(x, z) < 11.4) return 0.0;
      if (state.stageUnlocked && state.bridgeAnim > 0.75 && Math.abs(x) < 2.6 && z <= -10.0 && z >= -22.2) return 0.0;
      if (Math.hypot(x, z + 31.0) < 10.6) return Math.hypot(x, z + 36.8) < 3.6 ? 0.65 : 0.0;
      return -999;
    }
    if (w === 'pyramid') {
      // Summit Tier 3 (y = 3.6): x in [-4.5, 4.5], z in [-14.5, -6.5]
      if (Math.abs(x) <= 4.6 && z >= -14.6 && z <= -6.4) return 3.6;
      // Middle Tier 2 (y = 1.8): x in [-8.2, 8.2], z in [-16.5, -2.5]
      if (Math.abs(x) <= 8.2 && z >= -16.5 && z <= -2.5) return 1.8;
      // Wide Square Desert Oasis Courtyard (y = 0.0): x in [-13.5, 13.5], z in [-19, 15.5]
      if (Math.abs(x) <= 13.5 && z >= -19.0 && z <= 15.5) return 0.0;
      return -999;
    }
    if (w === 'lava') {
      // South Spawn Rock (circle at 0, 5.5, r=6.8)
      if (Math.hypot(x, z - 5.5) < 6.8) return 0.0;
      // 2 Rotating Giant Stone Gears!
      for (const g of state.gears) {
        if (Math.hypot(x - g.cx, z - g.cz) < g.r + 0.35) return 0.1;
      }
      // Stepping bridge rocks connecting South -> Gears -> West/East
      if (Math.abs(x + 5.5) < 2.2 && z <= -1.0 && z >= -8.5) return 0.0;
      if (Math.abs(x - 5.5) < 2.2 && z <= -1.0 && z >= -8.5) return 0.0;
      // West & East Valve Islands
      if (Math.hypot(x + 11.5, z + 21.5) < 6.5) return 0.0;
      if (Math.hypot(x - 11.5, z + 21.5) < 6.5) return 0.0;
      // Unlocked Obsidian Lava Bridges from West/East to North Boss Core
      if (state.stageUnlocked && Math.abs(x) < 9.5 && z <= -24.5 && z >= -31.5) return 0.0;
      // Central-North Volcano Boss Core Island
      if (Math.hypot(x, z + 28.5) < 6.2) return 0.6;
      return -999;
    }
    if (w === 'ocean') {
      // Stage 4: Cross-Shaped Atlantis Sunken Temple!
      if (Math.hypot(x, z - 1.0) < 7.6) return 0.0; // Central Plaza
      if (Math.abs(x) < 3.4 && z >= 6.0 && z <= 11.5) return 0.0; // South Entrance
      // West & East Raised Coral Wings (y = 1.2)
      if (x >= -15.5 && x <= -6.2 && Math.abs(z + 1.0) < 3.2) return 1.2;
      if (x >=  6.2 && x <=  15.5 && Math.abs(z + 1.0) < 3.2) return 1.2;
      // Moving Jellyfish Ferry + Crystal Causeway
      if (state.stageUnlocked) {
        if (Math.hypot(x - state.jellyPlat.x, z - state.jellyPlat.z) < 2.8) return 0.25;
        if (Math.abs(x) < 2.4 && z <= -6.2 && z >= -22.2 && state.bridgeAnim > 0.75) return 0.0;
      }
      // North Abyss Sanctuary
      if (Math.hypot(x, z + 30.5) < 9.0) return Math.hypot(x, z + 34.5) < 3.6 ? 0.65 : 0.0;
      return -999;
    }
    // Stage 5: Starlight Balance Citadel!
    if (Math.hypot(x, z - 1.5) < 10.6) return 0.0; // South Observatory Plaza
    if (state.stageUnlocked && state.bridgeAnim > 0.75 && Math.abs(x) < 2.6 && z <= -8.6 && z >= -22.0) return 0.0; // Rainbow Star Bridge
    if (Math.hypot(x, z + 30.5) < 9.6) return Math.hypot(x, z + 34.0) < 3.6 ? 0.65 : 0.0; // North Balance Citadel
    return -999;
  }

  // Spark burst & camera kick adapted from HKUDS/Game-Anything (hub-spark-burst, hub-camera-kick, MIT License)
  function addCameraKick(amount = 0.45) { state.shake = Math.min(1.0, Math.max(state.shake, amount)); }
  function spawnParticles(x,y,z,color,count=14,speed=4.5){
    for(let i=0;i<count && state.particles.length<400;i++){
      const a=Math.random()*Math.PI*2, e=Math.random()*0.9+0.3, cosE=Math.cos(e);
      state.particles.push({x,y,z,vx:Math.cos(a)*speed*cosE,vy:speed*Math.sin(e)+2,vz:Math.sin(a)*speed*cosE,life:1.0,maxLife:1.0,size:0.13+Math.random()*0.15,color});
    }
  }
  function spawnWorldPop(wx,wy,wz,text,color='#fde047'){const p=projectToScreen(wx,wy,wz);if(!p.visible)return;const el=document.createElement('div');el.className='float-pop';el.textContent=text;el.style.color=color;el.style.left=p.x+'px';el.style.top=p.y+'px';document.getElementById('world-labels').appendChild(el);setTimeout(()=>el.remove(),1150);}
  function showFairyHint(msg, dur = 4.5) { const el=document.getElementById('fairy-hint'); el.textContent=L('✨ 星光小精靈：','✨ Starlight Fairy: ')+msg; el.classList.add('show'); state.hintTimer=dur; }

