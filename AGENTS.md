# Multi-Agent Collaboration Guide (`math-island-3d`)

This project is a **web-first, zero-dependency WebGL 1.0** 3D educational adventure game (`魔法數學島：符文解密`).
Source code lives in `src/`; `index.html` and `web-prototype/index.html` are **generated artifacts** built by `tools/build.mjs`.

> **Rule #1:** Never hand-edit `index.html` or `web-prototype/index.html`. Always edit files under `src/`, then run `node tools/build.mjs`.

## Build & Verify Commands

```bash
# Rebuild single-file outputs from src/
node tools/build.mjs

# Verify generated files match src/ (CI gate)
node tools/build.mjs --check

# Run headless Chromium playtest + desktop/mobile screenshot verification
python3 tools/verify_game.py --root . --out verify-out
```

## Agent Role & File Ownership

Assign each agent to its own files to avoid merge conflicts when running in parallel:

| Agent Role | Owns | Responsibilities |
| --- | --- | --- |
| **Gameplay & Curriculum Designer** | `src/math.js`, `src/worlds.js`, `docs/design/` | Stage 5+ design, enhancing Stages 1–4 mechanics, HK P2–P6 math problem generators & SVG diagrams, reward balance |
| **Art, UI & Audio Agent** | `src/styles.css`, `src/audio.js`, `src/dialogue.js`, `src/ui.js` | Responsive desktop/mobile layout, modal UI, `harbor-bells` modal synthesis cues, HUD polish, RPG dialogue copy |
| **Core WebGL / Engine Developer** | `src/engine.js`, `src/terrain.js`, `src/input.js`, `src/update.js`, `src/render.js`, `src/save-i18n.js` | 3D rendering, terrain collision, moving platforms, controls (joystick left / jump right), particles, camera kick, save schema |
| **QA & Debug Agent** | `tools/verify_game.py`, `.github/workflows/verify.yml` | Automated playtests, bounding-box layout assertions, screenshot inspection, zero-error gate, bugfix PRs |

## Scope Decisions

- **Web-first:** Play directly in browser / GitHub Pages (no native app wrapper required).
- **Unity (`unity-project/`):** Paused for now (kept as reference only; Unity WebGL builds are not directly compatible with our zero-dependency single-file GitHub Pages pipeline).
- **Third-party code:** Keep MIT attributions updated in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) whenever adapting components from `HKUDS/Game-Anything`.

## PR Checklist

1. `node tools/build.mjs` executed (both `index.html` and `web-prototype/index.html` updated).
2. `node tools/build.mjs --check` passes.
3. `python3 tools/verify_game.py --root . --out verify-out` passes with `0` console/page errors.
4. Screenshot check confirms no overlapping HUD labels on desktop (`1280×720`) or mobile (`390×844`), joystick on bottom-left, jump button on bottom-right.
