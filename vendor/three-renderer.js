/**
 * Math Island 3D — Stylized Three.js Hybrid Renderer (Phase 3 / Option 3C)
 *
 * Upgrades all 11 stages, 8 characters, 4 pets, NPCs, Bosses, and props with:
 *  - Real 1024x1024 PCFSoftShadowMap directional shadows following the player
 *  - HemisphereLight sky/ground bounce + ACESFilmicToneMapping
 *  - 3D Sky Dome shader (sun/moon halo, animated aurora, twinkling stars)
 *  - Animated GLSL Water shader (ocean/harbor) & flowing Lava shader (lava)
 *  - Procedural 256x256 Canvas micro-textures (grass, sand, stone, wood, snow, festive)
 *  - Smooth 40-seg island discs, 24x16 spheres, beveled gears, 48-seg rings
 *  - Distant misty floating archipelago islands + fluffy layered cloud clusters
 *
 * Loads vendored Three.js r170 locally (zero external CDN dependency).
 * Falls back silently to the built-in WebGL 1.0 renderer if unavailable.
 */
import * as THREE from './three.module.min.js';

(function initThreeEngine() {
  const canvas = document.getElementById('gl-three');
  const legacyCanvas = document.getElementById('gl');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    console.warn('[ThreeEngine] Fallback to legacy WebGL:', err);
    return;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x9edbff, 54, 142);

  const camera = new THREE.PerspectiveCamera(52, 16 / 9, 1.2, 220);

  // ---------------- Lighting Rig ----------------
  const hemiLight = new THREE.HemisphereLight(0xf6fbff, 0x4d6b8a, 0.92);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff5e0, 1.55);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 96;
  const S_BOUND = 28;
  sunLight.shadow.camera.left = -S_BOUND;
  sunLight.shadow.camera.right = S_BOUND;
  sunLight.shadow.camera.top = S_BOUND;
  sunLight.shadow.camera.bottom = -S_BOUND;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.045;
  sunLight.target = new THREE.Object3D();
  scene.add(sunLight);
  scene.add(sunLight.target);

  const fillLight = new THREE.DirectionalLight(0x9fd0ff, 0.42);
  fillLight.position.set(-22, 14, -18);
  scene.add(fillLight);

  // ---------------- Procedural Micro-Textures ----------------
  function makeCanvasTex(drawFn, repeat = 1) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    drawFn(ctx, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function seededRand(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  const TEXTURES = {
    white: makeCanvasTex((ctx, sz) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sz, sz);
    }, 1),
    grass: makeCanvasTex((ctx, sz) => {
      const rnd = seededRand(101);
      ctx.fillStyle = '#e8f5e0';
      ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 420; i++) {
        const x = rnd() * sz;
        const y = rnd() * sz;
        const r = 4 + rnd() * 14;
        ctx.fillStyle = rnd() > 0.45 ? 'rgba(255,255,255,0.22)' : 'rgba(130,185,110,0.24)';
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.55, rnd() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 120; i++) {
        const x = rnd() * sz;
        const y = rnd() * sz;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (rnd() - 0.5) * 6, y - 5 - rnd() * 7);
        ctx.stroke();
      }
    }, 3),
    sand: makeCanvasTex((ctx, sz) => {
      const rnd = seededRand(202);
      ctx.fillStyle = '#f6ecd4';
      ctx.fillRect(0, 0, sz, sz);
      for (let y = 0; y < sz; y += 14) {
        ctx.strokeStyle = 'rgba(210,175,110,0.28)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        for (let x = 0; x <= sz; x += 16) {
          const wy = y + Math.sin((x / sz) * Math.PI * 2 + y * 0.08) * 3.5;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.25)' : 'rgba(190,150,90,0.18)';
        ctx.fillRect(rnd() * sz, rnd() * sz, 2.5, 2.5);
      }
    }, 3),
    stone: makeCanvasTex((ctx, sz) => {
      const rnd = seededRand(303);
      ctx.fillStyle = '#e8eaef';
      ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 360; i++) {
        const x = rnd() * sz;
        const y = rnd() * sz;
        const r = 2 + rnd() * 10;
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.20)' : 'rgba(110,120,140,0.16)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(100,110,130,0.16)';
      ctx.lineWidth = 2;
      for (let row = 0; row < 4; row++) {
        const y = row * (sz / 4);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(sz, y);
        ctx.stroke();
      }
    }, 2),
    wood: makeCanvasTex((ctx, sz) => {
      const rnd = seededRand(404);
      ctx.fillStyle = '#ebd6be';
      ctx.fillRect(0, 0, sz, sz);
      const planks = 6;
      const ph = sz / planks;
      for (let p = 0; p < planks; p++) {
        const y = p * ph;
        ctx.fillStyle = p % 2 === 0 ? 'rgba(255,245,230,0.22)' : 'rgba(160,110,68,0.14)';
        ctx.fillRect(0, y, sz, ph);
        ctx.strokeStyle = 'rgba(120,80,45,0.26)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(sz, y);
        ctx.stroke();
        for (let g = 0; g < 6; g++) {
          ctx.strokeStyle = 'rgba(150,105,65,0.12)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          const gy = y + 4 + rnd() * (ph - 8);
          ctx.moveTo(0, gy);
          ctx.quadraticCurveTo(sz * 0.5, gy + (rnd() - 0.5) * 6, sz, gy);
          ctx.stroke();
        }
      }
    }, 2),
    snow: makeCanvasTex((ctx, sz) => {
      const rnd = seededRand(505);
      ctx.fillStyle = '#eef7ff';
      ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 300; i++) {
        ctx.fillStyle = rnd() > 0.35 ? 'rgba(255,255,255,0.45)' : 'rgba(155,205,235,0.26)';
        ctx.beginPath();
        ctx.arc(rnd() * sz, rnd() * sz, 2 + rnd() * 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 2),
    festive: makeCanvasTex((ctx, sz) => {
      ctx.fillStyle = '#ede4f5';
      ctx.fillRect(0, 0, sz, sz);
      const step = sz / 4;
      ctx.strokeStyle = 'rgba(255,215,140,0.24)';
      ctx.lineWidth = 3;
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
          const cx = (x + 0.5) * step;
          const cy = (y + 0.5) * step;
          ctx.fillStyle = (x + y) % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(120,85,155,0.12)';
          ctx.fillRect(x * step, y * step, step, step);
          ctx.beginPath();
          ctx.arc(cx, cy, step * 0.14, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }, 3),
  };

  // ---------------- Sky Dome Shader (Sun Halo + Aurora + Stars) ----------------
  const skyUniforms = {
    uZenith: { value: new THREE.Color(0x2e8ff5) },
    uHorizon: { value: new THREE.Color(0x94dcff) },
    uFog: { value: new THREE.Color(0x9edbff) },
    uSunDir: { value: new THREE.Vector3(0.55, 0.82, 0.42).normalize() },
    uSunCol: { value: new THREE.Color(0xfff1a6) },
    uTime: { value: 0 },
    uAurora: { value: 0 },
    uStars: { value: 0 },
  };
  const skyGeo = new THREE.SphereGeometry(165, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith, uHorizon, uFog, uSunDir, uSunCol;
      uniform float uTime, uAurora, uStars;
      varying vec3 vDir;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        float h = clamp(vDir.y, -0.2, 1.0);
        vec3 col = h < 0.08
          ? mix(uFog, uHorizon, smoothstep(-0.18, 0.08, h))
          : mix(uHorizon, uZenith, smoothstep(0.06, 0.72, h));

        // Soft glowing sun / moon halo
        float sunDot = max(dot(normalize(vDir), normalize(uSunDir)), 0.0);
        col += uSunCol * pow(sunDot, 10.0) * 0.24;
        col += uSunCol * smoothstep(0.992, 0.999, sunDot) * 0.75;

        // Animated aurora curtains
        if (uAurora > 0.01 && h > 0.08) {
          float ang = atan(vDir.z, vDir.x);
          float w1 = sin(ang * 4.0 + uTime * 0.35) * 0.08 + cos(ang * 7.0 - uTime * 0.22) * 0.04;
          float b1 = exp(-pow((h - 0.36 - w1) * 8.5, 2.0));
          float b2 = exp(-pow((h - 0.26 + w1 * 0.7) * 9.5, 2.0));
          vec3 aCol = mix(vec3(0.18, 0.98, 0.78), vec3(0.58, 0.44, 1.0), 0.5 + 0.5 * sin(ang * 3.0 + uTime * 0.28));
          col += aCol * (b1 * 0.42 + b2 * 0.24) * uAurora;
        }

        // Subtle twinkling stars on night/dusk biomes
        if (uStars > 0.01 && h > 0.05) {
          vec2 uv = vec2(atan(vDir.z, vDir.x) * 8.0, asin(clamp(vDir.y, -1.0, 1.0)) * 14.0);
          vec2 id = floor(uv);
          vec2 f = fract(uv) - 0.5;
          float r = hash(id);
          if (r > 0.88) {
            float d = length(f - (vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5) * 0.5);
            float tw = 0.6 + 0.4 * sin(uTime * (2.0 + r * 3.0) + r * 40.0);
            col += vec3(0.95, 0.97, 1.0) * smoothstep(0.12, 0.0, d) * tw * uStars * 0.75;
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.frustumCulled = false;
  scene.add(skyMesh);

  // ---------------- Custom Water & Lava Shaders ----------------
  const waterUniforms = {
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(0x0b4f82) },
    uShallow: { value: new THREE.Color(0x28b5d8) },
    uFoam: { value: new THREE.Color(0xe6fbff) },
    uSunDir: { value: new THREE.Vector3(0.7, 0.62, 0.35).normalize() },
  };
  const waterMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: waterUniforms,
    vertexShader: `
      uniform float uTime;
      varying vec2 vXZ;
      varying vec3 vWP;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        wp.y += sin(wp.x * 0.28 + uTime * 1.6) * 0.14 + cos(wp.z * 0.24 - uTime * 1.2) * 0.12;
        vXZ = wp.xz;
        vWP = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDeep, uShallow, uFoam, uSunDir;
      varying vec2 vXZ;
      varying vec3 vWP;
      void main() {
        float w1 = sin(vXZ.x * 0.42 + uTime * 1.7 + sin(vXZ.y * 0.25) * 1.4);
        float w2 = cos(vXZ.y * 0.38 - uTime * 1.3 + cos(vXZ.x * 0.22) * 1.2);
        float ridge = smoothstep(0.55, 0.96, (w1 + w2) * 0.5);
        float shore = smoothstep(26.0, 6.0, length(vXZ));
        vec3 col = mix(uDeep, uShallow, 0.35 + shore * 0.45 + w1 * 0.08);
        // Subtle foam crests
        col = mix(col, uFoam, ridge * 0.38);
        // Soft shimmering sun glints
        vec3 V = normalize(cameraPosition - vWP);
        vec3 N = normalize(vec3(w1 * 0.14, 1.0, w2 * 0.14));
        vec3 H = normalize(normalize(uSunDir) + V);
        float spec = pow(max(dot(N, H), 0.0), 42.0);
        col += vec3(1.0, 0.98, 0.9) * spec * 0.72;
        float distFade = smoothstep(115.0, 48.0, length(vXZ));
        gl_FragColor = vec4(col, 0.92 * max(0.35, distFade));
      }
    `,
  });

  const lavaUniforms = {
    uTime: { value: 0 },
  };
  const lavaMat = new THREE.ShaderMaterial({
    uniforms: lavaUniforms,
    vertexShader: `
      uniform float uTime;
      varying vec2 vXZ;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        wp.y += sin(wp.x * 0.22 + uTime * 0.9) * 0.10 + cos(wp.z * 0.2 + uTime * 0.7) * 0.10;
        vXZ = wp.xz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vXZ;
      void main() {
        vec2 p = vXZ * 0.18;
        float a = sin(p.x * 2.1 + uTime * 0.6 + cos(p.y * 1.9 - uTime * 0.4));
        float b = cos(p.y * 2.3 - uTime * 0.5 + sin(p.x * 1.7 + uTime * 0.35));
        float v = (a + b) * 0.5;
        vec3 darkCrust = vec3(0.42, 0.08, 0.04);
        vec3 molten = vec3(1.0, 0.36, 0.06);
        vec3 hot = vec3(1.0, 0.86, 0.24);
        vec3 col = mix(darkCrust, molten, smoothstep(-0.35, 0.35, v));
        col = mix(col, hot, smoothstep(0.45, 0.88, v));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  // ---------------- Upgraded Smooth Geometries ----------------
  function makeSmoothGearGeo() {
    const teeth = 12;
    const outerR = 0.5;
    const innerR = 0.39;
    const holeR = 0.13;
    const shape = new THREE.Shape();
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.22;
      const a2 = a0 + step * 0.30;
      const a3 = a0 + step * 0.70;
      const a4 = a0 + step * 0.78;
      if (i === 0) shape.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      else shape.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      shape.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
      shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
      shape.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
    }
    shape.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    geo.rotateX(Math.PI / 2);
    geo.center();
    return geo;
  }

  function makeHollowRingGeo() {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 0.5, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.42, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.1,
      curveSegments: 48,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    geo.rotateX(Math.PI / 2);
    geo.center();
    return geo;
  }

  const GEOS = {
    box: new THREE.BoxGeometry(1, 1, 1),
    sphere: new THREE.SphereGeometry(0.5, 22, 14),
    cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 36),
    cone: new THREE.ConeGeometry(0.5, 1, 24),
    taper: new THREE.CylinderGeometry(0.42, 0.55, 1, 24),
    islandCone: new THREE.CylinderGeometry(1.0, 0.12, 1, 24),
    octa: new THREE.OctahedronGeometry(0.5, 0),
    ring: makeHollowRingGeo(),
    gear: makeSmoothGearGeo(),
    planeWater: new THREE.PlaneGeometry(140, 140, 44, 44),
  };
  GEOS.planeWater.rotateX(-Math.PI / 2);

  // ---------------- Distant Floating Archipelago & Fluffy Clouds ----------------
  const vistaGroup = new THREE.Group();
  scene.add(vistaGroup);
  const vistaIslands = [];
  const vistaSpots = [
    { x: -72, y: -12, z: -64, s: 13 },
    { x: 76, y: -10, z: -72, s: 15 },
    { x: -58, y: -6, z: -98, s: 17 },
    { x: 62, y: -4, z: -106, s: 16 },
    { x: 0, y: -14, z: -124, s: 22 },
    { x: -94, y: -8, z: 8, s: 12 },
    { x: 92, y: -10, z: 14, s: 13 },
  ];
  vistaSpots.forEach((sp, i) => {
    const g = new THREE.Group();
    const topMat = new THREE.MeshStandardMaterial({ color: 0x5cc46e, roughness: 0.9, metalness: 0.02 });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x6b6a7a, roughness: 0.95, metalness: 0.0 });
    const top = new THREE.Mesh(GEOS.cyl, topMat);
    top.scale.set(sp.s * 2, 1.4, sp.s * 2);
    const rock = new THREE.Mesh(GEOS.islandCone, rockMat);
    rock.scale.set(sp.s * 0.96, sp.s * 1.1, sp.s * 0.96);
    rock.position.y = -sp.s * 0.55 - 0.5;
    g.add(top);
    g.add(rock);
    if (i % 2 === 0) {
      const peak = new THREE.Mesh(GEOS.cone, topMat);
      peak.scale.set(sp.s * 0.9, sp.s * 0.85, sp.s * 0.9);
      peak.position.set(0, sp.s * 0.42, 0);
      g.add(peak);
    }
    g.position.set(sp.x, sp.y, sp.z);
    vistaGroup.add(g);
    vistaIslands.push({ group: g, topMat, rockMat, baseY: sp.y, phase: i * 1.3 });
  });

  // Soft fluffy multi-puff cloud clusters in upper horizon
  const cloudGroup = new THREE.Group();
  scene.add(cloudGroup);
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0.0,
    emissive: 0x45566a,
    emissiveIntensity: 0.25,
  });
  const clouds = [];
  for (let i = 0; i < 8; i++) {
    const cg = new THREE.Group();
    const puffs = [
      [0, 0, 0, 5.2, 2.5, 3.6],
      [-3.1, -0.3, 0.4, 3.6, 2.0, 2.8],
      [3.2, -0.25, -0.3, 3.8, 2.1, 2.9],
      [0.4, 1.0, -0.2, 3.0, 2.0, 2.5],
    ];
    puffs.forEach(([px, py, pz, sx, sy, sz]) => {
      const m = new THREE.Mesh(GEOS.sphere, cloudMat);
      m.position.set(px, py, pz);
      m.scale.set(sx, sy, sz);
      cg.add(m);
    });
    const x0 = -70 + (i / 8) * 140;
    const y0 = 16 + (i % 3) * 5.5;
    const z0 = -52 - (i % 4) * 14;
    cg.position.set(x0, y0, z0);
    cloudGroup.add(cg);
    clouds.push({ group: cg, speed: 0.65 + (i % 3) * 0.25, x0, y0, z0 });
  }

  // ---------------- Dynamic Pooled Mesh Renderer ----------------
  const pool = [];
  let poolIdx = 0;
  let activeWorld = 'sky';
  const tmpMat4 = new THREE.Matrix4();
  const tmpPos = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpScale = new THREE.Vector3();
  const tmpColor = new THREE.Color();
  const tmpEm = new THREE.Color();

  const waterOverlay = new THREE.Mesh(GEOS.planeWater, waterMat);
  waterOverlay.visible = false;
  waterOverlay.position.set(0, -2.2, 0);
  scene.add(waterOverlay);

  const lavaOverlay = new THREE.Mesh(GEOS.planeWater, lavaMat);
  lavaOverlay.visible = false;
  lavaOverlay.position.set(0, -2.6, -14);
  scene.add(lavaOverlay);

  function pickTexKey(world, kind, sx, sy, sz, col) {
    if (sy > 2.2 && (sx < 1.2 && sz < 1.2)) return null; // thin poles/arms
    if (sx < 1.2 && sy < 1.2 && sz < 1.2) return null; // small details/eyes/particles
    if (world === 'frost') return 'snow';
    if (world === 'pyramid') return col[0] > 0.7 && col[1] > 0.55 ? 'sand' : 'stone';
    if (world === 'carnival') return (kind === 'cyl' && sx > 10) ? 'festive' : (col[0] > 0.45 && col[1] > 0.28 && col[2] < 0.34 ? 'wood' : null);
    if (world === 'harbor') return col[0] > 0.48 && col[1] > 0.32 && col[2] < 0.35 ? 'wood' : 'stone';
    if (world === 'sky' || world === 'skyline') {
      if (col[1] > col[0] * 1.15 && col[1] > 0.52) return 'grass';
      if (col[0] > 0.52 && col[1] > 0.36 && col[2] < 0.38) return 'wood';
      return 'stone';
    }
    if (kind === 'cyl' && sx > 8) return 'stone';
    return null;
  }

  function getPooledMesh() {
    if (poolIdx < pool.length) {
      const m = pool[poolIdx++];
      m.visible = true;
      return m;
    }
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: TEXTURES.white,
      roughness: 0.78,
      metalness: 0.06,
      side: THREE.FrontSide,
    });
    const m = new THREE.Mesh(GEOS.box, mat);
    m.matrixAutoUpdate = false;
    scene.add(m);
    pool.push(m);
    poolIdx++;
    return m;
  }

  const BIOME_VISTA = {
    sky:       { top: 0x56c770, rock: 0x767a8c, stars: 0.0, water: false, lava: false },
    pyramid:   { top: 0xe6b86a, rock: 0x9e7444, stars: 0.0, water: false, lava: false },
    lava:      { top: 0x452b30, rock: 0x2a181e, stars: 0.45, water: false, lava: true },
    ocean:     { top: 0x2e8296, rock: 0x1d4d6b, stars: 0.35, water: true, lava: false },
    balance:   { top: 0x58508e, rock: 0x322b58, stars: 0.85, water: false, lava: false },
    clockwork: { top: 0xa67c46, rock: 0x5a4228, stars: 0.15, water: false, lava: false },
    frost:     { top: 0x9ac8e8, rock: 0x4f759c, stars: 0.7, water: false, lava: false },
    harbor:    { top: 0x629e8c, rock: 0x586878, stars: 0.0, water: true, lava: false },
    skyline:   { top: 0x64cf74, rock: 0x7c7468, stars: 0.0, water: false, lava: false },
    citadel:   { top: 0x4a4288, rock: 0x282052, stars: 1.0, water: false, lava: false },
    carnival:  { top: 0x704870, rock: 0x3c2640, stars: 0.75, water: false, lava: false },
  };

  function setSize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, canvas.clientWidth || window.innerWidth);
    const h = Math.max(1, canvas.clientHeight || window.innerHeight);
    if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
    const buf = renderer.getSize(new THREE.Vector2());
    if (buf.x !== w || buf.y !== h) renderer.setSize(w, h, false);
  }
  window.addEventListener('resize', setSize);

  const engine = {
    ready: true,
    beginFrame(worldId, bm, fovRad, aspect, eye, target, state) {
      if (canvas.style.display !== 'block') {
        canvas.style.display = 'block';
        if (legacyCanvas) legacyCanvas.style.visibility = 'hidden';
      }
      setSize();
      activeWorld = worldId || 'sky';
      poolIdx = 0;

      // Update camera
      camera.fov = (fovRad * 180) / Math.PI;
      camera.aspect = Math.max(0.2, aspect);
      camera.near = 1.2;
      camera.far = 220;
      camera.updateProjectionMatrix();
      camera.position.set(eye[0], eye[1], eye[2]);
      camera.lookAt(target[0], target[1], target[2]);

      // Update sky, fog & lights
      const t = state && typeof state.time === 'number' ? state.time : 0;
      skyUniforms.uZenith.value.setRGB(bm.zenith[0], bm.zenith[1], bm.zenith[2]);
      skyUniforms.uHorizon.value.setRGB(bm.horizon[0], bm.horizon[1], bm.horizon[2]);
      skyUniforms.uFog.value.setRGB(bm.fog[0], bm.fog[1], bm.fog[2]);
      skyUniforms.uSunDir.value.set(bm.sun[0], bm.sun[1], bm.sun[2]).normalize();
      skyUniforms.uTime.value = t;
      skyUniforms.uAurora.value = bm.aurora || 0;

      const bv = BIOME_VISTA[activeWorld] || BIOME_VISTA.sky;
      skyUniforms.uStars.value = bv.stars;
      skyUniforms.uSunCol.value.setHex(
        activeWorld === 'lava' ? 0xff7838 :
        activeWorld === 'carnival' ? 0xffd27a :
        (activeWorld === 'citadel' || activeWorld === 'frost' || activeWorld === 'balance') ? 0xe8f4ff :
        0xfff2a8
      );

      scene.fog.color.setRGB(bm.fog[0], bm.fog[1], bm.fog[2]);
      scene.fog.near = bm.fogS || 52;
      scene.fog.far = bm.fogE || 140;

      hemiLight.color.setRGB(bm.hemiHigh[0], bm.hemiHigh[1], bm.hemiHigh[2]);
      hemiLight.groundColor.setRGB(bm.hemiLow[0], bm.hemiLow[1], bm.hemiLow[2]);
      sunLight.color.setRGB(
        Math.min(1, 0.85 + bm.rim[0] * 0.15),
        Math.min(1, 0.82 + bm.rim[1] * 0.18),
        Math.min(1, 0.78 + bm.rim[2] * 0.22)
      );

      // Keep shadow frustum centered around player for sharp soft shadows
      const px = state && state.player ? state.player.x : 0;
      const pz = state && state.player ? state.player.z : 0;
      sunLight.target.position.set(px, 0, pz);
      sunLight.position.set(
        px + bm.sun[0] * 36,
        bm.sun[1] * 42 + 6,
        pz + bm.sun[2] * 36
      );

      // Update distant floating archipelago & clouds
      vistaIslands.forEach((vi) => {
        vi.topMat.color.setHex(bv.top);
        vi.rockMat.color.setHex(bv.rock);
        vi.group.position.y = vi.baseY + Math.sin(t * 0.4 + vi.phase) * 0.65;
      });
      clouds.forEach((cl) => {
        const span = 150;
        const x = ((cl.x0 + t * cl.speed + 75) % span) - 75;
        cl.group.position.set(x, cl.y0 + Math.sin(t * 0.35 + cl.x0) * 0.4, cl.z0);
      });
      cloudGroup.visible = activeWorld !== 'lava' && activeWorld !== 'ocean';
      cloudMat.color.setRGB(
        Math.min(1, bm.horizon[0] * 0.35 + 0.68),
        Math.min(1, bm.horizon[1] * 0.35 + 0.68),
        Math.min(1, bm.horizon[2] * 0.35 + 0.68)
      );

      // Animated water / lava shader planes
      waterOverlay.visible = Boolean(bv.water);
      if (waterOverlay.visible) {
        waterUniforms.uTime.value = t;
        waterUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
        if (activeWorld === 'ocean') {
          waterUniforms.uDeep.value.setHex(0x062f58);
          waterUniforms.uShallow.value.setHex(0x1678a8);
          waterUniforms.uFoam.value.setHex(0x88ebff);
          waterOverlay.position.y = -3.0;
        } else {
          waterUniforms.uDeep.value.setHex(0x0d5488);
          waterUniforms.uShallow.value.setHex(0x28b6dc);
          waterUniforms.uFoam.value.setHex(0xe8fbff);
          waterOverlay.position.y = -2.25;
        }
      }
      lavaOverlay.visible = Boolean(bv.lava);
      if (lavaOverlay.visible) {
        lavaUniforms.uTime.value = t;
      }
    },

    pushDraw(kind, modelArr, col, em, alpha, depthWrite) {
      tmpMat4.fromArray(modelArr);
      tmpMat4.decompose(tmpPos, tmpQuat, tmpScale);

      // Skip huge flat legacy ocean/lava boxes since animated GLSL shaders replace them
      if (activeWorld === 'harbor' && kind === 'box' && tmpScale.x > 60 && tmpScale.z > 60) return;
      if (activeWorld === 'lava' && kind === 'box' && tmpScale.x > 60 && tmpScale.z > 60) return;
      // Skip legacy flat sphere sun disc (sky dome renders a real halo!)
      if (tmpPos.z < -85 && kind === 'sphere' && tmpScale.x >= 7.0) return;

      const geo = GEOS[kind] || GEOS.box;
      const mesh = getPooledMesh();
      mesh.geometry = geo;
      mesh.matrix.copy(tmpMat4);
      mesh.matrixWorldNeedsUpdate = true;

      const mat = mesh.material;
      tmpColor.setRGB(col[0] || 0, col[1] || 0, col[2] || 0);
      mat.color.copy(tmpColor);

      const ex = (em && em[0]) || 0;
      const ey = (em && em[1]) || 0;
      const ez = (em && em[2]) || 0;
      const emMax = Math.max(ex, ey, ez);
      tmpEm.setRGB(ex, ey, ez);
      mat.emissive.copy(tmpEm);
      mat.emissiveIntensity = emMax > 0.01 ? 1.15 : 0;

      const isTrans = (alpha < 0.99) || !depthWrite;
      mat.transparent = isTrans;
      mat.opacity = alpha;
      mat.depthWrite = isTrans ? Boolean(depthWrite) : true;

      // Apply subtle procedural canvas micro-texture to large solid surfaces (never set needsUpdate -> zero shader recompiles!)
      const texKey = !isTrans ? pickTexKey(activeWorld, kind, tmpScale.x, tmpScale.y, tmpScale.z, col) : null;
      const desiredMap = texKey ? TEXTURES[texKey] : TEXTURES.white;
      if (mat.map !== desiredMap) {
        mat.map = desiredMap;
      }

      // Stylized roughness/metalness tuning
      const isGold = col[0] > 0.72 && col[1] > 0.54 && col[2] < 0.36 && (kind === 'gear' || kind === 'ring' || kind === 'octa');
      if (isGold) {
        mat.roughness = 0.30;
        mat.metalness = 0.62;
      } else if (emMax > 0.32) {
        mat.roughness = 0.25;
        mat.metalness = 0.08;
      } else {
        mat.roughness = 0.80;
        mat.metalness = 0.04;
      }

      // Real PCF soft shadows on solid world & entity geometry (skip tiny dust/sparkles)
      const isTiny = tmpScale.x < 0.32 && tmpScale.y < 0.32 && tmpScale.z < 0.32;
      mesh.castShadow = !isTrans && !isTiny && emMax < 0.65 && tmpScale.x < 40 && tmpScale.y > 0.12;
      mesh.receiveShadow = !isTrans;
    },

    endFrame() {
      for (let i = poolIdx; i < pool.length; i++) {
        pool[i].visible = false;
      }
      renderer.render(scene, camera);
    },
  };

  window.__THREE_ENGINE = engine;
})();
