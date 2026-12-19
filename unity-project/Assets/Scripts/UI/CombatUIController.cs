using UnityEngine;
using UnityEngine.UI;
using MathIsland3D.Core;
using MathIsland3D.Combat;

namespace MathIsland3D.UI
{
    /// <summary>
    /// Binds BulletTimeCombatManager events to standard Unity UI (Canvas, Text, Button, Slider)
    /// so the project works immediately without extra TextMeshPro font setup.
    /// </summary>
    public class CombatUIController : MonoBehaviour
    {
        [Header("HUD References")]
        public Text hudStatsText;
        public Text fairyHintText;

        [Header("Combat Panel References")]
        public GameObject combatPanel;
        public Text questionText;
        public Text timerText;
        public Slider timerSlider;
        public Button[] answerButtons;

        private void Start()
        {
            var cm = BulletTimeCombatManager.Instance;
            if (cm == null) return;

            cm.OnEncounterStarted += HandleEncounterStarted;
            cm.OnTimerTick += HandleTimerTick;
            cm.OnAnswerCorrect += HandleAnswerCorrect;
            cm.OnAnswerWrong += HandleAnswerWrong;
            cm.OnEncounterEnded += HandleEncounterEnded;

            if (combatPanel != null) combatPanel.SetActive(false);
            RefreshHUD();
        }

        private void HandleEncounterStarted(MathQuestion q, float maxTime)
        {
            if (combatPanel != null) combatPanel.SetActive(true);
            if (questionText != null) questionText.text = q.questionText;
            if (timerSlider != null) timerSlider.value = 1f;
            if (timerText != null) timerText.text = $"{Mathf.CeilToInt(maxTime)}s";

            for (int i = 0; i < answerButtons.Length; i++)
            {
                if (i < q.choices.Count)
                {
                    answerButtons[i].gameObject.SetActive(true);
                    string choiceVal = q.choices[i];
                    Text btnLabel = answerButtons[i].GetComponentInChildren<Text>();
                    if (btnLabel != null) btnLabel.text = choiceVal;

                    answerButtons[i].onClick.RemoveAllListeners();
                    answerButtons[i].onClick.AddListener(() => BulletTimeCombatManager.Instance.SubmitAnswer(choiceVal));
                }
                else
                {
                    answerButtons[i].gameObject.SetActive(false);
                }
            }
        }

        private void HandleTimerTick(float rem, float max)
        {
            if (timerSlider != null) timerSlider.value = Mathf.Clamp01(rem / Mathf.Max(0.1f, max));
            if (timerText != null) timerText.text = $"{Mathf.CeilToInt(rem)}s";
        }

        private void HandleAnswerCorrect(string label, int coinsEarned)
        {
            if (fairyHintText != null) fairyHintText.text = $"✨ {label} (+{coinsEarned} 金幣)";
            RefreshHUD();
        }

        private void HandleAnswerWrong(string hint)
        {
            if (fairyHintText != null) fairyHintText.text = $"✨ 星光小精靈提示：{hint}";
            RefreshHUD();
        }

        private void HandleEncounterEnded()
        {
            if (combatPanel != null) combatPanel.SetActive(false);
            RefreshHUD();
        }

        public void RefreshHUD()
        {
            var cm = BulletTimeCombatManager.Instance;
            if (cm != null && hudStatsText != null)
            {
                hudStatsText.text = $"愛心: {cm.hearts}  |  金幣: {cm.totalCoins}  |  連擊: {cm.comboStreak}/3";
            }
        }
    }
}
