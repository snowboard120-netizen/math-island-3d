  // =========================================================================
  // 8. STAGE-SPECIFIC 3D TERRAIN COLLISION (10 Unique Geometries!)
  // =========================================================================
  function getGroundHeight(x, z) {
    const w = state.worldId;
    if (w === 'sky') {
      if (Math.hypot(x + 6.5, z - 3.5) < 3.1) return 1.4;
      if (Math.hypot(x, z) < 11.5) return 0.0;
      if (state.stageUnlocked && state.bridgeAnim > 0.2 && Math.abs(x) < 2.8 && z <= -9.5 && z >= -22.6) return 0.0;
      if (Math.hypot(x, z + 31.0) < 10.7) return Math.hypot(x, z + 36.8) < 3.6 ? 0.65 : 0.0;
      return -999;
    }
    if (w === 'pyramid') {
      // Summit Tier 3 (y = 3.6): x in [-4.6, 4.6], z in [-14.6, -6.4]
      if (Math.abs(x) <= 4.7 && z >= -14.7 && z <= -6.3) return 3.6;
      // Middle Tier 2 (y = 1.8): x in [-8.2, 8.2], z in [-16.5, -2.5]
      if (Math.abs(x) <= 8.3 && z >= -16.6 && z <= -2.4) return 1.8;
      // Wide Square Desert Oasis Courtyard (y = 0.0): x in [-13.5, 13.5], z in [-19, 15.5]
      if (Math.abs(x) <= 13.6 && z >= -19.1 && z <= 15.6) return 0.0;
      return -999;
    }
    if (w === 'lava') {
      // South Spawn Rock (circle at 0, 5.5, r=6.8)
      if (Math.hypot(x, z - 5.5) < 6.9) return 0.0;
      // 2 Rotating Giant Stone Gears!
      for (const g of state.gears) {
        if (Math.hypot(x - g.cx, z - g.cz) < g.r + 0.55) return 0.1;
      }
      // Stepping bridge rocks connecting South Rock -> Gears (solidly overlapping South Rock!)
      if (Math.abs(x + 5.5) < 2.4 && z <= 2.6 && z >= -9.2) return 0.0;
      if (Math.abs(x - 5.5) < 2.4 && z <= 2.6 && z >= -9.2) return 0.0;
      // West & East Valve Islands
      if (Math.hypot(x + 11.5, z + 21.5) < 6.7) return 0.0;
      if (Math.hypot(x - 11.5, z + 21.5) < 6.7) return 0.0;
      // Unlocked Obsidian Lava Bridges from West/East to North Boss Core
      if (state.stageUnlocked && Math.abs(x) < 10.5 && z <= -23.5 && z >= -31.8) return 0.0;
      // Central-North Volcano Boss Core Island
      if (Math.hypot(x, z + 28.5) < 6.3) return 0.6;
      return -999;
    }
    if (w === 'ocean') {
      // Stage 4: Cross-Shaped Atlantis Sunken Temple!
      if (Math.hypot(x, z - 1.0) < 7.7) return 0.0; // Central Plaza
      if (Math.abs(x) < 3.6 && z >= 5.5 && z <= 11.6) return 0.0; // South Entrance
      // West & East Raised Coral Wings (y = 1.2)
      if (x >= -15.6 && x <= -6.0 && Math.abs(z + 1.0) < 3.3) return 1.2;
      if (x >=  6.0 && x <=  15.6 && Math.abs(z + 1.0) < 3.3) return 1.2;
      // Moving Jellyfish Ferry + Crystal Causeway
      if (state.stageUnlocked) {
        if (Math.hypot(x - state.jellyPlat.x, z - state.jellyPlat.z) < 2.95) return 0.25;
        if (Math.abs(x) < 2.8 && z <= -5.8 && z >= -22.6 && state.bridgeAnim > 0.2) return 0.0;
      }
      // North Abyss Sanctuary
      if (Math.hypot(x, z + 30.5) < 9.1) return Math.hypot(x, z + 34.5) < 3.6 ? 0.65 : 0.0;
      return -999;
    }
    if (w === 'balance') {
      // Stage 5: Starlight Balance Citadel!
      if (Math.hypot(x, z - 1.5) < 10.7) return 0.0; // South Observatory Plaza
      if (state.stageUnlocked && state.bridgeAnim > 0.2 && Math.abs(x) < 2.8 && z <= -8.2 && z >= -22.4) return 0.0; // Rainbow Star Bridge
      if (Math.hypot(x, z + 30.5) < 9.7) return Math.hypot(x, z + 34.0) < 3.6 ? 0.65 : 0.0; // North Balance Citadel
      return -999;
    }
    if (w === 'clockwork') {
      // Stage 6: Clockwork Spire
      if (Math.hypot(x, z - 12.0) < 10.6) return 0.0; // South bronze plaza
      if (Math.hypot(x + 14.0, z - 2.0) < 4.8) return 1.0; // West dial wing
      if (Math.hypot(x - 14.0, z - 2.0) < 4.8) return 1.0; // East dial wing
      // Connecting ramps from south plaza to west/east dial wings
      const rampDist = (ax, az, bx, bz) => {
        const vx = bx - ax, vz = bz - az, l2 = vx*vx + vz*vz;
        const t = Math.max(0, Math.min(1, ((x - ax)*vx + (z - az)*vz) / l2));
        return { d: Math.hypot(x - (ax + vx*t), z - (az + vz*t)), t };
      };
      const rl = rampDist(-6.8, 8.0, -12.4, 3.6);
      if (rl.d < 2.9) return rl.t * 1.0;
      const rr = rampDist(6.8, 8.0, 12.4, 3.6);
      if (rr.d < 2.9) return rr.t * 1.0;
      // North belfry + unlocked bridge
      if (Math.hypot(x, z + 14.0) < 9.7) return 1.4;
      if (state.stageUnlocked && state.bridgeAnim > 0.2 && Math.abs(x) < 2.8 && z <= 2.6 && z >= -5.8) {
        const t = Math.max(0, Math.min(1, (1.5 - z) / 6.5));
        return t * 1.4;
      }
      return -999;
    }
    if (w === 'frost') {
      // Stage 7: Aurora Frost Vale
      if (Math.hypot(x, z - 13.0) < 10.1) return 0.0; // South landing
      if (Math.hypot(x + 13.5, z) < 5.4) return 0.8; // West prism wing
      if (Math.hypot(x - 13.5, z) < 5.4) return 0.8; // East prism wing
      // Side ice causeways (south <-> wings)
      const rampDist = (ax, az, bx, bz) => {
        const vx = bx - ax, vz = bz - az, l2 = vx*vx + vz*vz;
        const t = Math.max(0, Math.min(1, ((x - ax)*vx + (z - az)*vz) / l2));
        return { d: Math.hypot(x - (ax + vx*t), z - (az + vz*t)), t };
      };
      const cl = rampDist(-6.6, 8.2, -12.0, 1.8);
      if (cl.d < 2.9) return cl.t * 0.8;
      const cr = rampDist(6.6, 8.2, 12.0, 1.8);
      if (cr.d < 2.9) return cr.t * 0.8;
      // Center frozen pond bridge unlocked
      if (state.stageUnlocked && state.bridgeAnim > 0.2 && Math.abs(x) < 2.8 && z <= 4.6 && z >= -6.6) {
        const t = Math.max(0, Math.min(1, (4.0 - z) / 10.0));
        return t * 0.6;
      }
      // North sanctuary
      if (Math.hypot(x, z + 14.5) < 9.6) return 0.6;
      return -999;
    }
    if (w === 'harbor') {
      // Stage 8: Starlight Harbor
      if (Math.hypot(x, z - 13.5) < 10.6) return 0.0; // South dock
      // U-shaped piers at x=±12.5, z ∈ [-10.5, 10.5], half-width 2.9, y=0.5
      if (Math.abs(Math.abs(x) - 12.5) < 2.95 && z >= -10.8 && z <= 10.8) return 0.5;
      // Connectors between south dock and piers (z in [6.6, 11.4])
      if (Math.abs(Math.abs(x) - 9.8) < 3.1 && z >= 6.6 && z <= 11.4) return 0.35;
      // Connectors between piers and north lighthouse (z in [-13.4, -8.4])
      if (Math.abs(Math.abs(x) - 9.8) < 3.1 && z >= -13.4 && z <= -8.4) return 0.65;
      // Center dock bridge unlocked
      if (state.stageUnlocked && state.bridgeAnim > 0.2 && Math.abs(x) < 2.8 && z <= 4.2 && z >= -5.6) {
        const t = Math.max(0, Math.min(1, (3.5 - z) / 8.5));
        return t * 0.8;
      }
      // North lighthouse
      if (Math.hypot(x, z + 14.0) < 9.9) return 0.8;
      return -999;
    }
    if (w === 'skyline') {
      // Stage 9: Skyline Windmills (check higher terraces & ramps first so no underground clipping!)
      if (Math.hypot(x, z + 14.0) < 9.6) return 2.0; // North summit
      if (state.stageUnlocked && state.bridgeAnim > 0.2 && Math.abs(x) < 2.8 && z <= -4.4 && z >= -11.2) {
        const t = Math.max(0, Math.min(1, (-4.4 - z) / 6.8));
        return 1.0 + t * 1.0;
      }
      // Smooth ramp south <-> mid
      if (Math.abs(x) < 2.8 && z >= 6.5 && z <= 10.8) {
        const t = Math.max(0, Math.min(1, (10.8 - z) / 4.3));
        return t * 1.0;
      }
      if (Math.hypot(x, z - 1.5) < 7.9) return 1.0; // Mid terrace
      if (Math.hypot(x + 13.5, z - 1.5) < 4.9) return 1.0; // West windmill terrace
      if (Math.hypot(x - 13.5, z - 1.5) < 4.9) return 1.0; // East windmill terrace
      // Bridges mid <-> windmill wings
      if (Math.abs(z - 1.5) < 2.4 && Math.abs(x) >= 5.8 && Math.abs(x) <= 11.0) return 1.0;
      if (Math.hypot(x, z - 13.5) < 10.6) return 0.0; // South meadow
      return -999;
    }
    if (w === 'citadel') {
      // Stage 10: Prime Citadel (higher terraces & ramps first)
      if (Math.hypot(x, z + 14.5) < 10.6) return 1.2; // North grand dome
      if (state.stageUnlocked && state.bridgeAnim > 0.2 && Math.abs(x) < 2.8 && z <= -2.4 && z >= -10.2) {
        const t = Math.max(0, Math.min(1, (-2.4 - z) / 7.8));
        return 0.6 + t * 0.6;
      }
      // Bridge south <-> mid
      if (Math.abs(x) < 2.8 && z >= 6.0 && z <= 10.8) {
        const t = Math.max(0, Math.min(1, (10.8 - z) / 4.8));
        return t * 0.6;
      }
      if (Math.hypot(x, z - 2.0) < 5.6) return 0.6; // Mid ring
      if (Math.hypot(x + 14.5, z - 1.0) < 5.4) return 0.6; // West orbital island
      if (Math.hypot(x - 14.5, z - 1.0) < 5.4) return 0.6; // East orbital island
      // Bridges mid <-> orbital islands
      if (Math.abs(z - 1.5) < 2.4 && Math.abs(x) >= 4.2 && Math.abs(x) <= 11.5) return 0.6;
      if (Math.hypot(x, z - 14.0) < 10.1) return 0.0; // Outer south astrolabe
      return -999;
    }
    if (w === 'carnival') {
      // Stage 11: Starlight Lantern Carnival
      // North Jester Stage: (0, -21.0), r = 8.4, y = 0.8
      if (state.carnival && state.carnival.finaleUnlocked && Math.hypot(x, z + 21.0) < 8.5) return 0.8;
      // North Rainbow Track: x in [-4.5, 4.5], z in [-16.0, -4.0], y = 0.6 (unlocked at stampCount >= 2)
      if (state.carnival && state.carnival.finaleUnlocked && Math.abs(x) <= 4.7 && z >= -16.2 && z <= -3.8) return 0.6;
      // East Block Builder Platform: (11.5, 2.0), r = 5.6, y = 0.4
      if (Math.hypot(x - 11.5, z - 2.0) < 5.7) return 0.4;
      // East Bridge: z in [0.0, 4.0], x in [5.2, 8.6], y interpolates 0 -> 0.4
      if (z >= 0.0 && z <= 4.0 && x >= 5.2 && x <= 8.6) {
        const t = Math.max(0, Math.min(1, (x - 5.2) / 3.4));
        return t * 0.4;
      }
      // West Tile Platform: centered (-11.5, 2.0), x in [-15.8, -7.2], z in [-2.3, 6.3]
      if (x >= -15.9 && x <= -7.1 && z >= -2.4 && z <= 6.4) {
        if (state.carnival && state.carnival.tileGrid) {
          for (const tile of state.carnival.tileGrid) {
            if (Math.abs(x - tile.x) <= 1.0 && Math.abs(z - tile.z) <= 1.0) {
              return tile.dropY < -0.5 ? -999 : tile.dropY;
            }
          }
        }
        return 0.0;
      }
      // West Bridge: z in [-0.8, 4.8], x in [-8.8, -5.2], y = 0.0
      if (z >= -0.8 && z <= 4.8 && x >= -8.8 && x <= -5.2) {
        return 0.0;
      }
      // Central Hub Plaza: (0, 6.0), r = 11.5, y = 0
      if (Math.hypot(x, z - 6.0) < 11.6) return 0.0;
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

