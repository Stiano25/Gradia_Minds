# RATIO-9.03 · Combined rate of work (workers or pipes together)
Family: Ratio, rates, proportion, percentages (RATIO) · Level 9.3 · Hard prerequisites: FRAC-7.02 (add fractions and mixed numbers), RATIO-9.02 (rate of work) · Bands 4/5/4 · KICD-checked · Status: generated draft from RATIO-8.05-GOLD
**Why this node:** two workers or pipes act together, so you add their rates (fractions of the job per hour), not their times. The famous wrong answer is adding the times. A pipe that drains is a rate you subtract.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| RATIO-9.03/s1 | Turn each time into a rate: the fraction of the job done in one hour (1 ÷ time) | RATIO-9.02 | You turned each time into the share of the job done in one hour. |
| RATIO-9.03/s2 | Add the rates of those who help (subtract the rate of one that undoes the job) | FRAC-7.02 | You added the rates of those helping, and subtracted the one draining. |
| RATIO-9.03/s3 | Flip the combined rate to get the time for the whole job: 1 ÷ rate | stay (RATIO-9.03) | You flipped the combined rate to get the time for the whole job. |
| RATIO-9.03/s4 | Check: together must be quicker than the quickest one alone (slower if one drains) | stay (RATIO-9.03) | You checked together was quicker than the quickest one alone. |

## I do
**Example A (plain): "Grace can paint a wall in 3 hours. David can paint it in 6 hours. How long do they take together?"**
1. Grace: 1/3 of the wall each hour. David: 1/6 of the wall each hour.
2. Together in one hour: 1/3 + 1/6 = 2/6 + 1/6 = 3/6 = 1/2 of the wall
3. Time for the whole wall: 1 ÷ 1/2 = **2 hours**
4. Check: 2 hours is less than 3 hours, the quickest alone ✓. In 2 hours Grace does 2/3 and David 1/3, total 1 wall ✓
5. ~~3 + 6 = 9 hours~~ (margin note: "Grace alone takes 3 hours. Two people together cannot take longer than one person alone. Add what they do in an hour, not how long they take.")

**Example B (a pipe that drains): "A tap fills a tank in 4 hours. A leak empties the full tank in 12 hours. How long does the tank take to fill with the leak?"**
1. Tap: 1/4 each hour (wanted). Leak: 1/12 each hour (unwanted, so subtract).
2. Net in one hour: 1/4 − 1/12 = 3/12 − 1/12 = 2/12 = 1/6
3. Time: 1 ÷ 1/6 = **6 hours**
4. Check: 6 hours is slower than 4 hours, as it should be with a leak ✓

## You do (check) — typed
**"Pipe A fills a tank in 10 hours. Pipe B fills it in 15 hours. Both are open. How many hours does the tank take to fill?"** Answer: **6** (1/10 + 1/15 = 3/30 + 2/30 = 5/30 = 1/6). Accept "6" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. "A fills a tank in 4 hours, B in 12 hours. Together?" (s1, s2) → 1/4 + 1/12 = 3/12 + 1/12 = 4/12 = 1/3 → **3 hours**.
2. "A tap fills a tank in 6 hours. A drain empties it in 12 hours. Both open?" (s2) → subtract: 1/6 − 1/12 = 1/12 → **12 hours**.
3. "Musa weeds a farm in 6 days. Musa and Mary together take 4 days. How long would Mary take alone?" (s2, s3) → Mary's rate = 1/4 − 1/6 = 3/12 − 2/12 = 1/12 → **12 days**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: "A tap fills a tank in 6 hours, another tap in 3 hours. Together?" (2 hours)
- Standard: "Three pipes fill a tank in 10, 15 and 30 hours. All open together?" (5 hours)
- Exam-style: "Tap A fills a tank in 6 hours. Tap B fills it in 12 hours. (a) What fraction of the tank do both taps fill in 1 hour? [2 marks] (b) How long do the two taps take to fill the tank? [1 mark] (c) A drain empties the full tank in 12 hours. With both taps and the drain open, how long does the tank take to fill? [2 marks]" (1/4; 4 hours; 1/4 − 1/12 = 1/6, so 6 hours). [5 marks]

## Re-teach
- **Diagram (for "added the times" answers): one-hour strip.** A bar for the whole job, with A's slice and B's slice shaded for ONE hour. The shaded part is the combined rate. Template: `rateStrip`.
- **Analogy (for "stopped at the fraction" answers): water bottles.** Imagine one tap fills 1/10 of the tank an hour and the other 1/15. After one hour you have 1/6 of the tank. How many hours to get 6 sixths?
- **Other method: pick a job size.** Call the tank 30 litres. A fills 3 litres an hour, B fills 2 litres an hour, together 5 litres an hour. 30 ÷ 5 = 6 hours.

## Mistake map
| ID | Wrong answer (for the pipes question) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| RATIO-9.03/m1 | 25 | added the times, 10 + 15 | s1 | RATIO-9.03 | "Pipe A alone takes 10 hours. Can two pipes together take 25?" |
| RATIO-9.03/m2 | 12.5 | added the fractions as 1/10 + 1/15 = 2/25 (tops added, bottoms added) then flipped | s2 | FRAC-7.02 | "You need the same denominator first. What is the smallest number both 10 and 15 go into?" |
| RATIO-9.03/m3 | 1/6 | stopped at the share of the job and did not turn it into what was asked | s3 | RATIO-9.03 | "1/6 is the fraction filled in ONE hour. How many hours to fill the whole tank?" |
| RATIO-9.03/m4 | 30 | stopped at the common denominator | s2 | FRAC-7.02 | "30 is the denominator, not the time. Add 3/30 and 2/30 first." |
| RATIO-9.03/m5 | 5 | read 5/30 and took the top number as the answer | s3 | RATIO-9.03 | "5/30 of the tank in one hour is slow. Is the tank full in 5 hours?" |

## Wording variations
"How long do they take together?", "Both pipes are open", "working together", "the tank is filled", "a leak/drain empties it", "How long would the second person take alone?", "Express as a fraction of the job done in one hour", wanted vs unwanted: the filling pipe (wanted, add) and the leak (unwanted, subtract).

## Contexts
Kenya-ambitious: Imagine two water tanks being filled at a school, two people harvesting a shamba, two taps filling a borehole tank. World: two printers copying a book, two pumps in a swimming pool. Future/imagination: Imagine two robots cleaning a space station.

## Word-question marks
- "How long ... together" → Asked.
- "fills a tank in 10 hours", "in 15 hours" → Rate.
- "tank", "wall", "farm" → Total or whole (the job, counted as 1).
- "Both are open", "together" → Condition.
- "A leak empties the tank" → Condition (subtract its rate).
- Names of people and places → Not useful.

## Checked sums
```sums
1/3+1/6 = 1/2
1/3+1/6 = 3/6
1/(1/2) = 2
2/3+2/6 = 1
3+6 = 9
3+6 != 2
1/4-1/12 = 1/6
1/(1/6) = 6
1/10+1/15 = 1/6
1/10+1/15 = 5/30
3/30+2/30 = 5/30
1/(1/6) = 6
1/10+1/15 != 25
10+15 = 25
25 != 6
(1+1)/(10+15) = 2/25
1/(2/25) = 25/2
25/2 = 12.5
12.5 != 6
1/6 != 6
lcm(10,15) = 30
30 != 6
5/30 = 1/6
5 != 6
1/4+1/12 = 1/3
1/(1/3) = 3
1/6-1/12 = 1/12
1/(1/12) = 12
1/4-1/6 = 1/12
1/(1/12) = 12
1/6+1/12 = 1/4
1/(1/4) = 4
1/6+1/3 = 1/2
1/10+1/15+1/30 = 1/5
1/(1/5) = 5
30/5 = 6
```
