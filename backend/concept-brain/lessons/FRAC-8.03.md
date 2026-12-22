# FRAC-8.03 · Combined operations on fractions with brackets and mixed numbers, in real life
Family: Fractions (FRAC) · Level 8.03 · Hard prerequisites: FRAC-8.02 (order of operations), FRAC-7.11 (divide mixed numbers) · Bands 4/5/4 · KICD-checked · Status: generated draft from FRAC-7.02-GOLD
**Why this node:** brackets change the order, mixed numbers must be made improper before multiplying or dividing, and real-life stories must be turned into a sum first. The famous wrong answers are ignoring the brackets and converting a mixed number wrongly. It closes the Fractions family.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| FRAC-8.03/s1 | Write every mixed number as an improper fraction (and turn the story into a sum, with brackets for what happens first) | ROOT-mixed-numbers-to-improper-fractions | You changed the mixed numbers to improper fractions and wrote the sum. |
| FRAC-8.03/s2 | Work out the brackets first | FRAC-8.02 | You worked out the brackets before anything else. |
| FRAC-8.03/s3 | Then multiply or divide (flip the second fraction to divide) | FRAC-7.11 | You multiplied or divided next, flipping the second fraction to divide. |
| FRAC-8.03/s4 | Then add or subtract left to right with a common denominator | FRAC-7.02 | You finished with add and subtract, left to right, on a common bottom. |
| FRAC-8.03/s5 | Simplify, turn into a mixed number, add the units | stay (FRAC-8.03) | You simplified, wrote a mixed number and put the units back. |

## I do
**Example A (plain): Work out 2/3 × (1/2 + 1/4).**
1. Brackets first. Common bottom 4: 1/2 + 1/4 = 2/4 + 1/4 = 3/4.
2. Now the sum is 2/3 × 3/4 = 6/12 = **1/2**.
3. Sense-check: 2/3 of something smaller than 1 must be smaller than 2/3. 1/2 is.
4. ~~2/3 × 1/2 + 1/4 = 1/3 + 1/4 = 7/12~~ (margin note: "The brackets say add first. 1/2 + 1/4 is 3/4, and 2/3 of 3/4 is 1/2. Your 7/12 is too big, so the brackets were ignored.")

**Example B (word question, mixed numbers): Imagine Grace has 5 1/2 m of ribbon. She uses 1 1/4 m for one gift and 3/4 m for another. She cuts the rest into pieces of 1/2 m. How many pieces?**
1. Write the story as a sum, with brackets for what is used: (5 1/2 - (1 1/4 + 3/4)) ÷ 1/2.
2. Inner bracket: 1 1/4 + 3/4 = 2. Outer bracket: 5 1/2 - 2 = 3 1/2.
3. Divide: 3 1/2 ÷ 1/2 = 7/2 × 2/1 = **7 pieces**.
4. Check: 7 pieces of 1/2 m is 3 1/2 m. Add the 2 m used: 5 1/2 m. It matches.

## You do (check) — typed
**Work out (3 1/2 - 1 1/4) ÷ 3/4.** Answer: **3** (3 1/2 - 1 1/4 = 2 1/4 = 9/4; 9/4 ÷ 3/4 = 3). The code accepts "3" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. (1 1/2 + 2 1/4) × 2/3 (s1) → 1 1/2 + 2 1/4 = 3 3/4 = 15/4. Then 15/4 × 2/3 = **2 1/2**.
2. 4 - (1 1/2 + 3/4) (s2) → bracket: 1 1/2 + 3/4 = 2 1/4. Then 4 - 2 1/4 = **1 3/4**.
3. Imagine a tank holds 12 litres. Mary uses 2 1/4 litres to wash and 3/4 litre to cook. The rest is shared equally into 3 buckets. Litres in each bucket? (s3) → (12 - (2 1/4 + 3/4)) ÷ 3 = (12 - 3) ÷ 3 = **3 litres**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: (1/2 + 1/4) × 2 (1 1/2), then 3 × (1/2 - 1/3) (1/2).
- Standard: (2 1/2 + 1 1/4) ÷ 5/8 (6), then 1 1/2 × (3 1/3 - 2/3) (4).
- Exam-style: "Imagine a farmer has 8 1/2 hectares. He plants maize on 3 1/4 hectares and beans on 1 3/4 hectares. (a) Find the total area planted. [2 marks] (b) Find the area left. [2 marks] (c) The rest is divided into plots of 1 3/4 hectares. How many plots? [2 marks]" (5 hectares; 3 1/2 hectares; 2 plots). [6 marks]

## Re-teach
- **Diagram (for "ignored the brackets" answers): expression tree.** The brackets sit at the bottom of the tree and are worked out first, then the answer feeds into the next operation above. Template: `expressionTree`.
- **Analogy (for "converted wrongly" answers): counting pieces.** Imagine 3 1/2 chapatis cut in halves. Three chapatis hold 6 halves, plus 1 more half, so 7 halves, 7/2. Count every piece before you multiply or divide.
- **Other method (for word questions): write each sentence as a number line.** Start with 5 1/2 m, mark off 1 1/4 m, then 3/4 m. What is left, then how many 1/2 m pieces fit?

## Mistake map
| ID | Wrong answer (for (3 1/2 - 1 1/4) ÷ 3/4) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| FRAC-8.03/m1 | 11/6 | ignored the brackets: divided 1 1/4 by 3/4 first, then subtracted from 3 1/2 | s2 | FRAC-8.02 | "The brackets say subtract first. What is 3 1/2 - 1 1/4?" |
| FRAC-8.03/m2 | 27/16 | worked the bracket (9/4) but multiplied by 3/4 instead of flipping it | s3 | FRAC-7.10 | "The sign is ÷. Flip the second fraction and multiply. Is 27/16 bigger than 9/4?" |
| FRAC-8.03/m3 | 1/3 | flipped the wrong fraction: 4/9 × 3/4 | s3 | FRAC-7.10 | "Only the fraction after the ÷ flips. Which one is that?" |
| FRAC-8.03/m4 | 1 | changed 3 1/2 to 4/2 (whole + top over bottom), so the bracket became 4/2 - 5/4 = 3/4 | s1 | ROOT-mixed-numbers-to-improper-fractions | "3 1/2 is 3 wholes and a half. How many halves is that? Multiply the whole by the bottom first." |
| FRAC-8.03/m5 | 2 4/5 (full plots) | did not round down to full plots | s5 | FRAC-8.03 | "Only full plots count. A part of a plot is not a full plot, so round down." |

## Wording variations
"Work out", "Evaluate", "Find the value of", "Calculate, giving your answer as a mixed number", "How many ... can be made", "How much is left", "Hence, or otherwise, find ...".

## Contexts
Kenya-ambitious (Imagine a farmer with plots, ribbon cut for gifts, a water tank shared into buckets), world (a recipe scaled up or down, a fuel tank used on two trips), future (Imagine a rover with a battery used in two missions, then shared among tools).

## Word-question marks
Roles from `word-roles.json`, shown for Example B.
- "Imagine Grace has" (Not useful)
- "5 1/2 m of ribbon" (Total or whole)
- "uses 1 1/4 m" and "3/4 m" (Given amount, with Connecting words "uses")
- "the rest" (Connecting words)
- "pieces of 1/2 m" (Rate)
- "How many pieces" (Asked)

## Checked sums
```sums
1/2+1/4 = 3/4
2/3*(3/4) = 1/2
2/3*1/2 = 1/3
1/3+1/4 = 7/12
7/12 != 1/2
(1+1/4)+3/4 = 2
(5+1/2)-2 = (3+1/2)
(3+1/2)/(1/2) = 7
7*(1/2) = (3+1/2)
(3+1/2)+2 = (5+1/2)
(3+1/2)-(1+1/4) = (2+1/4)
(2+1/4) = 9/4
9/4/(3/4) = 3
(3+1/2)-(1+1/4)/(3/4) = 11/6
(1+1/4)/(3/4) = 5/3
11/6 != 3
9/4*(3/4) = 27/16
27/16 != 3
4/9*(3/4) = 1/3
1/3 != 3
(3+1)/2 = 2
2-(1+1/4) = 3/4
3/4/(3/4) = 1
1 != 3
(1+1/2)+(2+1/4) = (3+3/4)
15/4*(2/3) = (2+1/2)
(1+1/2)+3/4 = (2+1/4)
4-(2+1/4) = (1+3/4)
(2+1/4)+3/4 = 3
12-3 = 9
9/3 = 3
(1/2+1/4)*2 = (1+1/2)
3*(1/2-1/3) = 1/2
((2+1/2)+(1+1/4))/(5/8) = 6
(1+1/2)*((3+1/3)-2/3) = 4
(3+1/4)+(1+3/4) = 5
(8+1/2)-5 = (3+1/2)
(3+1/2)/(1+3/4) = 2
```
