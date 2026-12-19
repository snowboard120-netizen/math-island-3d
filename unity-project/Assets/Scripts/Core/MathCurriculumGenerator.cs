using System;
using System.Collections.Generic;
using UnityEngine;

namespace MathIsland3D.Core
{
    public enum MathTopic
    {
        All, AddSub, MulDivRemainder, Fractions, PerimeterArea,
        MixedOps, Factors, Decimals, Algebra, Percentage, Average, Speed
    }

    [Serializable]
    public class MathQuestion
    {
        public int grade;
        public MathTopic topic;
        public string questionText;
        public string correctAnswer;
        public string fairyHint;
        public List<string> choices = new List<string>();
    }

    public class MathCurriculumGenerator : MonoBehaviour
    {
        public static MathCurriculumGenerator Instance { get; private set; }

        [Range(2, 6)]
        public int currentGrade = 3;
        public MathTopic selectedTopic = MathTopic.All;

        // Wrong-question spellbook queue for automatic review
        public List<MathQuestion> wrongQuestionBank = new List<MathQuestion>();

        private void Awake()
        {
            if (Instance == null) Instance = this;
            else Destroy(gameObject);
        }

        /// <summary>
        /// Bullet Time duration scales by grade: P2=30s, P3=28s, P4=26s, P5=24s, P6=22s.
        /// </summary>
        public float GetBulletTimeSeconds()
        {
            return Mathf.Max(16f, 30f - (currentGrade - 2) * 2f);
        }

        public MathQuestion GenerateQuestion(bool isSimplePadPuzzle = false)
        {
            var q = new MathQuestion { grade = currentGrade };

            if (isSimplePadPuzzle)
            {
                int a = UnityEngine.Random.Range(10, 20 + currentGrade * 8);
                int b = UnityEngine.Random.Range(6, 15 + currentGrade * 4);
                q.topic = MathTopic.AddSub;
                q.questionText = $"{a} + ? = {a + b}";
                q.correctAnswer = b.ToString();
                q.fairyHint = $"試下用 {a + b} 減去 {a}，就搵到答案！";
                q.choices = BuildNumericChoices(b, 3, 8);
                return q;
            }

            switch (currentGrade)
            {
                case 2: GenerateP2(q); break;
                case 3: GenerateP3(q); break;
                case 4: GenerateP4(q); break;
                case 5: GenerateP5(q); break;
                default: GenerateP6(q); break;
            }
            return q;
        }

        private void GenerateP2(MathQuestion q)
        {
            int a = UnityEngine.Random.Range(12, 48);
            int b = UnityEngine.Random.Range(6, 30);
            q.topic = MathTopic.AddSub;
            q.questionText = $"{a} + {b} = ?";
            q.correctAnswer = (a + b).ToString();
            q.fairyHint = $"先加個位 {a % 10} + {b % 10}，記得進位呀！";
            q.choices = BuildNumericChoices(a + b, 4, 10);
        }

        private void GenerateP3(MathQuestion q)
        {
            if (UnityEngine.Random.value < 0.5f)
            {
                int divisor = UnityEngine.Random.Range(3, 9);
                int quotient = UnityEngine.Random.Range(4, 10);
                int rem = UnityEngine.Random.Range(1, divisor);
                int total = divisor * quotient + rem;
                q.topic = MathTopic.MulDivRemainder;
                q.questionText = $"{total} ÷ {divisor} = {quotient} ⋯ 餘數 ?";
                q.correctAnswer = rem.ToString();
                q.fairyHint = $"{divisor} × {quotient} = {divisor * quotient}，再用 {total} 減去佢！";
                q.choices = BuildNumericChoices(rem, 4, 4);
            }
            else
            {
                int w = UnityEngine.Random.Range(4, 12);
                int h = UnityEngine.Random.Range(3, 9);
                int perim = (w + h) * 2;
                q.topic = MathTopic.PerimeterArea;
                q.questionText = $"長 {w}cm、闊 {h}cm 的長方形周界是多少 cm？";
                q.correctAnswer = perim.ToString();
                q.fairyHint = $"周界 = ({w} + {h}) × 2！";
                q.choices = BuildNumericChoices(perim, 4, 8);
            }
        }

        private void GenerateP4(MathQuestion q)
        {
            int a = UnityEngine.Random.Range(4, 12);
            int b = UnityEngine.Random.Range(3, 9);
            int c = UnityEngine.Random.Range(2, 7);
            int ans = a + b * c;
            q.topic = MathTopic.MixedOps;
            q.questionText = $"{a} + {b} × {c} = ?";
            q.correctAnswer = ans.ToString();
            q.fairyHint = $"記住先乘除後加減！先計 {b} × {c} = {b * c}！";
            q.choices = BuildNumericChoices(ans, 4, 12);
        }

        private void GenerateP5(MathQuestion q)
        {
            int k = UnityEngine.Random.Range(2, 7);
            int x = UnityEngine.Random.Range(3, 11);
            int add = UnityEngine.Random.Range(4, 16);
            int tot = k * x + add;
            q.topic = MathTopic.Algebra;
            q.questionText = $"{k}x + {add} = {tot}，x = ?";
            q.correctAnswer = x.ToString();
            q.fairyHint = $"先計算 {tot} - {add} = {tot - add}，再除以 {k}！";
            q.choices = BuildNumericChoices(x, 4, 5);
        }

        private void GenerateP6(MathQuestion q)
        {
            int price = UnityEngine.Random.Range(4, 13) * 20;
            int[] discs = { 8, 7, 9, 5 };
            int disc = discs[UnityEngine.Random.Range(0, discs.Length)];
            int ans = price * disc / 10;
            q.topic = MathTopic.Percentage;
            q.questionText = $"魔法藥水原價 ${price}，{disc} 折後售幾元？";
            q.correctAnswer = ans.ToString();
            q.fairyHint = $"{disc} 折即係原價 × {disc * 10}%！";
            q.choices = BuildNumericChoices(ans, 4, 20);
        }

        public void RecordWrongQuestion(MathQuestion q)
        {
            if (!wrongQuestionBank.Exists(w => w.questionText == q.questionText))
            {
                wrongQuestionBank.Insert(0, q);
                if (wrongQuestionBank.Count > 20) wrongQuestionBank.RemoveAt(wrongQuestionBank.Count - 1);
            }
        }

        private List<string> BuildNumericChoices(int ans, int count, int spread)
        {
            var set = new HashSet<int> { ans };
            int[] offsets = { 1, -1, 2, -2, 10, -10 };
            foreach (int off in offsets)
            {
                if (set.Count >= count) break;
                if (ans + off > 0) set.Add(ans + off);
            }
            while (set.Count < count)
            {
                int cand = Mathf.Max(1, ans + UnityEngine.Random.Range(-spread, spread + 1));
                set.Add(cand);
            }
            var list = new List<string>();
            foreach (int v in set) list.Add(v.ToString());
            for (int i = list.Count - 1; i > 0; i--)
            {
                int j = UnityEngine.Random.Range(0, i + 1);
                (list[i], list[j]) = (list[j], list[i]);
            }
            return list;
        }
    }
}
