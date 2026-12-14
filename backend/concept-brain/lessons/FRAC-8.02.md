# FRAC-8.02 · Combined operations on fractions without brackets (order of operations)
Family: Fractions (FRAC) · Level 8.02 · Hard prerequisites: FRAC-7.02 (add), FRAC-7.03 (subtract), FRAC-7.05 (multiply), FRAC-7.10 (divide) · Bands 4/5/4 · KICD-checked · Status: generated draft from FRAC-7.02-GOLD
**Why this node:** every single operation is already known; the new skill is the order. The famous wrong answer is working left to right and adding before multiplying or dividing. It feeds combined operations with brackets (8.03) and with decimals (DEC-8.07).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| FRAC-8.02/s1 | Spot the × and ÷ parts and do them before any + or - | stay (FRAC-8.02) | You did the × and ÷ parts before any + or -. |
| FRAC-8.02/s2 | Work each × or ÷ part: multiply across, or flip the second fraction to divide | FRAC-7.10 | You worked the × or ÷ part: multiplied across, or flipped to divide. |
| FRAC-8.02/s3 | Then add and subtract left to right, using a common denominator | FRAC-7.02 | You then added and subtracted left to right on a common bottom. |
| FRAC-8.02/s4 | Simplify; turn improper into mixed | ROOT-mixed-numbers-to-improper-fractions | You simplified and turned the top-heavy answer into a mixed number. |

## I do
**Example A (plain): Work out 1/2 + 1/3 × 3.**
1. The order is: multiply and divide first, then add and subtract. Underline 1/3 × 3.
2. 1/3 × 3 = 3/3 = 1.
3. Now the sum is 1/2 + 1 = **1 1/2**.
4. ~~1/2 + 1/3 = 5/6, then 5/6 × 3 = 5/2~~ (margin note: "1/3 × 3 is already 1 whole, so the answer is about 1/2 + 1. 2 1/2 is far too big. Multiply before you add.")

**Example B (mixed number, three operations): Work out 3 1/2 - 3/4 ÷ 3/8 + 1/4.**
1. Do the ÷ first: 3/4 ÷ 3/8 = 3/4 × 8/3 = 24/12 = 2.
2. The sum is now 3 1/2 - 2 + 1/4. Go left to right.
3. 3 1/2 - 2 = 1 1/2. Then 1 1/2 + 1/4 = 1 2/4 + 1/4 = **1 3/4**.
4. Sense-check: 3/4 ÷ 3/8 is 2, so 3 1/2 - 2 is about 1 1/2, and adding a little gives a bit more. 1 3/4 fits.

## You do (check) — typed
**Work out 2/3 + 1/2 × 3/4.** Answer: **25/24 or 1 1/24** (1/2 × 3/4 = 3/8; 2/3 + 3/8 = 16/24 + 9/24). The code accepts any equal form.
- Right with no help → skip to You do rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. 3/4 - 1/2 × 1/2 (s1) → multiply first: 1/2 × 1/2 = 1/4. Then 3/4 - 1/4 = 2/4 = **1/2**.
2. 2/5 + 3/5 ÷ 3/10 (s2) → 3/5 ÷ 3/10 = 3/5 × 10/3 = 2. Then 2/5 + 2 = **2 2/5**.
3. 1 1/2 × 2/3 - 1/4 (s3) → 3/2 × 2/3 = 1. Then 1 - 1/4 = **3/4**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 1/4 + 1/2 × 1/2 (1/2), then 2/3 + 1/3 × 2 (1 1/3).
- Standard: 1/2 + 3/4 × 2/3 (1), then 3 1/4 - 1/2 ÷ 1/4 (1 1/4).
- Exam-style: "(a) Work out 3/4 ÷ 3/8. [2 marks] (b) Hence work out 2 1/4 - 3/4 ÷ 3/8 + 1/2. [3 marks]" (2; 3/4). [5 marks]

## Re-teach
- **Diagram (for "added first" answers): order-of-operations ladder.** Rungs from top: multiply and divide (do these first), add and subtract (do these last). Each rung is crossed off as it is done. Template: `operationLadder`.
- **Analogy (for "stopped after multiplying" answers): shopping then paying.** Imagine you first work out what each item costs (multiply), and only then add up the bill. Stopping after the first step leaves you with one item's cost, not the bill.
- **Other method: rewrite with brackets around the × and ÷ part.** 2/3 + (1/2 × 3/4). The brackets show what goes first, and later they become real brackets in 8.03.

## Mistake map
| ID | Wrong answer (for 2/3 + 1/2 × 3/4) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| FRAC-8.02/m1 | 7/8 | did the + before the ×: worked left to right, (2/3 + 1/2) × 3/4 | s1 | FRAC-8.02 | "Multiply goes before add. Which part of the sum is the multiplication?" |
| FRAC-8.02/m2 | 5/11 | worked 1/2 × 3/4 correctly, then added 2/3 + 3/8 by adding tops and adding bottoms | s3 | FRAC-7.02 | "Is 5/11 more than 2/3? Adding can't make a number smaller. Use a common bottom." |
| FRAC-8.02/m3 | 13/6 | turned the × into a ÷, or divided the wrong way round: did 3/4 ÷ 1/2 instead of 1/2 × 3/4 | s2 | FRAC-7.05 | "Check the sign. For × there is nothing to flip: multiply the tops and the bottoms. For ÷, flip only the second fraction." |
| FRAC-8.02/m4 | 3/8 | multiplied 1/2 × 3/4 and stopped, forgetting to add 2/3 | s3 | FRAC-8.02 | "You did the first step. What is still left in the sum?" |
| FRAC-8.02/m5 | 1 1/4 (for 3 1/2 - 3/4 ÷ 3/8 + 1/4) | grouped a - b + c as a - (b + c): took away 2 and 1/4 together | s3 | FRAC-8.02 | "Subtract and add go left to right. Take away the 2 first, then add the 1/4." |
| FRAC-8.02/m6 | 25/32 (for 1/2 + 3/4 ÷ 3/8) | did the ÷ as a ×: forgot to flip the second fraction | s2 | FRAC-7.10 | "The sign is ÷, so flip the second fraction and multiply. 3/4 ÷ 3/8 is 2, not 9/32." |
| FRAC-8.02/m7 | 5/24 | found the common bottom 24 but did not rescale the tops: (2 + 3)/24 | s3 | FRAC-7.02 | "2/3 is not 2/24. Rewrite both fractions in 24ths before you add the tops." |

## Wording variations
"Work out", "Evaluate", "Simplify", "Calculate, giving your answer as a mixed number", "Find the value of", "Hence, or otherwise, work out ...".

## Contexts
Kenya-ambitious (Imagine a trader selling 1/2 kg of sugar three times after already selling 2/3 kg), world (a bus filling up in stages, a recipe with extra portions), future (Imagine a drone battery that loses a fraction of charge each flight, after a first drop).

## Checked sums
```sums
1/3*3 = 1
1/2+1 = 3/2
3/2 = (1+1/2)
1/2+1/3 = 5/6
5/6*3 = 5/2
5/2 != 3/2
3/4/(3/8) = 2
3/4*8/3 = 2
(3+1/2)-2 = (1+1/2)
(1+1/2)+1/4 = (1+3/4)
(3+1/2)-3/4/(3/8)+1/4 = (1+3/4)
1/2*3/4 = 3/8
2/3+1/2*3/4 = 25/24
25/24 = (1+1/24)
2/3+3/8 = 25/24
2/3+1/2 = 7/6
7/6*3/4 = 7/8
7/8 != 25/24
(2+3)/(3+8) = 5/11
5/11 != 25/24
3/4/(1/2) = 3/2
2/3+3/2 = 13/6
13/6 != 25/24
3/8 != 25/24
1/2*1/2 = 1/4
3/4-1/4 = 1/2
3/5/(3/10) = 2
2/5+2 = (2+2/5)
(1+1/2)*2/3 = 1
1-1/4 = 3/4
1/4+1/2*1/2 = 1/2
2/3+1/3*2 = (1+1/3)
1/2+3/4*2/3 = 1
(3+1/4)-1/2/(1/4) = (1+1/4)
(2+1/4)-3/4/(3/8)+1/2 = 3/4
(2+1/4)-2 = 1/4
1/4+1/2 = 3/4
(3+1/2)-(3/4/(3/8)+1/4) = (1+1/4)
(1+1/4) != (1+3/4)
3/4/(3/8) = 2
1/2+3/4/(3/8) = (2+1/2)
3/4*3/8 = 9/32
1/2+9/32 = 25/32
25/32 != (2+1/2)
(2+3)/24 = 5/24
5/24 != 25/24
2/3 = 16/24
3/8 = 9/24
```
