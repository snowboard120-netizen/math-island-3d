using System;
using UnityEngine;

namespace MathIsland3D.MiniGames
{
    /// <summary>
    /// 3D Non-Math Mini-Game: Starlight Sprint!
    /// Players have 25 seconds to run and jump across the 3D island to collect 8 floating stars.
    /// </summary>
    public class StarlightSprintManager : MonoBehaviour
    {
        public GameObject[] sprintStars;
        public float durationSeconds = 25f;
        public float collectRadius = 1.4f;
        public Transform playerTransform;

        public event Action<int, int, float> OnSprintUpdated;
        public event Action<bool, int> OnSprintFinished;

        private bool active;
        private float timeLeft;
        private int collected;

        public void StartSprint()
        {
            active = true;
            timeLeft = durationSeconds;
            collected = 0;
            foreach (var s in sprintStars) if (s != null) s.SetActive(true);
        }

        private void Update()
        {
            if (!active || playerTransform == null) return;

            timeLeft -= Time.deltaTime;
            foreach (var s in sprintStars)
            {
                if (s != null && s.activeSelf)
                {
                    s.transform.Rotate(0f, 120f * Time.deltaTime, 0f);
                    if (Vector3.Distance(playerTransform.position, s.transform.position) < collectRadius)
                    {
                        s.SetActive(false);
                        collected++;
                    }
                }
            }

            OnSprintUpdated?.Invoke(collected, sprintStars.Length, Mathf.Max(0f, timeLeft));

            if (collected >= sprintStars.Length)
            {
                active = false;
                OnSprintFinished?.Invoke(true, 35);
            }
            else if (timeLeft <= 0f)
            {
                active = false;
                foreach (var s in sprintStars) if (s != null) s.SetActive(false);
                OnSprintFinished?.Invoke(false, collected * 3);
            }
        }
    }
}
