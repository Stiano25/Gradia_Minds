# FRAC-7.07 · Reciprocal of a fraction
Family: Fractions (FRAC) · Level 7.07 · Hard prerequisites: FRAC-7.05 (multiply a fraction by a fraction) · Bands 4/5/4 · KICD-checked · Status: generated draft from FRAC-7.02-GOLD
**Why this node:** a reciprocal is the number you multiply by to get 1, and it is the tool behind every divide node that follows. The famous wrong answers are "did not flip" and "changed the sign instead". It feeds 7.08, 7.09 and 7.10, and 8.1.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| FRAC-7.07/s1 | Swap the top and the bottom | FRAC-7.05 | You swapped the top and the bottom to get the reciprocal. |
| FRAC-7.07/s2 | For a whole number, write it over 1 first, then swap | ROOT-fraction-of-a-quantity | You wrote the whole number over 1 first, then swapped. |
| FRAC-7.07/s3 | Check: the number times its reciprocal must be 1 | FRAC-7.05 | You checked that the fraction times its reciprocal gave 1. |
| FRAC-7.07/s4 | A reciprocal of 1/n is the whole number n | stay (FRAC-7.07) | You saw that the reciprocal of a unit fraction is a whole number. |

## I do
**Example A (plain): Find the reciprocal of 2/3.**
1. Swap the top and the bottom: 3/2.
2. Check by multiplying: 2/3 × 3/2 = 6/6 = **1**. So the reciprocal of 2/3 is **3/2**.
3. ~~reciprocal of 2/3 = 2/3~~ (margin note: "2/3 × 2/3 = 4/9, and 4/9 is not 1. A reciprocal must multiply with the number to give exactly 1.")

**Example B (whole number and unit fraction): Find the reciprocal of 5, then of 1/4.**
1. Write 5 as 5/1. Swap: **1/5**. Check: 5 × 1/5 = 1.
2. Swap 1/4: 4/1, which is just **4**. Check: 1/4 × 4 = 1.
3. Notice: a whole number's reciprocal is a small fraction, and a small unit fraction's reciprocal is a big whole number.

## You do (check) — typed
**Write the reciprocal of 3/8.** Answer: **8/3** (code accepts any equal form, for example 2 2/3). Fractions are typed as a/b.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. Reciprocal of 4/9 (s1) → swap → **9/4** (2 1/4).
2. Reciprocal of 6 (s2) → 6 = 6/1, swap → **1/6**.
3. Show that 7/10 and 10/7 are reciprocals (s3) → 7/10 × 10/7 = 70/70 = **1**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: reciprocal of 1/2 (2), reciprocal of 3/4 (4/3).
- Standard: reciprocal of 5/8 (8/5), of 12 (1/12), of 1/7 (7).
- Exam-style: "(a) Write down the reciprocal of 3/5. [1 mark] (b) Work out 3/5 multiplied by your answer to (a). [1 mark] (c) Hence write down the reciprocal of 5/3. [1 mark]" (5/3; 1; 3/5). [3 marks]

## Re-teach
- **Diagram (for "did not flip" and "1 minus" answers): flip card.** A fraction written on a card with its top and bottom swapping places; beside it a product line showing the two fractions multiply to 1. Template: `flipCard`.
- **Analogy (for "1 over the top" answers): undoing.** Imagine you triple a number, then multiply by 1/3 to get back. The reciprocal is the "undo" multiplier, so the pair always lands on 1.
- **Other method: write 1 ÷ the number.** 1 ÷ 3/8 asks how many 3/8 fit in 1. Slower, so keep it for learners who want to see why.

## Mistake map
| ID | Wrong answer (for 3/8) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| FRAC-7.07/m1 | 3/8 | did not flip (used the same number again) | s1 | FRAC-7.07 | "Multiply 3/8 by 3/8. Do you get 1? Swap the top and bottom." |
| FRAC-7.07/m2 | -3/8 | changed the sign (confused reciprocal with opposite) | s3 | FRAC-7.07 | "A reciprocal keeps the sign. Which number times 3/8 gives 1?" |
| FRAC-7.07/m3 | 5/8 | took the fraction away from one (the other part of a whole) | s3 | FRAC-7.07 | "Multiply 3/8 by 5/8. Is it 1? A reciprocal is not 'what is left'." |
| FRAC-7.07/m4 | 1/3 | did not swap both the top and the bottom | s1 | FRAC-7.05 | "Check: 3/8 × 1/3 = 3/24, not 1. Swap both numbers." |

## Wording variations
"Find the reciprocal of", "Write down the multiplicative inverse of", "What do you multiply 3/8 by to get 1?", "Invert the fraction", "Write 5 as a fraction, then give its reciprocal".

## Contexts
Kenya-ambitious (one mandazi shared into 4, so each share is 1/4 and four shares make 1), world (a gear that turns 3 times for every 8 turns of another), future/imagination (a rover scaling a map by 3/8 and then needing the scale that undoes it).

## Checked sums
```sums
2/3*3/2 = 1
6/6 = 1
2/3*2/3 = 4/9
2/3*2/3 != 1
5/1 = 5
5*(1/5) = 1
(1/4)*4 = 1
3/8*8/3 = 1
8/3 = (2+2/3)
4/9*9/4 = 1
9/4 = (2+1/4)
6*(1/6) = 1
7/10*10/7 = 1
70/70 = 1
3/8*3/8 = 9/64
3/8*3/8 != 1
1-3/8 = 5/8
5/8 != 8/3
3/8*5/8 = 15/64
15/64 != 1
0-3/8 != 8/3
3/8*(1/3) = 1/8
1/3 != 8/3
(1/2)*2 = 1
(3/4)*(4/3) = 1
(5/8)*(8/5) = 1
12*(1/12) = 1
(1/7)*7 = 1
(3/5)*(5/3) = 1
(5/3)*(3/5) = 1
```
