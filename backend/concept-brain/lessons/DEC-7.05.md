# DEC-7.05 · Divide a decimal by a decimal
Family: Decimals (DEC) · Level 7.5 · Hard prerequisites: DEC-7.04 (divide a decimal by a whole number) · Bands 4/5/4 · KICD-checked · Status: generated draft from DEC-7.03-GOLD
**Why this node:** make the number you divide by a whole number by multiplying both numbers by 10, 100, ... and then divide as in 7.04. The famous wrong answer is 6 ÷ 0.3 = 0.2, because dividing is expected to make the answer smaller. It feeds combined operations on decimals (8.07) and rates and averages.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| DEC-7.05/s1 | Decide how many places to move: count the decimal places in the number you divide by | DEC-R.01 | You counted the decimal places in the number you divided by. |
| DEC-7.05/s2 | Move the point that many places right in both numbers (add zeros if needed) | DEC-7.01 | You moved the point right in both numbers by the same places. |
| DEC-7.05/s3 | Divide the new numbers as in 7.04 | DEC-7.04 | You divided the two new numbers as a whole-number division. |
| DEC-7.05/s4 | Sense check: dividing by less than 1 makes the answer bigger | stay (DEC-7.05) | You checked the answer got bigger, because you divided by less than 1. |

## I do
**Example A: 6 ÷ 0.3**
1. 0.3 has 1 decimal place, so multiply both numbers by 10.
2. 6 × 10 = 60 and 0.3 × 10 = 3.
3. 60 ÷ 3 = **20**
4. Sense check: 0.3 is less than 1, so it fits into 6 more than 6 times. Also 20 × 0.3 = 6. ✓
5. ~~6 ÷ 0.3 = 0.2~~ (margin note: "Dividing by a number less than 1 makes the answer bigger. 0.3 fits into 6 many times, so the answer must be bigger than 6.")

**Example B (word): "Imagine a jug holds 4.5 litres. A cup holds 0.15 litres. How many cups can be filled from the jug?"**
- Marks, one at a time: "How many cups" circled (Asked), "4.5 litres" solid underline (Given amount), "0.15 litres" per cup double underline (Rate), "can be filled from" shaded (Connecting words).
- Equation: 4.5 ÷ 0.15
- 0.15 has 2 places, so multiply both by 100: 450 ÷ 15.
- 450 ÷ 15 = **30 cups**
- Sense check: 0.15 is about 0.2, and 4.5 ÷ 0.2 is about 22 to 25. 30 is a bit more, which fits because 0.15 is less than 0.2.

## You do (check) — typed
**7.2 ÷ 0.06** Answer: **120**. The code accepts any equal value (120.0 too).
- Right with no help → skip to rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. 8 ÷ 0.4 (s1) → 1 place, multiply both by 10: 80 ÷ 4 = **20**
2. 0.9 ÷ 0.03 (s2) → 2 places, multiply both by 100: 90 ÷ 3 = **30**
3. 1.5 ÷ 0.6 (s3) → multiply both by 10: 15 ÷ 6 = **2.5**

## You do — rounds of 5 (illustration)
- Easy: 4 ÷ 0.2 (20), 0.6 ÷ 0.3 (2)
- Standard: 3.6 ÷ 0.09 (40), 2.45 ÷ 0.7 (3.5)
- Exam-style: "Imagine a drum holds 7.5 litres of water. (a) Cups that hold 0.25 litres are filled from the drum. How many cups are filled? [2 marks] (b) Each cup is sold for KSh 8. How much money is that for all the cups in (a)? [1 mark] (c) Cups that hold 0.5 litres are used instead. Use your answer to (a) to find how many are filled. [1 mark]" [4 marks] (30 cups; KSh 240; 15 cups)

## Re-teach
- **Diagram (for "moved only one number" and "moved the wrong way" answers): shift arrows on both numbers.** Draw 7.2 and 0.06 side by side with an arrow on each point moving the same number of places right. Template: `decimalShiftBoth`.
- **Analogy (for "multiplied instead of divided" and "got a smaller answer" answers): how many fit.** Imagine how many 0.3 m pieces fit into a 6 m rope. Pieces are shorter than 1 m, so lots fit. Same as how many 3 m pieces fit into 60 m.
- **Other method: write it as a fraction.** 6 ÷ 0.3 = 6/0.3 = 60/3 (multiply top and bottom by 10) = 20.

## Mistake map
| ID | Wrong answer (for 7.2 ÷ 0.06) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| DEC-7.05/m1 | 1.2 | moved the point in 0.06 only, then divided 7.2 ÷ 6 | s2 | DEC-7.01 | "Move the point in both numbers by the same number of places." |
| DEC-7.05/m2 | 12 | moved the point 2 places in 0.06 but only 1 place in 7.2 (72 ÷ 6) | s2 | DEC-7.01 | "Both numbers move 2 places: 7.2 becomes 720." |
| DEC-7.05/m3 | 0.12 | moved the point left instead of right (0.72 ÷ 6) | s2 | DEC-7.01 | "Moving right makes a number bigger. 7.2 must become 720." |
| DEC-7.05/m4 | 0.432 | multiplied instead of dividing (7.2 × 0.06) | s1 | DEC-7.03 | "The question says divide. 0.06 is tiny, so many fit into 7.2." |

## Wording variations
"Divide", "Work out", "How many 0.06 are in 7.2", "How many cups of 0.25 litres can be filled from 7.5 litres", "Find the number of pieces of length 0.3 m cut from 6 m", "Evaluate".

## Contexts
Kenya-ambitious (packets of 0.25 kg of tea from a sack, 0.5 litre bottles from a drum), world (how many 0.2 m tiles fit along a wall), future/imagination (how many 0.06 s time steps in a 7.2 s simulation).

## Word-question marks
Example B: "Imagine a jug holds 4.5 litres. A cup holds 0.15 litres. How many cups can be filled from the jug?"
- "How many cups": Asked (circle).
- "4.5 litres": Given amount (solid underline).
- "0.15 litres" (per cup): Rate (double underline).
- "can be filled from": Connecting words (shaded).

## Checked sums
```sums
60/3 = 20
6/0.3 = 20
20*0.3 = 6
0.2 != 20
450/15 = 30
4.5/0.15 = 30
30*0.15 = 4.5
7.2/0.06 = 120
720/6 = 120
120*0.06 = 7.2
7.2/6 = 1.2
1.2 != 120
72/6 = 12
12 != 120
0.72/6 = 0.12
0.12 != 120
7.2*0.06 = 0.432
0.432 != 120
80/4 = 20
8/0.4 = 20
90/3 = 30
0.9/0.03 = 30
15/6 = 2.5
1.5/0.6 = 2.5
4/0.2 = 20
0.6/0.3 = 2
3.6/0.09 = 40
2.45/0.7 = 3.5
7.5/0.25 = 30
30*8 = 240
7.5/0.5 = 15
30/2 = 15
```
