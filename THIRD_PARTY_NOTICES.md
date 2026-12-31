# Third-Party Notices

This project adapts selected MIT-licensed algorithms and audio/game-feel modules from **[HKUDS/Game-Anything](https://github.com/HKUDS/Game-Anything)**:

- **`harbor-bells`** (`harness/reuse/community/harbor-bells/index.mjs`) — Modal synthesis partial tables (`bronze` and `horn`), stereo panning, and 4-voice polyphony limiting for Web Audio feedback.
- **`hub-camera-kick`** (`harness/reuse/community/hub-camera-kick/behavior.mjs`) — Deterministic damped camera kick/shake decay (`dt * 1.5`).
- **`hub-spark-burst`** (`harness/reuse/community/hub-spark-burst/behavior.mjs`) — Spherical elevation burst distribution, 400-particle cap, gravity (`14 * dt`), and ground-bounce damping (`-0.4` vertical restitution, `0.7` horizontal damping).

All three modules are distributed under the **MIT License** by the Game-Anything / HKUDS authors.

## Verification Tooling

`tools/verify_game.py` follows the automated playtesting and desktop/mobile screenshot verification workflow (`ga verify` / `ga shots`) pioneered by `HKUDS/Game-Anything`.

## Rendering Engine

- **[Three.js](https://threejs.org/) (`r170`)** (`vendor/three.module.min.js`) — MIT License, Copyright 2010–2024 Three.js Authors. Vendored locally for stylized 3D rendering, PCF soft shadow maps, sky/water/lava GLSL shaders, and ACES Filmic tone mapping with zero runtime CDN dependency.

