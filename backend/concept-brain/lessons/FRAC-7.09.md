# FRAC-7.09 · Divide a whole number by a fraction
Family: Fractions (FRAC) · Level 7.09 · Hard prerequisites: FRAC-7.07 (reciprocal of a fraction) · Bands 4/5/4 · KICD-checked · Status: generated draft from FRAC-7.02-GOLD
**Why this node:** here the question is "how many pieces fit?", so the answer gets bigger, not smaller. The famous wrong answers are 3 ÷ 1/2 = 1 1/2 (flipped the whole number or did not flip) and halving the whole number. It feeds 7.10 and 7.11, and every "how many pieces can be cut" word question.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| FRAC-7.09/s1 | Say it as "how many pieces fit?" and guess: more or less than the whole number? | FRAC-7.08 | You asked how many pieces fit and expected more than the whole number. |
| FRAC-7.09/s2 | Flip the fraction you divide by (the second one) and change ÷ to × | FRAC-7.07 | You flipped the fraction and changed the division to a multiplication. |
| FRAC-7.09/s3 | Multiply the whole number by the new top, then divide by the new bottom | FRAC-7.04 | You multiplied the whole number by the new top, then divided by the bottom. |
| FRAC-7.09/s4 | Sense-check: dividing by a fraction less than 1 gives a bigger answer | stay (FRAC-7.09) | You checked the answer came out bigger, as dividing by a small piece does. |

## I do
**Example A (plain): 3 ÷ 1/2**
1. Ask: how many halves fit into 3 wholes? Each whole holds 2 halves, so 3 wholes hold 6.
2. As a rule: flip the 1/2 to 2/1 and multiply: 3 × 2 = **6**.
3. Sense-check: the answer is bigger than 3, as it should be.
4. ~~3 ÷ 1/2 = 3 × 1/2 = 1 1/2~~ (margin note: "Each whole has 2 halves, so 3 wholes must give more than 3. 1 1/2 is smaller than 3. Flip the 1/2 before multiplying.")

**Example B (word question): Imagine 4 litres of juice are poured into cups that each hold 2/3 litre. How many cups can be filled?**
1. The question asks: how many 2/3 fit into 4? That is 4 ÷ 2/3.
2. Flip 2/3 to 3/2: 4 × 3/2 = 12/2.
3. 12/2 = **6 cups**.
4. Check: 6 cups × 2/3 litre = 4 litres. It matches.

## You do (check) — typed
**6 ÷ 2/3** Answer: **9** (code accepts any equal form, for example 9/1). Fractions are typed as a/b.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. 2 ÷ 1/4 (s1) → how many quarters in 2 wholes? 4 in each → **8**.
2. 5 ÷ 2/5 (s3, s4) → 5 × 5/2 = 25/2 = **12 1/2**. It is bigger than 5, so the sense-check holds.
3. Imagine a 3 m rope is cut into pieces 3/4 m long. How many pieces? (s2) → 3 × 4/3 = **4 pieces**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 2 ÷ 1/3 (6), 4 ÷ 1/2 (8).
- Standard: 6 ÷ 3/4 (8), 10 ÷ 2/5 (25), 5 ÷ 3/4 (6 2/3).
- Exam-style: "A tailor has 6 m of cloth. (a) How many pieces, each 3/4 m long, can be cut from it? [2 marks] (b) Imagine each piece is sold for KSh 30. How much money is that for all the pieces in (a)? [1 mark] (c) The tailor needs 10 pieces in all. How many metres of cloth are still needed? [2 marks]" (8 pieces; KSh 240; 2 more pieces, so 1 1/2 m). [5 marks]

## Re-teach
- **Diagram (for "did not flip" and "flipped both" answers): number line with jumps.** A line from 0 to 6, with jumps of 2/3 counted along it until you land on 6. Count the jumps. Template: `jumpsOnLine`.
- **Analogy (for "divided by the top only" answers): cutting wholes into pieces.** Imagine each whole chapati is cut into thirds. 6 chapatis give 18 thirds. Pieces of 2 thirds go into that 9 times.
- **Other method: change the whole number to the same kind of piece.** 6 = 18/3, then 18/3 ÷ 2/3 = 18 ÷ 2 = 9. Works well for small numbers.

## Mistake map
| ID | Wrong answer (for 6 ÷ 2/3) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| FRAC-7.09/m1 | 4 | did not flip: 6 × 2/3 | s2 | FRAC-7.09 | "4 is smaller than 6. Pieces smaller than 1 fit more than 6 times. Flip the 2/3." |
| FRAC-7.09/m2 | 1/9 | flipped the wrong one: 1/6 × 2/3 | s2 | FRAC-7.07 | "1/9 is tiny. How many pieces of 2/3 fit into 6? Flip the fraction, not the 6." |
| FRAC-7.09/m3 | 1/4 | flipped both: 1/6 × 3/2 | s2 | FRAC-7.07 | "Only the second number is flipped. The 6 stays as it is." |
| FRAC-7.09/m4 | 3 | divided 6 by the top number 2 and ignored the bottom | s3 | FRAC-7.04 | "6 ÷ 2 ignores the 3. Each whole holds 3 thirds. What does that do to the answer?" |

## Wording variations
"Divide", "How many pieces of ... can be cut from ...", "How many times does 2/3 go into 6?", "How many cups of 2/3 litre fill 6 litres?", "Share 6 into portions of 2/3", "Find the number of ... that can be made".

## Contexts
Kenya-ambitious (cutting rope or cloth into equal lengths, filling cups from a jerrycan), world (slices of pizza from whole pizzas), future/imagination (battery packs that each use 2/3 of a charge unit).

## Checked sums
```sums
3/(1/2) = 6
3*2 = 6
3*(1/2) = 3/2
3/2 = (1+1/2)
3/2 != 6
4/(2/3) = 6
4*(3/2) = 12/2
12/2 = 6
6*(2/3) = 4
6/(2/3) = 9
6*(3/2) = 18/2
18/2 = 9
6*(2/3) != 9
(1/6)*(2/3) = 2/18
2/18 = 1/9
1/9 != 9
(1/6)*(3/2) = 3/12
3/12 = 1/4
1/4 != 9
6/2 = 3
3 != 9
18/3 = 6
18/3/(2/3) = 9
18/2 = 9
2/(1/4) = 8
5/(2/5) = 25/2
5*(5/2) = 25/2
25/2 = (12+1/2)
3/(3/4) = 4
3*(4/3) = 4
2/(1/3) = 6
4/(1/2) = 8
6/(3/4) = 8
10/(2/5) = 25
5/(3/4) = 20/3
20/3 = (6+2/3)
6/(3/4) = 8
8*30 = 240
10-8 = 2
2*(3/4) = 3/2
3/2 = (1+1/2)
```
