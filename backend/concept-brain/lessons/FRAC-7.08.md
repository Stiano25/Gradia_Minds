# FRAC-7.08 · Divide a fraction by a whole number
Family: Fractions (FRAC) · Level 7.08 · Hard prerequisites: FRAC-7.07 (reciprocal of a fraction) · Bands 4/5/4 · KICD-checked · Status: generated draft from FRAC-7.02-GOLD
**Why this node:** dividing by a whole number is sharing a fraction into equal parts, so each part is smaller. The famous wrong answers are "flipped the wrong fraction", "flipped both" and "did not flip". It feeds 7.09 (whole number divided by a fraction) and 7.10.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| FRAC-7.08/s1 | Write the whole number over 1 | FRAC-7.07 | You wrote the whole number over 1 so it looked like a fraction. |
| FRAC-7.08/s2 | Flip the number you divide by (the second one) and change ÷ to × | FRAC-7.07 | You flipped the second number and changed the sign to times. |
| FRAC-7.08/s3 | Multiply the tops, then multiply the bottoms | FRAC-7.05 | You multiplied the tops and then the bottoms. |
| FRAC-7.08/s4 | Simplify the answer | FRAC-7.01 | You simplified the answer by cancelling common factors. |

## I do
**Example A (plain): 3/4 ÷ 2**
1. Picture a bar showing 3/4. Share it into 2 equal parts. Each part is smaller than 3/4.
2. Write 2 as 2/1. Flip the second number: 1/2. Change ÷ to ×.
3. 3/4 × 1/2 = 3/8. So 3/4 ÷ 2 = **3/8**.
4. ~~3/4 ÷ 2 = 4/3 × 2 = 8/3~~ (margin note: "8/3 is more than 2, but sharing 3/4 into 2 parts must give less than 3/4. Flip the number you divide by, not the first one.")

**Example B (mixed number): 2 1/4 ÷ 3**
1. Turn the mixed number into an improper fraction: 2 1/4 = 9/4.
2. 9/4 ÷ 3 = 9/4 × 1/3 = 9/12.
3. Simplify: 9/12 = **3/4**.
4. Check by multiplying back: 3/4 × 3 = 9/4 = 2 1/4. It matches.

## You do (check) — typed
**5/6 ÷ 4** Answer: **5/24** (code accepts any equal form). Fractions are typed as a/b.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. 7/8 ÷ 2 (s2) → keep 7/8, flip the 2 to 1/2: 7/8 × 1/2 = **7/16**.
2. 4/5 ÷ 6 (s4) → 4/5 × 1/6 = 4/30 = **2/15**.
3. 2 1/2 ÷ 5 (s1, s4) → 2 1/2 = 5/2; 5/2 × 1/5 = 5/10 = **1/2**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 1/2 ÷ 2 (1/4), then 3/4 ÷ 3 (1/4).
- Standard: 5/6 ÷ 5 (1/6), 3/8 ÷ 6 (1/16), 1 1/2 ÷ 4 (3/8).
- Exam-style: "Wanjiru has 3/4 of a litre of milk. (a) She shares it equally into 6 cups. How much milk is in each cup? [2 marks] (b) She drinks 2 cups. How much milk does she drink? [1 mark] (c) How much milk is left? [1 mark]" (1/8 litre; 1/4 litre; 1/2 litre). [4 marks]

## Re-teach
- **Diagram (for "flipped the wrong fraction" and "did not flip" answers): area model.** A rectangle cut into 4 columns with 3 shaded (3/4). Cut across into 2 rows to share between 2; one row of the shaded part is one share. Count the small boxes: 3 out of 8. Template: `areaModelShare`.
- **Analogy (for "flipped both" answers): sharing a cake.** Imagine you have 3/4 of a cake and 2 friends share it. Each gets less than 3/4, so the answer must be smaller than the start.
- **Other method: multiply the bottom by the whole number.** 5/6 ÷ 4 = 5/(6 × 4) = 5/24. Quick, but it hides the flip, so use it once the flip is solid.

## Mistake map
| ID | Wrong answer (for 5/6 ÷ 4) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| FRAC-7.08/m1 | 24/5 | flipped the wrong fraction: 5/6 became 6/5, then × 4 | s2 | FRAC-7.07 | "24/5 is bigger than 5/6. Sharing into 4 gives less. Flip the 4, not the 5/6." |
| FRAC-7.08/m2 | 3/10 | flipped both fractions: 6/5 × 1/4 | s2 | FRAC-7.07 | "Keep 5/6 as it is. Only the number you divide by gets flipped." |
| FRAC-7.08/m3 | 10/3 | did not flip: 5/6 × 4 | s2 | FRAC-7.08 | "10/3 is more than 3, but you started with less than 1. Dividing makes it smaller." |
| FRAC-7.08/m4 | 5/4 | divided the top by 4 and forgot the bottom | s3 | FRAC-7.05 | "Each of the 6 parts also gets cut. What happens to the bottom number?" |

## Wording variations
"Divide", "Share 5/6 equally among 4", "Find 5/6 divided by 4", "Each of 4 people gets an equal part of 5/6, how much is that?", "Work out one quarter of 5/6", "Give your answer in its simplest form".

## Contexts
Kenya-ambitious (sharing 3/4 of a litre of milk into cups, cutting a 2/3 m ribbon into equal pieces), world (pizza left over, split between friends), future/imagination (a rover battery charge shared equally across 5 tools).

## Checked sums
```sums
3/4*(1/2) = 3/8
(3/4)/2 = 3/8
4/3*2 = 8/3
8/3 != 3/8
(2+1/4) = 9/4
(9/4)/3 = 3/4
9/4*(1/3) = 9/12
9/12 = 3/4
3/4*3 = (2+1/4)
5/6*(1/4) = 5/24
(5/6)/4 = 5/24
6/5*4 = 24/5
24/5 != 5/24
6/5*(1/4) = 3/10
6/20 = 3/10
3/10 != 5/24
5/6*4 = 10/3
20/6 = 10/3
10/3 != 5/24
5/4 != 5/24
7/8*(1/2) = 7/16
(7/8)/2 = 7/16
4/5*(1/6) = 4/30
4/30 = 2/15
(2+1/2) = 5/2
5/2*(1/5) = 5/10
5/10 = 1/2
(1/2)/2 = 1/4
(3/4)/3 = 1/4
(5/6)/5 = 1/6
(3/8)/6 = 1/16
((1+1/2))/4 = 3/8
(3/4)/6 = 1/8
2*(1/8) = 1/4
3/4-1/4 = 1/2
5/(6*4) = 5/24
```
