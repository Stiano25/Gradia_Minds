# FRAC-8.01 · Reciprocals of whole numbers and mixed numbers; product with reciprocal is 1
Family: Fractions (FRAC) · Level 8.01 · Hard prerequisites: FRAC-7.06 (multiply mixed numbers), FRAC-7.07 (reciprocal of a fraction) · Bands 4/5/4 · KICD-checked · Status: generated draft from FRAC-7.02-GOLD
**Why this node:** learners can flip a fraction, but a whole number or a mixed number has no visible top and bottom. The famous wrong answers are flipping only the fraction part of a mixed number and flipping without converting first. It feeds dividing by a mixed number and the gradient of a perpendicular line.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| FRAC-8.01/s1 | Write the number as one fraction (a whole number n is n/1; a mixed number becomes improper) | ROOT-mixed-numbers-to-improper-fractions | You wrote the number as one fraction: over 1, or improper. |
| FRAC-8.01/s2 | Flip it: the top and bottom swap places | FRAC-7.07 | You flipped it by swapping the top and the bottom. |
| FRAC-8.01/s3 | Check: the number times its reciprocal must be 1 | stay (FRAC-8.01) | You checked that the number times its reciprocal gave 1. |
| FRAC-8.01/s4 | To divide by the number, multiply by its reciprocal | FRAC-7.09 | You divided by multiplying by the reciprocal, flipping only the number you divide by. |

## I do
**Example A (plain): Find the reciprocal of 4.**
1. A whole number is a fraction over 1: 4 = 4/1.
2. Flip it: 1/4. The reciprocal of 4 is **1/4**.
3. Check: 4 × 1/4 = 4/4 = 1. A number times its reciprocal is always 1.
4. ~~The reciprocal of 4 is 4/1~~ (margin note: "4/1 is just 4 written as a fraction. 4 × 4 = 16, not 1. Flip the fraction so the bottom becomes the top.")

**Example B (mixed number): Find the reciprocal of 3 1/2.**
1. Change to an improper fraction: 3 1/2 = (3 × 2 + 1)/2 = 7/2.
2. Flip it: **2/7**.
3. Check: 7/2 × 2/7 = 14/14 = 1.
4. Sense-check: 3 1/2 is bigger than 1, so its reciprocal must be smaller than 1. 2/7 is.

## You do (check) — typed
**Find the reciprocal of 2 3/5.** Answer: **5/13** (2 3/5 = 13/5). The code accepts "5/13" only (decimals are not accepted).
- Right with no help → skip to You do rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. Reciprocal of 7 (s2) → 7 = 7/1, flipped is **1/7**. Check 7 × 1/7 = 1.
2. Reciprocal of 1 2/3 (s1) → 1 2/3 = 5/3, flipped is **3/5**.
3. Find the number that multiplies with 2 1/4 to give 1 (s3) → 2 1/4 = 9/4, so it is **4/9**. Check 9/4 × 4/9 = 1.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: reciprocal of 5 (1/5), then of 3/4 (4/3 or 1 1/3).
- Standard: reciprocal of 2 1/2 (2/5), then of 1/6 (6).
- Exam-style: "(a) Write down the reciprocal of 2 2/5. [2 marks] (b) Use your answer to (a) to work out 6 ÷ 2 2/5. [2 marks]" (5/12; 2 1/2). [4 marks]

## Re-teach
- **Diagram (for "flipped only the fraction" and "no flip" answers): fraction bar of one whole.** Draw 13/5 as thirteen fifths. The reciprocal asks "how much of 13/5 makes a whole 1?" Answer: 5 of the 13 pieces. Template: `fractionBars`.
- **Analogy (for "converted wrongly" answers): counting pieces.** Imagine 2 3/5 chapatis cut in fifths: 2 chapatis hold 10 fifths, plus 3 more, so 13 fifths. Always count all the pieces before flipping.
- **Other method: write 1 ÷ the number.** Reciprocal of 2 3/5 is 1 ÷ 13/5 = 1 × 5/13 = 5/13. Same answer, one extra line.

## Mistake map
| ID | Wrong answer (for 2 3/5) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| FRAC-8.01/m1 | 5/3 | flipped only the fraction part and dropped the whole number | s1 | ROOT-mixed-numbers-to-improper-fractions | "The reciprocal of a number bigger than 1 is smaller than 1. Is 5/3 smaller than 1? Write 2 3/5 as one fraction first." |
| FRAC-8.01/m2 | 13/5 | did not flip the number | s2 | FRAC-7.07 | "13/5 is 2 3/5 again. Flip it so the 5 goes on top." |
| FRAC-8.01/m3 | 5/11 | built the improper fraction wrongly: multiplied the whole number by the top, then added the bottom | s1 | ROOT-mixed-numbers-to-improper-fractions | "Count the fifths: 2 wholes is 10 fifths, not 6. Multiply the whole by the bottom." |
| FRAC-8.01/m4 | 1 | added the whole number to the top, then flipped | s1 | FRAC-7.06 | "A reciprocal of 1 would be 1. But 2 3/5 is not 1. Multiply the whole by the bottom, then add the top." |
| FRAC-8.01/m5 | -13/5 | wrote the opposite (the negative) instead of the reciprocal | s2 | FRAC-7.07 | "The opposite changes the sign. The reciprocal flips the fraction. Which one gives 1 when you multiply it by the number?" |
| FRAC-8.01/m6 | 78/5 (for 6 ÷ 2 3/5) | multiplied by the number itself instead of its reciprocal | s4 | FRAC-7.07 | "Dividing by 2 3/5 means multiplying by its reciprocal. Flip 13/5 first." |
| FRAC-8.01/m7 | 13/30 (for 6 ÷ 2 3/5) | flipped the number being divided instead of the number divided by | s4 | FRAC-7.07 | "Only the number you divide by is flipped. Leave the 6 as it is." |

## Wording variations
"Write down the reciprocal of", "Find the multiplicative inverse of", "What number multiplied by 2 3/5 gives 1?", "Invert", "Find 1 divided by", "Show that 3 1/2 and 2/7 are reciprocals".

## Contexts
Kenya-ambitious (Imagine a recipe that needs 2 3/5 cups of flour; how many such recipes in one sack), world (gear ratios, a machine that makes 1 3/4 items a minute), future (Imagine a printer that finishes 2 1/2 pages a second; time for one page).

## Checked sums
```sums
4*(1/4) = 1
4*4 = 16
16 != 1
(3*2+1)/2 = 7/2
(3+1/2) = 7/2
1/(7/2) = 2/7
7/2*(2/7) = 1
(2*5+3)/5 = 13/5
(2+3/5) = 13/5
1/(13/5) = 5/13
13/5*(5/13) = 1
1/(3/5) = 5/3
5/3 != 5/13
13/5 != 5/13
(2*3+5)/5 = 11/5
1/(11/5) = 5/11
5/11 != 5/13
(2+3)/5 = 1
1/1 = 1
1 != 5/13
7*(1/7) = 1
(1+2/3) = 5/3
1/(5/3) = 3/5
(2+1/4) = 9/4
1/(9/4) = 4/9
9/4*(4/9) = 1
1/5*5 = 1
1/(3/4) = 4/3
4/3 = (1+1/3)
(2+1/2) = 5/2
1/(5/2) = 2/5
1/(1/6) = 6
(2+2/5) = 12/5
1/(12/5) = 5/12
6*(5/12) = 5/2
6/(12/5) = 5/2
5/2 = (2+1/2)
-(13/5) = -13/5
-13/5 != 5/13
6/(13/5) = 30/13
6*(13/5) = 78/5
78/5 != 30/13
1/6*(13/5) = 13/30
13/30 != 30/13
```
