# FRAC-7.11 · Divide mixed numbers
Family: Fractions (FRAC) · Level 7.11 · Hard prerequisites: FRAC-7.06 (multiply mixed numbers), FRAC-7.10 (divide a fraction by a fraction) · Bands 4/5/4 · KICD-checked · Status: generated draft from FRAC-7.02-GOLD
**Why this node:** mixed numbers must become improper fractions before dividing, then the 7.10 rule runs as normal. The famous wrong answers are dividing the wholes and the fractions separately, and "did not flip". It feeds combined operations with mixed numbers (8.3).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| FRAC-7.11/s1 | Turn every mixed number (and whole number) into an improper fraction | ROOT-mixed-numbers-to-improper-fractions | You turned every mixed number and whole number into an improper fraction. |
| FRAC-7.11/s2 | Keep the first, flip the second, change ÷ to × | FRAC-7.10 | You kept the first, flipped the second and changed ÷ to ×. |
| FRAC-7.11/s3 | Cancel, then multiply the tops and the bottoms | FRAC-7.06 | You cancelled first, then multiplied the tops and the bottoms. |
| FRAC-7.11/s4 | Simplify; turn the answer back into a mixed number | FRAC-7.01 | You simplified and turned the answer back into a mixed number. |

## I do
**Example A (plain): 1 1/2 ÷ 3/4**
1. Turn the mixed number into a fraction: 1 1/2 = 3/2.
2. Keep 3/2, flip 3/4 to 4/3, change ÷ to ×: 3/2 × 4/3 = 12/6.
3. 12/6 = **2**.
4. ~~1 1/2 ÷ 3/4 = 3/2 × 3/4 = 9/8 = 1 1/8~~ (margin note: "Two lots of 3/4 make 3/4 + 3/4 = 1 1/2, so 3/4 fits into 1 1/2 twice. The answer must be 2, not 1 1/8. Flip the second fraction.")

**Example B (two mixed numbers): 2 1/4 ÷ 1 1/2**
1. 2 1/4 = 9/4 and 1 1/2 = 3/2.
2. 9/4 ÷ 3/2 = 9/4 × 2/3 = 18/12.
3. 18/12 = 3/2 = **1 1/2**.
4. Check: 1 1/2 × 1 1/2 = 3/2 × 3/2 = 9/4 = 2 1/4. It matches.

## You do (check) — typed
**2 1/3 ÷ 1 3/4** Answer: **4/3 or 1 1/3** (code accepts any equal form). Mixed numbers are typed like 1 1/3, fractions as a/b.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. 3 1/3 ÷ 5 (s1) → 3 1/3 = 10/3, and 5 stays a whole number to flip: 10/3 × 1/5 = 10/15 = **2/3**.
2. 1 1/5 ÷ 2/5 (s3) → 6/5 × 5/2, cancel the 5s: 6/2 = 30/10 = **3**.
3. 3 3/4 ÷ 2 1/2 (s3, s4) → 15/4 × 2/5 = 30/20 = 3/2 = **1 1/2**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 1 1/2 ÷ 1/2 (3), 1 1/2 ÷ 3 (1/2).
- Standard: 2 1/2 ÷ 3/4 (3 1/3), 5 1/4 ÷ 1 1/2 (3 1/2).
- Exam-style: "A jug holds 4 1/2 litres of juice. Each cup holds 3/4 litre. (a) Write 4 1/2 as an improper fraction. [1 mark] (b) Use your answer to (a) to work out how many cups can be filled. [2 marks] (c) Imagine each cup is sold for KSh 20. How much money is that for all the cups in (b)? [1 mark]" (9/2; 6 cups; KSh 120). [4 marks]

## Re-teach
- **Diagram (for "separate wholes and fractions" answers): area model, all pieces the same size.** Draw 2 1/3 as 7 thirds and 1 3/4 as 7 quarters, both cut into twelfths (28 twelfths and 21 twelfths). Count how many 21s fit into 28. Template: `areaModelHowManyFit`.
- **Analogy (for "did not flip" answers): how many fit.** Imagine 1 3/4 m pieces cut from a 2 1/3 m rod. One piece fits, with a bit left over, so the answer must be a little more than 1.
- **Other method: common denominator.** 28/12 ÷ 21/12 = 28 ÷ 21 = 4/3. Works every time, but it makes bigger numbers than flipping.

## Mistake map
| ID | Wrong answer (for 2 1/3 ÷ 1 3/4) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| FRAC-7.11/m1 | (2+4/9) | divided the wholes (2 ÷ 1) and the fractions (1/3 ÷ 3/4) separately | s1 | ROOT-mixed-numbers-to-improper-fractions | "1 3/4 goes into 2 1/3 about once, not twice. Turn both into improper fractions first." |
| FRAC-7.11/m2 | (4+1/12) | did not flip: 7/3 × 7/4 = 49/12 | s2 | FRAC-7.10 | "49/12 is more than 4, but 2 1/3 is only a bit more than 1 3/4. Flip the second fraction." |
| FRAC-7.11/m3 | 3/4 | flipped the wrong fraction: 3/7 × 7/4 | s2 | FRAC-7.10 | "3/4 is smaller than 1, but 2 1/3 is bigger than 1 3/4. Keep the first fraction." |
| FRAC-7.11/m4 | 12/49 | flipped both: 3/7 × 4/7 | s2 | FRAC-7.10 | "12/49 is far less than 1. Flip only the second fraction." |

## Wording variations
"Divide", "Work out", "How many pieces of 1 3/4 are in 2 1/3?", "Share 4 1/2 litres into cups of 3/4 litre", "Find the number of ... that can be filled", "Give your answer as a mixed number", "Simplify".

## Contexts
Kenya-ambitious (cups from a jug of juice, lengths of fencing wire cut from a roll), world (bus trips needed to cover a distance), future/imagination (hours of rover power divided into equal work shifts).

## Checked sums
```sums
(1+1/2) = 3/2
(3/2)/(3/4) = 2
(3/2)*(4/3) = 12/6
12/6 = 2
(3/2)*(3/4) = 9/8
9/8 = (1+1/8)
9/8 != 2
3/4+3/4 = (1+1/2)
(2+1/4) = 9/4
(9/4)/(3/2) = 3/2
(9/4)*(2/3) = 18/12
18/12 = 3/2
3/2 = (1+1/2)
(3/2)*(3/2) = 9/4
(2+1/3) = 7/3
(1+3/4) = 7/4
(7/3)/(7/4) = 4/3
(7/3)*(4/7) = 28/21
28/21 = 4/3
4/3 = (1+1/3)
2/1 = 2
(1/3)/(3/4) = 4/9
(2+4/9) != (1+1/3)
(7/3)*(7/4) = 49/12
49/12 = (4+1/12)
(4+1/12) != (1+1/3)
(3/7)*(7/4) = 21/28
21/28 = 3/4
3/4 != 4/3
(3/7)*(4/7) = 12/49
12/49 != 4/3
(7/3)/(7/4) = (28/12)/(21/12)
28/12 = 7/3
21/12 = 7/4
(28/12)/(21/12) = 4/3
(3+1/3) = 10/3
(10/3)/5 = 2/3
(10/3)*(1/5) = 10/15
10/15 = 2/3
(1+1/5) = 6/5
(6/5)/(2/5) = 3
(6/5)*(5/2) = 30/10
30/10 = 3
(3+3/4) = 15/4
(2+1/2) = 5/2
(15/4)/(5/2) = 3/2
(15/4)*(2/5) = 30/20
30/20 = 3/2
((1+1/2))/(1/2) = 3
((1+1/2))/3 = 1/2
((2+1/2))/(3/4) = 10/3
(5/2)*(4/3) = 20/6
20/6 = 10/3
10/3 = (3+1/3)
(5+1/4) = 21/4
(21/4)/(3/2) = 7/2
(21/4)*(2/3) = 42/12
42/12 = 7/2
7/2 = (3+1/2)
(4+1/2) = 9/2
(9/2)/(3/4) = 6
(9/2)*(4/3) = 36/6
36/6 = 6
6*20 = 120
```
