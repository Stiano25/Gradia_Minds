# RATIO-9.02 · Rate of work: workers, time and job size
Family: Ratio, rates, proportion, percentages (RATIO) · Level 9.2 · Hard prerequisites: RATIO-8.09 (indirect proportion), RATIO-9.01 (compound proportion) · Bands 4/5/4 · KICD-checked · Status: generated draft from RATIO-8.05-GOLD
**Why this node:** instead of juggling factors, find how much one worker does in one day and build every answer from that rate. The famous wrong answers are "more workers, more days" and forgetting the job size changed. It feeds combined rate of work (9.03).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| RATIO-9.02/s1 | Find the work one worker does in one day: job size ÷ (workers × days) | ROOT-long-division | You divided the job by the workers and the days. |
| RATIO-9.02/s2 | Multiply by the new number of workers: the work the group does in one day | ROOT-multiplication-facts | You multiplied one worker's day by the size of the new group. |
| RATIO-9.02/s3 | Divide the work still to do by the group's work per day to get the days | stay (RATIO-9.02) | You divided the work left by the group's work per day. |
| RATIO-9.02/s4 | Check: workers × days × one-worker rate gives back the job size | RATIO-9.01 | You checked the workers, days and rate multiplied back to the job. |

## I do
**Example A (plain): "3 workers plant 180 trees in 4 days. How many days do 6 workers need to plant 360 trees?"**
1. One worker in one day: 180 ÷ (3 × 4) = 15 trees
2. 6 workers in one day: 6 × 15 = 90 trees
3. Days: 360 ÷ 90 = **4**
4. Check: 6 workers × 4 days × 15 trees = 360 ✓
5. ~~Days = 360 × 90 = 32 400~~ (margin note: "32 400 days is about 90 years to plant 360 trees. Days = trees ÷ trees per day, so divide.")

**Example B (some workers leave): "12 workers can build a 900 m road in 15 days. After 5 days, 6 workers leave. How many more days do the other workers need?"**
1. One worker in one day: 900 ÷ (12 × 15) = 5 m
2. Done in the first 5 days: 12 × 5 × 5 = 300 m. Still to do: 900 − 300 = 600 m.
3. 6 workers in one day: 6 × 5 = 30 m
4. Days: 600 ÷ 30 = **20 more days**
5. Check: 6 × 20 × 5 = 600 m ✓

## You do (check) — typed
**"5 workers dig 300 m of trench in 4 days. How many days do 8 workers need to dig 960 m?"** Answer: **8** (one worker, one day: 15 m; 8 workers: 120 m a day; 960 ÷ 120). Accept "8" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. "4 workers weed a farm in 6 days. How many days do 3 workers need?" (s1, s3) → count the job as 24 worker-days (4 × 6); 24 ÷ 3 = **8 days**.
2. "2 pumps lift 400 litres in 5 hours. How many litres do 5 pumps lift in 4 hours?" (s1, s2) → one pump, one hour: 400 ÷ (2 × 5) = 40; 5 pumps: 200 an hour; × 4 = **800 litres**.
3. "10 workers finish a job in 12 days. After 4 days, 5 more workers join. How many more days to finish?" (s3) → job 120 worker-days; 40 used; 80 left; 15 workers: 80 ÷ 15 = 16/3 = **5 1/3 days**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: "2 workers lay 60 m of pipe in 3 days. How many days do 3 workers need for 90 m?" (3)
- Standard: "8 workers build a 480 m fence in 6 days. How many days do 12 workers need for 720 m?" (6)
- Exam-style: "15 workers can harvest a farm in 12 days. (a) How many worker-days is the job? [1 mark] (b) After 4 days, 3 workers go home. How many days do the other workers still need? [3 marks] (c) The farmer wanted the whole job done in 10 days. How many workers would that need from the start? [2 marks]" (180; 120 left, 12 workers: 10 days; 18 workers). [6 marks]

## Re-teach
- **Diagram (for "multiplied instead of divided" answers): bar of the whole job.** One long bar for the job, cut into equal blocks of "group per day". Count the blocks: that is the days. Template: `barModel`.
- **Analogy (for "more workers, more days" answers): sharing a pile of bricks.** Imagine 5 friends carrying bricks. When 8 friends carry, the pile is finished sooner, not later.
- **Other method: compound proportion.** Use the factors from RATIO-9.01 on the starting 4 days. Same answer, more flipping.

## Mistake map
| ID | Wrong answer (for the trench question) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| RATIO-9.02/m1 | 64 | divided 960 by the one-worker rate (15), skipping the 8 workers | s2 | ROOT-multiplication-facts | "15 m is what ONE worker does. You have 8 workers. How much do they dig in a day?" |
| RATIO-9.02/m2 | 2 | worked out the rate using only the workers, not the days (300 ÷ 5 = 60) | s1 | ROOT-long-division | "Does 300 m take one day? Divide by the workers AND the days." |
| RATIO-9.02/m3 | 2.5 | used worker-days (5 × 4) ÷ 8 and ignored that the job is now 960 m | s3 | RATIO-9.01 | "The trench is longer now. Did your answer use 960?" |
| RATIO-9.02/m4 | 120 | stopped at the group's work per day | s3 | RATIO-9.02 | "120 m is how much they dig in ONE day. How many days for 960 m?" |
| RATIO-9.02/m5 | 1/8 | divided the other way round: 120 ÷ 960 | s3 | RATIO-9.02 | "Less than 1 day for 960 m when they dig 120 a day? Days = job ÷ per day." |
| RATIO-9.02/m6 | 12.8 | scaled the 4 days by the job only (960 ÷ 300) and ignored the extra workers | s2 | RATIO-9.01 | "Eight workers dig faster than five. Did your answer use the 8?" |

## Wording variations
"How long will ... take?", "How many more days are needed?", "After ... days some workers leave", "Some workers join", "Find the number of workers needed to finish in ... days", "work at the same rate", "the job is completed", wanted vs unwanted: more workers (shortens the time) paired with a bigger job (lengthens it).

## Contexts
Kenya-ambitious: Imagine workers building a road, harvesting a tea estate, digging a trench for a water pipe. World: factory machines, printing books. Future/imagination: Imagine drones planting trees.

## Word-question marks
- "How many days" → Asked.
- "5 workers", "300 m", "4 days", "960 m" → Given amount.
- "dig 300 m in 4 days" → Rate.
- "at the same rate" → Condition.
- "need to dig" → Connecting words.
- Names of places → Not useful.

## Checked sums
```sums
180/(3*4) = 15
6*15 = 90
360/90 = 4
6*4*15 = 360
360*90 = 32400
360*90 != 4
900/(12*15) = 5
12*5*5 = 300
900-300 = 600
6*5 = 30
600/30 = 20
6*20*5 = 600
300/(5*4) = 15
8*15 = 120
960/120 = 8
300/5 = 60
8*60 = 480
960/480 = 2
960/15 = 64
5*4/8 = 2.5
4*960/300 = 12.8
120/960 = 1/8
960/15 != 8
960/480 != 8
5*4/8 != 8
120 != 8
120/960 != 8
4*960/300 != 8
4*6 = 24
24/3 = 8
400/(2*5) = 40
5*40 = 200
200*4 = 800
10*12 = 120
10*4 = 40
120-40 = 80
10+5 = 15
80/15 = 16/3
60/(2*3) = 10
90/(3*10) = 3
480/(8*6) = 10
720/(12*10) = 6
15*12 = 180
15*4 = 60
180-60 = 120
15-3 = 12
120/12 = 10
180/10 = 18
```
