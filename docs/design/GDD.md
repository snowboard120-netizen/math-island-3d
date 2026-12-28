# Game Design Document (GDD): 魔法數學島：符文解密

> **Status:** Living document for Gameplay, Art/UI, Engine, and QA agents.  
> **Platform:** Zero-dependency WebGL 1.0 (Desktop + Mobile Browser via GitHub Pages).  
> **Note:** `unity-project/` is paused as reference-only.

## Core Loop

Explore a distinct 3D floating world → solve embedded math interactions (stepping pads, locks, moving mechanisms, mini-games) → defeat the stage Boss using Bullet-Time arithmetic spells → earn coins, gems, hats/wands, and badges → progress to the next stage.

- **Target audience:** Hong Kong Primary 2–6 (P2–P6), bilingual (`zh` / `en`).
- **Time pressure:** Grade-scaled Bullet-Time (`30s → 22s`) with speed-cast bonus rewards.
- **Safety net:** Wrong answers never soft-lock; they trigger a fairy hint, add to the Spellbook (`wrongBank`), and grant Starlight Shield protection at 1 heart.

## Current Stages (1–4)

| Stage | World ID | Theme & 3D Geometry | Core Mechanic | Boss |
| --- | --- | --- | --- | --- |
| 1 | `sky` | 晨曦浮空島 (Sky Meadow) | 站上正確數字石台 0.5s 拼合斷橋 | 暗影大法師 |
| 2 | `pyramid` | 黃金金字塔 (Golden Pyramid) | 三層攀爬 + 雙彈跳風陣方尖碑 | 獅身人面算術王 |
| 3 | `lava` | 熔岩齒輪要塞 (Lava Fortress) | 旋轉巨型石齒輪 + 雙冷卻閥門 | 炎魔齒輪王 |
| 4 | `ocean` | 星辰海底神殿 (Sunken Temple) | 十字神殿 + 雙珊瑚水晶鎖 + 水母渡輪 | 潮汐海龍王 |

## Next Milestones (User Priority)

### A. Stage 5 Design (TBD by Gameplay Agent)
Goals for Stage 5:
- Introduce a **new spatial/physical math interaction** beyond choosing from 4 options (e.g., balancing scales / angle-aiming laser mirrors / sequence-ordered rune bridges / timed platform ratios).
- Reuse modular helpers in `src/terrain.js`, `src/worlds.js`, and `src/render.js`.
- Add matching badge (`<worldId>_hero`) in `src/save-i18n.js`.

### B. Stage 1–4 Enhancements
- Improve visual landmarks, atmospheric storytelling, and tactile feedback (camera kick, bouncing sparks, stereo bell cues).
- Reduce pure quiz repetition by making puzzle feedback visibly react in the 3D scene (e.g., previewing bridge segments, animated gears/obelisk energy beams, clearer ferry summon cues).
- Keep all world labels cleanly separated and readable on both `1280×720` and `390×844`.

## Controls Standard

- **Desktop:** `WASD`/Arrows or Click Ground to move, `Space` jump, `F`/`Enter` interact, Drag or `Q`/`E` camera.
- **Mobile:** Virtual joystick (**bottom-left**), Jump button (**bottom-right**), Drag blank canvas for camera.
- **Mobile Dialogue:** Positioned above touch controls (`bottom: 132px`) so buttons stay accessible.

## Reward Economy

- Starter: `30` coins, `0` gems, Apprentice Blue Hat, Ice Crystal Wand.
- Sources: Bridge/lock puzzles (`+20–25` coins), Chests (`+20` coins, `+1` gem), Boss clear (`+75` coins, `+2` gems), Mini-games (`+15–35` coins, `+1` gem).
- Sinks: Hats (`40–100` coins) and Wands (`45–110` coins) in `src/save-i18n.js`.
