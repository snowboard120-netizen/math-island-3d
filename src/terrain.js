  // =========================================================================
  // 8. STAGE-SPECIFIC 3D TERRAIN COLLISION (10 Unique Geometries!)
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
    if (w === 'balance') {
      // Stage 5: Starlight Balance Citadel!
      if (Math.hypot(x, z - 1.5) < 10.6) return 0.0; // South Observatory Plaza
      if (state.stageUnlocked && state.bridgeAnim > 0.75 && Math.abs(x) < 2.6 && z <= -8.6 && z >= -22.0) return 0.0; // Rainbow Star Bridge
      if (Math.hypot(x, z + 30.5) < 9.6) return Math.hypot(x, z + 34.0) < 3.6 ? 0.65 : 0.0; // North Balance Citadel
      return -999;
    }
    if (w === 'clockwork') {
      // Stage 6: Clockwork Spire
      if (Math.hypot(x, z - 12.0) < 10.5) return 0.0; // South bronze plaza
      if (Math.hypot(x + 14.0, z - 2.0) < 4.6) return 1.0; // West dial wing
      if (Math.hypot(x - 14.0, z - 2.0) < 4.6) return 1.0; // East dial wing
      // Connecting ramps from south plaza to west/east dial wings
      const rampDist = (ax, az, bx, bz) => {
        const vx = bx - ax, vz = bz - az, l2 = vx*vx + vz*vz;
        const t = Math.max(0, Math.min(1, ((x - ax)*vx + (z - az)*vz) / l2));
        return { d: Math.hypot(x - (ax + vx*t), z - (az + vz*t)), t };
      };
      const rl = rampDist(-7.2, 7.6, -12.2, 3.8);
      if (rl.d < 2.4) return rl.t * 1.0;
      const rr = rampDist(7.2, 7.6, 12.2, 3.8);
      if (rr.d < 2.4) return rr.t * 1.0;
      // North belfry + unlocked bridge
      if (Math.hypot(x, z + 14.0) < 9.6) return 1.4;
      if (state.stageUnlocked && state.bridgeAnim > 0.75 && Math.abs(x) < 2.5 && z <= 2.2 && z >= -5.4) {
        const t = Math.max(0, Math.min(1, (1.5 - z) / 6.5));
        return t * 1.4;
      }
      return -999;
    }
    if (w === 'frost') {
      // Stage 7: Aurora Frost Vale
      if (Math.hypot(x, z - 13.0) < 10.0) return 0.0; // South landing
      if (Math.hypot(x + 13.5, z) < 5.2) return 0.8; // West prism wing
      if (Math.hypot(x - 13.5, z) < 5.2) return 0.8; // East prism wing
      // Side ice causeways (south <-> wings)
      const rampDist = (ax, az, bx, bz) => {
        const vx = bx - ax, vz = bz - az, l2 = vx*vx + vz*vz;
        const t = Math.max(0, Math.min(1, ((x - ax)*vx + (z - az)*vz) / l2));
        return { d: Math.hypot(x - (ax + vx*t), z - (az + vz*t)), t };
      };
      const cl = rampDist(-7.0, 7.8, -11.8, 2.2);
      if (cl.d < 2.3) return cl.t * 0.8;
      const cr = rampDist(7.0, 7.8, 11.8, 2.2);
      if (cr.d < 2.3) return cr.t * 0.8;
      // Center frozen pond bridge unlocked
      if (state.stageUnlocked && state.bridgeAnim > 0.75 && Math.abs(x) < 2.6 && z <= 4.2 && z >= -6.2) {
        const t = Math.max(0, Math.min(1, (4.0 - z) / 10.0));
        return t * 0.6;
      }
      // North sanctuary
      if (Math.hypot(x, z + 14.5) < 9.5) return 0.6;
      return -999;
    }
    if (w === 'harbor') {
      // Stage 8: Starlight Harbor
      if (Math.hypot(x, z - 13.5) < 10.5) return 0.0; // South dock
      // U-shaped piers at x=±12.5, z ∈ [-10, 10], half-width 2.8, y=0.5
      if (Math.abs(Math.abs(x) - 12.5) < 2.8 && z >= -10.5 && z <= 10.5) return 0.5;
      // Connectors between south dock and piers (z in [8, 12])
      if (Math.abs(Math.abs(x) - 9.8) < 2.9 && z >= 6.8 && z <= 11.2) return 0.35;
      // Connectors between piers and north lighthouse (z in [-13.5, -8.5])
      if (Math.abs(Math.abs(x) - 9.8) < 2.9 && z >= -13.2 && z <= -8.6) return 0.65;
      // Center dock bridge unlocked
      if (state.stageUnlocked && state.bridgeAnim > 0.75 && Math.abs(x) < 2.6 && z <= 3.8 && z >= -5.2) {
        const t = Math.max(0, Math.min(1, (3.5 - z) / 8.5));
        return t * 0.8;
      }
      // North lighthouse
      if (Math.hypot(x, z + 14.0) < 9.8) return 0.8;
      return -999;
    }
    if (w === 'skyline') {
      // Stage 9: Skyline Windmills
      if (Math.hypot(x, z - 13.5) < 10.5) return 0.0; // South meadow
      if (Math.hypot(x, z - 1.5) < 7.8) return 1.0; // Mid terrace
      if (Math.hypot(x + 13.5, z - 1.5) < 4.8) return 1.0; // West windmill terrace
      if (Math.hypot(x - 13.5, z - 1.5) < 4.8) return 1.0; // East windmill terrace
      // Bridge south <-> mid
      if (Math.abs(x) < 2.6 && z >= 6.5 && z <= 10.5) {
        const t = Math.max(0, Math.min(1, (10.5 - z) / 4.0));
        return t * 1.0;
      }
      // Bridges mid <-> windmill wings
      if (Math.abs(z - 1.5) < 2.2 && Math.abs(x) >= 6.8 && Math.abs(x) <= 10.0) return 1.0;
      // Unlocked bridge mid <-> north summit
      if (state.stageUnlocked && state.bridgeAnim > 0.75 && Math.abs(x) < 2.5 && z <= -4.8 && z >= -10.8) {
        const t = Math.max(0, Math.min(1, (-4.8 - z) / 6.0));
        return 1.0 + t * 1.0;
      }
      // North summit
      if (Math.hypot(x, z + 14.0) < 9.5) return 2.0;
      return -999;
    }
    if (w === 'citadel') {
      // Stage 10: Prime Citadel
      if (Math.hypot(x, z - 14.0) < 10.0) return 0.0; // Outer south astrolabe
      if (Math.hypot(x, z - 2.0) < 5.5) return 0.6; // Mid ring
      if (Math.hypot(x + 14.5, z - 1.0) < 5.2) return 0.6; // West orbital island
      if (Math.hypot(x - 14.5, z - 1.0) < 5.2) return 0.6; // East orbital island
      // Bridge south <-> mid
      if (Math.abs(x) < 2.5 && z >= 6.2 && z <= 10.5) {
        const t = Math.max(0, Math.min(1, (10.5 - z) / 4.3));
        return t * 0.6;
      }
      // Bridges mid <-> orbital islands
      if (Math.abs(z - 1.5) < 2.2 && Math.abs(x) >= 4.8 && Math.abs(x) <= 10.8) return 0.6;
      // Unlocked star-bridge mid <-> north grand dome
      if (state.stageUnlocked && state.bridgeAnim > 0.75 && Math.abs(x) < 2.6 && z <= -2.8 && z >= -9.8) {
        const t = Math.max(0, Math.min(1, (-2.8 - z) / 7.0));
        return 0.6 + t * 0.6;
      }
      // North grand dome
      if (Math.hypot(x, z + 14.5) < 10.5) return 1.2;
      return -999;
    }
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

