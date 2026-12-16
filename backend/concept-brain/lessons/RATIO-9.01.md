# RATIO-9.01 · Compound proportion by the ratio method
Family: Ratio, rates, proportion, percentages (RATIO) · Level 9.1 · Hard prerequisites: RATIO-8.08 (direct proportion), RATIO-8.09 (indirect proportion) · Bands 4/5/4 · KICD-checked · Status: generated draft from RATIO-8.05-GOLD
**Why this node:** two or more quantities change at once, and each one needs its own direct or indirect decision. The famous wrong answer treats every quantity as direct. It feeds rate of work (9.02) and combined rate (9.03).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| RATIO-9.01/s1 | List every quantity that changes (old value and new value) and mark the one you want as x | stay (RATIO-9.01) | You listed every quantity that changed and marked the one you wanted. |
| RATIO-9.01/s2 | For each changing quantity ask: if it goes up, does x go up (direct) or down (indirect)? | RATIO-8.09 | You asked which way each quantity pulled x, up or down. |
| RATIO-9.01/s3 | Write its factor: direct is new ÷ old, indirect is old ÷ new | RATIO-8.08 | You wrote new over old for direct and old over new for indirect. |
| RATIO-9.01/s4 | Multiply the starting value by all the factors, cancelling before you multiply | FRAC-7.04 | You multiplied the starting value by all the factors, cancelling first. |

## I do
**Example A (plain): "6 workers pack 120 boxes in 4 days. How many days do 9 workers need to pack 360 boxes?"**
1. Changing: workers 6 → 9, boxes 120 → 360. Wanted: days (start at 4).
2. More workers: fewer days, so indirect. More boxes: more days, so direct.
3. Workers factor: old ÷ new = 6/9. Boxes factor: new ÷ old = 360/120 = 3.
4. Days = 4 × 6/9 × 3 = **8**
5. Check with worker-days: 6 × 4 = 24 worker-days for 120 boxes, so 360 boxes need 72 worker-days. 72 ÷ 9 = 8 ✓
6. ~~Days = 4 × 9/6 × 3 = 18~~ (margin note: "With the same 6 workers, 3 times the boxes takes 12 days. Adding workers must make it less than 12, not 18. Workers and days pull opposite ways.")

**Example B (hours as well): "6 men working 8 hours a day build a wall in 10 days. How many days do 4 men working 6 hours a day need?"**
1. Wanted: days (start at 10). Men 6 → 4: fewer men, more days: indirect, factor 6/4.
2. Hours 8 → 6: fewer hours, more days: indirect, factor 8/6.
3. Days = 10 × 6/4 × 8/6 = **20**
4. Check: 6 × 8 × 10 = 480 man-hours. 4 × 6 × 20 = 480 man-hours ✓

## You do (check) — typed
**"5 tractors ploughing 8 hours a day take 12 days to plough a field. How many days do 6 tractors ploughing 10 hours a day take?"** Answer: **8** (12 × 5/6 × 8/10). Accept "8" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. "8 taps fill a tank in 6 hours. How long do 12 taps take?" (s2) → more taps, fewer hours: indirect, 6 × 8/12 = **4 hours**.
2. "4 workers make 80 chairs in 5 days. How many chairs do 6 workers make in 10 days?" (s3) → chairs go up with workers and with days, both direct: 80 × 6/4 × 10/5 = **240 chairs**.
3. "9 men working 6 hours a day finish a job in 10 days. How many days do 15 men working 4 hours a day need?" (s4) → both indirect: 10 × 9/15 × 6/4 = 10 × 3/5 × 3/2 = **9 days**. (Cancel first: 9/15 = 3/5 and 6/4 = 3/2.)

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: "3 workers make 60 bricks in 2 hours. How many bricks do 6 workers make in 4 hours?" (240)
- Standard: "6 men working 8 hours a day build a wall in 12 days. How many days do 9 men working 4 hours a day need?" (16)
- Exam-style: "20 learners eat 40 kg of rice in 5 days. (a) How many kg do 30 learners eat in 5 days? [2 marks] (b) Use your answer to (a) to find how many kg 30 learners eat in 8 days. [2 marks] (c) A store holds 144 kg of rice. For how many days can 30 learners eat from it? [2 marks]" (60 kg; 96 kg; 12 days). [6 marks]

## Re-teach
- **Diagram (for "all direct" answers): two-row proportion table.** Old row and new row, with an arrow beside each quantity pointing the same way as x (direct) or the opposite way (indirect). Template: `proportionTable`.
- **Analogy (for "forgot a quantity" answers): worker-days.** Imagine a job as a pile of worker-days. 6 workers for 4 days is 24 worker-days for 120 boxes. Any new job is the same pile, scaled.
- **Other method: one-step-at-a-time.** Change one quantity, find the new value, then change the next. Slower, but each step is plain direct or indirect proportion.

## Mistake map
| ID | Wrong answer (for the tractor question) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| RATIO-9.01/m1 | 18 | treated both quantities as direct (new ÷ old for each) | s2 | RATIO-8.09 | "More tractors should finish the field sooner. Is 18 days more or less than 12?" |
| RATIO-9.01/m2 | 10 | only changed for the tractors and ignored the hours | s1 | RATIO-9.01 | "Did the hours per day change? List every quantity that changes." |
| RATIO-9.01/m3 | 9.6 | only changed for the hours and ignored the tractors | s1 | RATIO-9.01 | "6 tractors is one more than 5. Did that change the days?" |
| RATIO-9.01/m4 | 11.52 | flipped the tractors as direct but the hours as indirect | s2 | RATIO-8.09 | "Ask the same question for tractors: more of them, more days or fewer?" |
| RATIO-9.01/m5 | 12.5 | got the tractors right but treated the hours as direct | s2 | RATIO-8.09 | "Longer hours each day: does the field take more days or fewer?" |
| RATIO-9.01/m6 | 2/3 | multiplied the two factors and forgot the starting 12 days | s4 | RATIO-9.01 | "2/3 of what? The factors scale the 12 days you started with." |

## Wording variations
"How many days will ... take?", "How long will ... need?", "Working at the same rate", "Find the number of men needed", "A job takes ... if ... work ... hours a day", "wanted vs unwanted": more workers (unwanted, shortens time) paired with more boxes (wanted, lengthens time).

## Contexts
Kenya-ambitious: Imagine a county road gang, tractors ploughing a farm, a school feeding programme. World: factory machines, printing newspapers. Future/imagination: Imagine robots planting trees on a hillside.

## Word-question marks
- "How many days" → Asked.
- "6 workers", "120 boxes", "4 days" → Given amount.
- "9 workers", "360 boxes" → Given amount (the new case).
- "working 8 hours a day" → Rate.
- "at the same rate" → Condition.
- "pack", "build" → Connecting words.
- Names of places or companies → Not useful.

## Checked sums
```sums
6*4 = 24
360/120 = 3
4*6/9*3 = 8
24*3 = 72
72/9 = 8
4*9/6*3 = 18
4*9/6*3 != 8
4*3 = 12
10*6/4*8/6 = 20
6*8*10 = 480
4*6*20 = 480
12*5/6*8/10 = 8
12*6/5*10/8 = 18
12*5/6 = 10
12*8/10 = 9.6
12*6/5*8/10 = 11.52
12*5/6*10/8 = 12.5
5/6*8/10 = 2/3
12*6/5*10/8 != 8
12*5/6 != 8
12*8/10 != 8
12*6/5*8/10 != 8
12*5/6*10/8 != 8
5/6*8/10 != 8
6*8/12 = 4
80*6/4*10/5 = 240
10*9/15*6/4 = 9
9/15 = 3/5
6/4 = 3/2
10*3/5*3/2 = 9
60*2*2 = 240
12*6/9*8/4 = 16
40*30/20 = 60
60*8/5 = 96
60/5 = 12
144/12 = 12
```
