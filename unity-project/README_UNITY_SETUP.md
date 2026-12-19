# 《魔法數學島：符文解密》Unity URP 3D 開發架構與匯入指南

這套 Unity C# 腳本與卡通渲染 Shader（URP）完整對應網頁版 v4 的所有核心玩法，並針對 Unity 的高畫質 3D 渲染（Cinemachine 運鏡、URP 後製泛光 Bloom、粒子特效、NavMesh 與觸控虛擬搖桿）進行架構化設計。

## 1. 建議環境與套件
- **Unity 版本**：Unity 2022.3 LTS 或 Unity 6（選擇 **3D (URP)** 範本建立專案）
- **必裝 Package Manager 套件**：
  - `Universal RP (URP)`
  - `Cinemachine`（用於流暢第三人稱跟隨與進入戰鬥時自動拉近慢動作鏡頭）
  - `TextMeshPro`（清晰的繁體中文算式與 3D 浮空標籤）
  - `Input System`（同時支援鍵盤 WASD、手把與 iPad/手機虛擬搖桿）

## 2. 專案目錄結構
```text
Assets/
├── Shaders/
│   └── ZeldaToonURP.shader              # 薩爾達風三階卡通光影 + 暖色邊緣光 + 自發光
├── Scripts/
│   ├── Core/
│   │   └── MathCurriculumGenerator.cs   # 香港 P2–P6 數學題庫 + 年級遞減倒數 + 速算 Bonus
│   ├── Player/
│   │   └── ApprenticeMageController.cs  # 第三人稱移動、土狼時間跳躍、點擊移動、防墜落氣流
│   ├── Combat/
│   │   └── BulletTimeCombatManager.cs   # 慢動作鎖定、3 連擊星辰流星雨大招、追蹤魔法球
│   ├── Puzzles/
│   │   └── TwinCoralLockAndBridge.cs    # 第四章雙珊瑚水晶鎖、拼合斷橋、移動水母載人平台
│   └── MiniGames/
│       └── StarlightSprintManager.cs    # 3D 追逐星光賽跑（25 秒收集 8 顆發光星）
```

## 3. 快速搭建場景步驟（10 分鐘跑起來）
1. 將 `Assets/` 資料夾直接拖入你的 Unity URP 專案。
2. 建立材質球（Material），將 Shader 設為 **`Custom/ZeldaToonURP`**，分別建立草地（翠綠）、珊瑚（粉紅/青藍）、石塊（暖灰）與發光符文（開啟 `_EmissionColor` 並搭配 URP Volume 的 **Bloom** 特效，畫面立刻充滿任天堂奇幻感！）。
3. 建立空物件 `GameManagers`，掛載 `MathCurriculumGenerator`、`BulletTimeCombatManager` 與 `StarlightSprintManager`。
4. 主角物件掛載 `CharacterController` 與 `ApprenticeMageController`（設定 `groundMask` 與 `fallThresholdY = -4f`）。
5. 第四章「星辰海底神殿」場景：將 Camera Background 與 RenderSettings Fog 設為深海青藍 `#0F4070`，放置兩座 `CoralCrystalLock` 並綁定至 `TwinCoralLockAndBridge`，以及掛載 `MovingJellyfishPlatform` 的發光水母平台即可！
