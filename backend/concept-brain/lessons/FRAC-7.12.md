# FRAC-7.12 · Fraction sequences
Family: Fractions (FRAC) · Level 7.12 · Hard prerequisites: FRAC-7.02 (add fractions), FRAC-7.03 (subtract fractions) · Bands 4/5/4 · KICD-checked · Status: generated draft from FRAC-7.02-GOLD
**Why this node:** the pattern is the same as a whole-number sequence, but the common difference is a fraction, so every step needs a common denominator. The famous wrong answers are subtracting tops and bottoms separately and adding the first term instead of the difference. It feeds nth-term work in algebra.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| FRAC-7.12/s1 | Find the common difference: later term minus earlier term | FRAC-7.03 | You found the jump by taking the earlier term from the later one. |
| FRAC-7.12/s2 | Check the same difference works for the next pair | stay (FRAC-7.12) | You checked the same jump worked on the next pair. |
| FRAC-7.12/s3 | Add the difference to the last term (subtract it if the terms go down) | FRAC-7.02 | You added the jump to the last term to get the next one. |
| FRAC-7.12/s4 | Simplify; turn improper into mixed | ROOT-mixed-numbers-to-improper-fractions | You simplified the term, or wrote it as a mixed number. |

## I do
**Example A (plain): Find the common difference and the next term of 1/3, 5/6, 4/3, ...**
1. A sequence goes up (or down) by the same amount each time. Find it: 5/6 - 1/3. Common bottom 6: 5/6 - 2/6 = 3/6 = 1/2.
2. Check the next pair: 4/3 - 5/6 = 8/6 - 5/6 = 3/6 = 1/2. Same, so the difference is **1/2**.
3. Next term = 4/3 + 1/2 = 8/6 + 3/6 = 11/6 = **1 5/6**.
4. ~~5/6 - 1/3 = (5 - 1)/(6 - 3) = 4/3~~ (margin note: "The terms only grow a little, from 1/3 to 5/6. A difference of 4/3 would give 1/3 + 4/3 = 5/3, not 5/6. Rewrite with the same bottom first.")

**Example B (mixed numbers): Find the 6th term of 3/4, 1 1/6, 1 7/12, ...**
1. Difference: 1 1/6 - 3/4. Common bottom 12: 1 1/6 = 1 2/12 = 14/12, and 3/4 = 9/12. 14/12 - 9/12 = **5/12**.
2. Check: 1 7/12 - 1 1/6 = 7/12 - 2/12 = 5/12. Same.
3. Keep adding 5/12: 4th term 1 7/12 + 5/12 = 2. 5th term 2 + 5/12 = 2 5/12. 6th term 2 5/12 + 5/12 = 2 10/12 = **2 5/6**.
4. Shortcut check: 6th term = first term + 5 steps of 5/12 = 3/4 + 25/12 = 9/12 + 25/12 = 34/12 = 2 5/6.

## You do (check) — typed
**Find the 4th term of the sequence 1/2, 5/6, 7/6, ...** Answer: **3/2 or 1 1/2** (difference 1/3; 7/6 + 1/3 = 7/6 + 2/6 = 9/6). The code accepts any equal form.
- Right with no help → skip to You do rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. Next term of 2/5, 7/10, 1, ... (s1) → 7/10 - 2/5 = 7/10 - 4/10 = 3/10. Check 1 - 7/10 = 3/10. Next = 1 + 3/10 = **1 3/10**.
2. Next term of 2 1/2, 1 5/6, 1 1/6, ... (s3, goes down) → 2 1/2 - 1 5/6 = 2/3 and 1 5/6 - 1 1/6 = 2/3. Subtract: 1 1/6 - 2/3 = 7/6 - 4/6 = 3/6 = **1/2**.
3. First term 1/2, common difference 1/6. Find the 5th term (s3, s4) → 4 steps of 1/6 is 4/6. 1/2 + 4/6 = 3/6 + 4/6 = 7/6 = **1 1/6**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: write the next term of 1/4, 1/2, 3/4, ... (1), then of 3/5, 4/5, 1, ... (1 1/5). Same bottom throughout.
- Standard: find the next term of 1/3, 3/4, 1 1/6, ... (1 7/12), and of 3 1/2, 2 7/8, 2 1/4, ... (1 5/8).
- Exam-style: "The first three terms of a sequence are 1/2, 5/4, 2. (a) Work out the common difference. [2 marks] (b) Use your answer to (a) to find the 4th term and the 5th term. [2 marks] (c) Work out the sum of the 4th term and the 5th term. [2 marks]" (3/4; 2 3/4 and 3 1/2; 6 1/4). [6 marks]

## Re-teach
- **Diagram (for the "subtract tops and bottoms" and "no common bottom" answers): number line jumps.** Mark 1/3, 5/6 and 4/3 on a line cut into sixths. Each jump is 3 sixths. Count the jumps instead of subtracting blindly. Template: `numberLineJumps`.
- **Analogy (for "added the first term" answers): climbing steps.** Imagine a staircase where each step is the same height. To reach the next step you add one step's height, not the height of the very first step.
- **Other method: turn every term into the same bottom first.** Write 1/2, 5/6, 7/6 as 3/6, 5/6, 7/6. Now the tops 3, 5, 7 go up by 2, so the difference is 2/6 = 1/3. Quick for small bottoms.

## Mistake map
| ID | Wrong answer (for 1/2, 5/6, 7/6, ...) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| FRAC-7.12/m1 | 13/6 | subtracted tops and bottoms separately, (5-1)/(6-2) = 1, then added 1 | s1 | FRAC-7.03 | "The terms are about 1, so adding 1 jumps too far. Put 1/2 and 5/6 over the same bottom first." |
| FRAC-7.12/m2 | 5/3 | added the first term 1/2 instead of the difference | s3 | FRAC-7.12 | "You add the same jump each time. What is the jump from 1/2 to 5/6?" |
| FRAC-7.12/m3 | 35/18 | treated it as a multiplying sequence: 5/6 ÷ 1/2 = 5/3, then 7/6 × 5/3 | s1 | FRAC-7.12 | "Check: is 7/6 = 5/6 × 5/3? Look at what is added each time, not multiplied." |
| FRAC-7.12/m4 | 5/6 | subtracted the difference instead of adding (went backwards) | s3 | FRAC-7.12 | "The terms are going up. Should the 4th term be smaller than 7/6?" |
| FRAC-7.12/m5 | 11/6 | found the difference as 4/6 = 2/3 (subtracted the tops, forgot to rewrite 1/2 as 3/6) | s1 | FRAC-7.03 | "1/2 is not 1/6. How many sixths is 1/2?" |

## Wording variations
"Find the next term", "Write down the 4th term", "Find the common difference", "The terms increase by the same amount; find ...", "Continue the sequence", "Hence find the sum of the 4th and 5th terms".

## Contexts
Kenya-ambitious (Imagine a maize shoot growing the same fraction of a metre each week, or a water tank filling in equal fractions), world (stacking shelves, a bus climbing a hill in equal stages), future (Imagine a rover battery dropping by the same fraction every hour).

## Checked sums
```sums
5/6-1/3 = 1/2
4/3-5/6 = 1/2
4/3+1/2 = 11/6
11/6 = (1+5/6)
(5-1)/(6-3) = 4/3
4/3 != 1/2
1/3+4/3 = 5/3
5/3 != 5/6
(1+1/6)-3/4 = 5/12
(1+7/12)-(1+1/6) = 5/12
(1+7/12)+5/12 = 2
2+5/12 = (2+5/12)
(2+5/12)+5/12 = (2+5/6)
3/4+5*(5/12) = (2+5/6)
5/6-1/2 = 1/3
7/6-5/6 = 1/3
7/6+1/3 = 3/2
3/2 = (1+1/2)
3/2 != 13/6
(5-1)/(6-2) = 1
7/6+1 = 13/6
7/6+1/2 = 5/3
5/3 != 3/2
(5/6)/(1/2) = 5/3
7/6*(5/3) = 35/18
35/18 != 3/2
7/6-1/3 = 5/6
5/6 != 3/2
(5-1)/6 = 2/3
7/6+2/3 = 11/6
11/6 != 3/2
7/10-2/5 = 3/10
1-7/10 = 3/10
1+3/10 = (1+3/10)
(2+1/2)-(1+5/6) = 2/3
(1+5/6)-(1+1/6) = 2/3
(1+1/6)-2/3 = 1/2
1/2+4*(1/6) = (1+1/6)
1/4+3*(1/4) = 1
3/5+3*(1/5) = (1+1/5)
3/4-1/3 = 5/12
(1+1/6)-3/4 = 5/12
(1+1/6)+5/12 = (1+7/12)
(3+1/2)-(2+7/8) = 5/8
(2+7/8)-(2+1/4) = 5/8
(2+1/4)-5/8 = (1+5/8)
5/4-1/2 = 3/4
2-5/4 = 3/4
2+3/4 = (2+3/4)
(2+3/4)+3/4 = (3+1/2)
(2+3/4)+(3+1/2) = (6+1/4)
```
