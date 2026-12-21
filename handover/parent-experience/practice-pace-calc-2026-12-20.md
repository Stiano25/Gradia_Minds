# How much practice is enough? Rounds per week (Dec 20, draft for the coordinator)

## Our own numbers (checked in the code)
- Planned Maths lessons: Grade 7 = 134, Grade 8 = 94, Grade 9 = 105 (backend/concept-brain/nodes.json, counted by grade). Average 111 a grade. Lesson files built so far: 74.
- A round = 5 questions (frontend/src/pages/learner/player/useLessonPlayer.ts:104).
- Learned = at least 5 practice answers in one sitting, estimate 0.95, 1 harder right (backend/config/mastery.js:13-17). So at least 1 round per new lesson.
- Learned to Mastered = 6 right spaced checks, gaps 2, 7, 17, 30 days (mastery.js:18-24), about 80 days. A wrong check drops a level.
- Time: 20-40 s a question, 1-2 min of teaching, so 5-8 min for a new lesson (handover/concentration-span-research.md:27). An ESTIMATE, not measured yet.
- Parent target today: 4 practice days a week (backend/config/parentWeeklyReport.js:9).

## Assumptions (ours, to be checked against real data later)
- A new lesson takes 1.5 rounds on average (some go in 1, stuck ones need 2-3).
- Each lesson needs about 6 check answers on the way to Mastered (one per check), so 6 x 111 = 666 check answers = 133 review rounds.
- A review round takes about 3 min; a new lesson with its rounds about 8 min.

## The calculation (one grade of Maths)
| | Rounds a year | Minutes a year |
|---|---|---|
| New lessons: 111 x 1.5 | 167 | 111 x 8 = 888 |
| Spaced checks: 666 / 5 | 133 | 133 x 3 = 399 |
| **Total** | **300** | **about 1,290** |

- Over 36 school weeks (Kenya 2026 calendar: 13 + 14 + 9 weeks): **8 rounds a week, about 36 min**.
- Over 48 weeks (practising in the holidays too): **6 rounds a week, about 27 min**.
- On 4 days a week: **2 rounds a day, about 10 minutes**.

## How it compares (published, all grades 3-8, US)
- Khan Academy: 30+ min a week linked to about 20% more than expected gains (effect size .36); guideline 2+ skills to proficient a week. https://blog.khanacademy.org/?p=18194 (their own report, about 350K students)
- Zearn: 3 lessons a week, about 90 min. https://about.zearn.org/using-zearn-for-impact
- DreamBox: 60-90 min a week recommended; students averaged 35-44 min and gains grew with time used. https://cepr.harvard.edu/news/harvard-researchers-probe-student-time-spent-using-dreambox-math-software
Our 27-36 min a week for Maths sits at Khan's threshold and under Zearn and DreamBox. That makes sense: our rounds are short.

## What the parent can be told (Maths only, sample)
- Pace: rounds this week against 8. Example: 3 days but only 3 rounds, about 40% of the pace a grade needs. At that rate, one grade of Maths takes 36 / (3/8) = 96 school weeks, nearly 3 school years.
- No practice for 12 days: lessons Amani learned start to slip. A check that comes back wrong moves a lesson back one level (masteryLogic.js:241). We never say when a check is due.

## Limits
- Every subject adds its own rounds; these numbers are Maths only.
- Minutes per round and rounds per lesson are estimates; measure them once real learners use the app.
- Rounds per week is not in the parent report yet. Answers store round_number, so it can be counted (a backend change, critical-area check not needed: read-only report).
