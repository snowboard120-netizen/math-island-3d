#if UNITY_EDITOR
using UnityEditor;
using UnityEngine;
using UnityEngine.UI;
using MathIsland3D.Core;
using MathIsland3D.Player;
using MathIsland3D.Combat;
using MathIsland3D.Puzzles;
using MathIsland3D.MiniGames;
using MathIsland3D.UI;

namespace MathIsland3D.EditorTools
{
    /// <summary>
    /// One-Click Unity Scene Builder for beginners!
    /// Open Unity and click menu: "Math Island 3D -> 一鍵建立完整 3D 場景與 UI"
    /// </summary>
    public static class MathIslandSceneBuilder
    {
        [MenuItem("Math Island 3D/🪄 一鍵建立完整 3D 場景與 UI (第 4 章：星辰海底神殿)")]
        public static void BuildCompleteScene()
        {
            Shader toonShader = Shader.Find("Custom/ZeldaToonURP");
            if (toonShader == null) toonShader = Shader.Find("Universal Render Pipeline/Lit");

            Material MakeMat(Color col, Color emission = default)
            {
                var m = new Material(toonShader);
                if (m.HasProperty("_BaseColor")) m.SetColor("_BaseColor", col);
                else m.color = col;
                if (m.HasProperty("_EmissionColor") && emission != default)
                    m.SetColor("_EmissionColor", emission);
                return m;
            }

            // 1. Deep-Sea Atmosphere & Lighting
            RenderSettings.fog = true;
            RenderSettings.fogColor = new Color(0.06f, 0.28f, 0.48f);
            RenderSettings.fogDensity = 0.014f;

            // 2. Game Managers
            GameObject managers = new GameObject("GameManagers");
            managers.AddComponent<MathCurriculumGenerator>();
            var combatMgr = managers.AddComponent<BulletTimeCombatManager>();
            var sprintMgr = managers.AddComponent<StarlightSprintManager>();

            // 3. South & North Sunken Temple Islands
            GameObject world = new GameObject("SunkenTempleWorld");
            Material floorMat = MakeMat(new Color(0.70f, 0.82f, 0.78f));
            Material pinkCoralMat = MakeMat(new Color(0.92f, 0.44f, 0.62f));
            Material cyanCoralMat = MakeMat(new Color(0.24f, 0.80f, 0.78f));
            Material crystalMat = MakeMat(new Color(0.35f, 0.95f, 1.0f), new Color(0.2f, 0.7f, 0.9f));

            CreatePrimitive("SouthCourtyard", PrimitiveType.Cylinder, world.transform, new Vector3(0, -0.5f, 0), new Vector3(22, 1, 22), floorMat);
            CreatePrimitive("NorthSanctuary", PrimitiveType.Cylinder, world.transform, new Vector3(0, -0.5f, -31), new Vector3(20, 1, 20), floorMat);
            CreatePrimitive("LeftCoralTerrace", PrimitiveType.Cylinder, world.transform, new Vector3(-6.5f, 0.7f, 3.5f), new Vector3(6, 1.4f, 6), pinkCoralMat);
            CreatePrimitive("RightCoralTerrace", PrimitiveType.Cylinder, world.transform, new Vector3(6.5f, 0.7f, 3.5f), new Vector3(6, 1.4f, 6), cyanCoralMat);

            // 4. Twin Coral Locks & Moving Jellyfish Platform
            var lockRoot = new GameObject("TwinCoralLockSystem");
            lockRoot.transform.SetParent(world.transform);
            var puzzle = lockRoot.AddComponent<TwinCoralLockAndBridge>();

            var leftCrystal = CreatePrimitive("LeftCoralCrystal", PrimitiveType.Cube, lockRoot.transform, new Vector3(-6.5f, 2.2f, 1.6f), Vector3.one * 0.9f, pinkCoralMat);
            var rightCrystal = CreatePrimitive("RightCoralCrystal", PrimitiveType.Cube, lockRoot.transform, new Vector3(6.5f, 2.2f, 1.6f), Vector3.one * 0.9f, cyanCoralMat);
            puzzle.leftCrystalRenderer = leftCrystal.GetComponent<Renderer>();
            puzzle.rightCrystalRenderer = rightCrystal.GetComponent<Renderer>();

            var jellyObj = CreatePrimitive("MovingJellyfishPlatform", PrimitiveType.Cylinder, lockRoot.transform, new Vector3(0, 0.1f, -15.5f), new Vector3(4.8f, 0.4f, 4.8f), crystalMat);
            var jellyScript = jellyObj.AddComponent<MovingJellyfishPlatform>();
            jellyScript.isActive = true;
            puzzle.jellyfishPlatform = jellyScript;

            // 5. Apprentice Mage Player
            GameObject player = new GameObject("ApprenticeMage");
            player.transform.position = new Vector3(0, 1.2f, 5f);
            var cc = player.AddComponent<CharacterController>();
            cc.center = new Vector3(0, 0.9f, 0);
            cc.height = 1.8f;
            var mageCtrl = player.AddComponent<ApprenticeMageController>();
            mageCtrl.underwaterGravity = true;
            mageCtrl.groundLayer = ~0;

            Material mageMat = MakeMat(new Color(0.18f, 0.52f, 0.90f));
            CreatePrimitive("Body", PrimitiveType.Capsule, player.transform, new Vector3(0, 0.9f, 0), new Vector3(0.75f, 0.75f, 0.75f), mageMat);
            CreatePrimitive("WizardHat", PrimitiveType.Cylinder, player.transform, new Vector3(0, 1.85f, 0), new Vector3(1.1f, 0.25f, 1.1f), mageMat);
            GameObject wandTip = new GameObject("WandTip");
            wandTip.transform.SetParent(player.transform);
            wandTip.transform.localPosition = new Vector3(0.55f, 1.3f, 0.8f);
            combatMgr.wandTip = wandTip.transform;

            // 6. Camera
            Camera cam = Camera.main;
            if (cam == null)
            {
                GameObject camObj = new GameObject("Main Camera");
                camObj.tag = "MainCamera";
                cam = camObj.AddComponent<Camera>();
            }
            cam.clearFlags = CameraClearFlags.SolidColor;
            cam.backgroundColor = new Color(0.06f, 0.25f, 0.44f);
            var followCam = cam.gameObject.GetComponent<SimpleThirdPersonCamera>() ?? cam.gameObject.AddComponent<SimpleThirdPersonCamera>();
            followCam.target = player.transform;
            mageCtrl.cameraTransform = cam.transform;

            // 7. 8 Starlight Sprint Stars
            Material goldMat = MakeMat(new Color(1f, 0.88f, 0.2f), new Color(0.6f, 0.45f, 0.05f));
            sprintMgr.playerTransform = player.transform;
            sprintMgr.sprintStars = new GameObject[8];
            Vector3[] starCoords = {
                new Vector3(-6.5f,2.2f,3.5f), new Vector3(6.5f,2.2f,3.5f), new Vector3(-4.5f,0.9f,7f), new Vector3(4.5f,0.9f,7f),
                new Vector3(-6.5f,0.9f,-3f), new Vector3(6.5f,0.9f,-3f), new Vector3(0,0.9f,-4f), new Vector3(0,0.9f,1.2f)
            };
            for (int i = 0; i < 8; i++)
            {
                sprintMgr.sprintStars[i] = CreatePrimitive($"SprintStar_{i + 1}", PrimitiveType.Cube, world.transform, starCoords[i], Vector3.one * 0.65f, goldMat);
            }

            // 8. Canvas UI + CombatUIController
            GameObject canvasObj = new GameObject("GameHUD_Canvas");
            var canvas = canvasObj.AddComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            canvasObj.AddComponent<CanvasScaler>().uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            canvasObj.AddComponent<GraphicRaycaster>();
            var uiCtrl = canvasObj.AddComponent<CombatUIController>();

            Font uiFont = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            uiCtrl.hudStatsText = CreateUIText("HUDStats", canvasObj.transform, new Vector2(180, -30), new Vector2(360, 40), uiFont, 20, Color.yellow);
            uiCtrl.fairyHintText = CreateUIText("FairyHint", canvasObj.transform, new Vector2(0, -80), new Vector2(680, 45), uiFont, 18, Color.white);

            EditorUtility.DisplayDialog(
                "魔法數學島 3D 建立完成！",
                "已成功建立「第四章：星辰海底神殿」3D 場景、主角、水母移動平台、8 顆星光賽跑星星與基礎 HUD！\n\n現在直接按下 Unity 上方的播放鍵 (▶) 即可開始測試移動與跳躍！",
                "太棒了！"
            );
        }

        private static GameObject CreatePrimitive(string name, PrimitiveType type, Transform parent, Vector3 pos, Vector3 scale, Material mat)
        {
            GameObject obj = GameObject.CreatePrimitive(type);
            obj.name = name;
            obj.transform.SetParent(parent);
            obj.transform.localPosition = pos;
            obj.transform.localScale = scale;
            obj.GetComponent<Renderer>().sharedMaterial = mat;
            return obj;
        }

        private static Text CreateUIText(string name, Transform parent, Vector2 anchoredPos, Vector2 size, Font font, int fontSize, Color col)
        {
            GameObject obj = new GameObject(name);
            obj.transform.SetParent(parent);
            var rt = obj.AddComponent<RectTransform>();
            rt.anchorMin = new Vector2(0.5f, 1f);
            rt.anchorMax = new Vector2(0.5f, 1f);
            rt.anchoredPosition = anchoredPos;
            rt.sizeDelta = size;
            var txt = obj.AddComponent<Text>();
            txt.font = font;
            txt.fontSize = fontSize;
            txt.color = col;
            txt.alignment = TextAnchor.MiddleCenter;
            return txt;
        }
    }
}
#endif
