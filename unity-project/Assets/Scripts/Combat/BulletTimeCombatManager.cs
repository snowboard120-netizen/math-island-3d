using System;
using UnityEngine;
using MathIsland3D.Core;

namespace MathIsland3D.Combat
{
    public class BulletTimeCombatManager : MonoBehaviour
    {
        public static BulletTimeCombatManager Instance { get; private set; }

        [Header("Bullet Time Settings")]
        public float bulletTimeScale = 0.22f;
        public Transform wandTip;
        public GameObject magicOrbPrefab;
        public ParticleSystem starlightUltimateVfx;

        [Header("Runtime State")]
        public int comboStreak = 0;
        public int totalCoins = 30;
        public int hearts = 3;

        public event Action<MathQuestion, float> OnEncounterStarted;
        public event Action<float, float> OnTimerTick;
        public event Action<string, int> OnAnswerCorrect;
        public event Action<string> OnAnswerWrong;
        public event Action OnEncounterEnded;

        private MathQuestion activeQuestion;
        private Transform activeTarget;
        private Action onTargetDefeated;
        private float maxTime;
        private float remainingTime;
        private bool inCombat;

        private void Awake()
        {
            if (Instance == null) Instance = this;
            else Destroy(gameObject);
        }

        public void StartEncounter(Transform target, MathQuestion question, Action onSuccess)
        {
            if (inCombat) return;
            inCombat = true;
            activeTarget = target;
            activeQuestion = question;
            onTargetDefeated = onSuccess;

            maxTime = MathCurriculumGenerator.Instance.GetBulletTimeSeconds();
            remainingTime = maxTime;
            Time.timeScale = bulletTimeScale;

            OnEncounterStarted?.Invoke(question, maxTime);
        }

        private void Update()
        {
            if (!inCombat) return;
            // Use unscaledDeltaTime so countdown runs smoothly during Bullet-Time
            remainingTime -= Time.unscaledDeltaTime;
            OnTimerTick?.Invoke(remainingTime, maxTime);

            if (remainingTime <= 0f)
            {
                // Zero-frustration timeout: show fairy hint and reset timer
                OnAnswerWrong?.Invoke("時間到囉！唔緊要，" + activeQuestion.fairyHint);
                remainingTime = maxTime;
            }
        }

        public void SubmitAnswer(string chosen)
        {
            if (!inCombat) return;

            if (chosen == activeQuestion.correctAnswer)
            {
                comboStreak++;
                float ratio = remainingTime / maxTime;
                int bonus = (ratio >= 0.65f) ? 20 : (ratio >= 0.35f ? 10 : 0);
                string label = (ratio >= 0.65f) ? "⚡ 閃電施法！" : (ratio >= 0.35f ? "✨ 精準施法！" : "💥 魔法命中！");

                bool isUltimate = comboStreak >= 3;
                if (isUltimate)
                {
                    comboStreak = 0;
                    bonus += 15;
                    label = "🌟 星辰流星雨大招！";
                    if (starlightUltimateVfx != null) starlightUltimateVfx.Play();
                }

                totalCoins += 10 + bonus;
                SpawnMagicOrb();
                OnAnswerCorrect?.Invoke(label, 10 + bonus);

                EndEncounter();
                onTargetDefeated?.Invoke();
            }
            else
            {
                comboStreak = 0;
                MathCurriculumGenerator.Instance.RecordWrongQuestion(activeQuestion);
                if (hearts > 1) hearts--; // Never Game Over: Starlight Shield protects final heart!
                remainingTime = Mathf.Min(maxTime, remainingTime + 5f);
                OnAnswerWrong?.Invoke(activeQuestion.fairyHint);
            }
        }

        private void SpawnMagicOrb()
        {
            if (magicOrbPrefab != null && wandTip != null && activeTarget != null)
            {
                GameObject orb = Instantiate(magicOrbPrefab, wandTip.position, Quaternion.identity);
                Destroy(orb, 1.5f);
            }
        }

        public void EndEncounter()
        {
            inCombat = false;
            Time.timeScale = 1.0f;
            OnEncounterEnded?.Invoke();
        }
    }
}
