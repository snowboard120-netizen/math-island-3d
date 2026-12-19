using UnityEngine;
using MathIsland3D.Core;
using MathIsland3D.Combat;

namespace MathIsland3D.Puzzles
{
    /// <summary>
    /// Chapter 4: Starlight Sunken Temple — Twin Coral Crystal Locks that unlock
    /// both the Crystal Causeway and the Moving Floating Jellyfish Platform.
    /// </summary>
    public class TwinCoralLockAndBridge : MonoBehaviour
    {
        public Renderer leftCrystalRenderer;
        public Renderer rightCrystalRenderer;
        public Color unlockedColor = new Color(0.35f, 0.98f, 0.65f);

        public Transform[] bridgeSlabs;
        public MovingJellyfishPlatform jellyfishPlatform;

        private bool leftUnlocked;
        private bool rightUnlocked;
        private bool bridgeActive;
        private float animT;

        public void InteractWithLock(bool isLeft)
        {
            if ((isLeft && leftUnlocked) || (!isLeft && rightUnlocked)) return;
            var q = MathCurriculumGenerator.Instance.GenerateQuestion(false);
            BulletTimeCombatManager.Instance.StartEncounter(transform, q, () =>
            {
                if (isLeft)
                {
                    leftUnlocked = true;
                    if (leftCrystalRenderer) leftCrystalRenderer.material.SetColor("_EmissionColor", unlockedColor * 2f);
                }
                else
                {
                    rightUnlocked = true;
                    if (rightCrystalRenderer) rightCrystalRenderer.material.SetColor("_EmissionColor", unlockedColor * 2f);
                }

                if (leftUnlocked && rightUnlocked)
                {
                    bridgeActive = true;
                    if (jellyfishPlatform != null) jellyfishPlatform.isActive = true;
                }
            });
        }

        private void Update()
        {
            if (!bridgeActive || animT >= 1f) return;
            animT = Mathf.Min(1f, animT + Time.deltaTime * 0.65f);
            for (int i = 0; i < bridgeSlabs.Length; i++)
            {
                if (bridgeSlabs[i] == null) continue;
                Vector3 pos = bridgeSlabs[i].localPosition;
                pos.y = Mathf.Lerp(-3.0f, 0f, Mathf.SmoothStep(0f, 1f, animT));
                bridgeSlabs[i].localPosition = pos;
            }
        }
    }

    /// <summary>
    /// Tag this GameObject as "MovingPlatform" so ApprenticeMageController smoothly rides it!
    /// </summary>
    public class MovingJellyfishPlatform : MonoBehaviour
    {
        public bool isActive = false;
        public Vector3 startPos = new Vector3(0, 0.2f, -11.5f);
        public Vector3 endPos = new Vector3(0, 0.2f, -21.0f);
        public float speed = 0.75f;
        public float lateralSway = 1.4f;

        private float t;

        private void Update()
        {
            if (!isActive) return;
            t += Time.deltaTime * speed;
            float pingPong = (Mathf.Sin(t) + 1f) * 0.5f;
            Vector3 p = Vector3.Lerp(startPos, endPos, pingPong);
            p.x += Mathf.Cos(t) * lateralSway;
            transform.position = p;
        }
    }
}
