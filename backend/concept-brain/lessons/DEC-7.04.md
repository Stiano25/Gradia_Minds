# DEC-7.04 · Divide a decimal by a whole number
Family: Decimals (DEC) · Level 7.4 · Hard prerequisites: DEC-7.01 (place value of decimals), WHL-7.04 (operations on large whole numbers) · Bands 4/5/4 · KICD-checked · Status: generated draft from DEC-7.03-GOLD
**Why this node:** divide as in long division, with the point in the answer straight above the point in the number. The famous wrong answers are a misplaced point (7.56 ÷ 4 = 18.9 or 189) and dividing the whole and decimal parts separately (1.14). It feeds dividing by a decimal (7.05) and changing fractions to decimals (8.01).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| DEC-7.04/s1 | Put the point in the answer straight above the point in the number (a whole number has its point at the end) | DEC-7.01 | You put the point in the answer straight above the point. |
| DEC-7.04/s2 | Divide digit by digit as in long division, bringing down every digit (a zero holds a place) | ROOT-long-division | You divided digit by digit and brought down every digit. |
| DEC-7.04/s3 | If a remainder is left, write zeros after the last digit and keep dividing | WHL-7.04 | You wrote zeros after the last digit and carried on dividing. |
| DEC-7.04/s4 | Sense check: multiply your answer by the divisor | stay (DEC-7.04) | You multiplied your answer by the divisor to check it. |

## I do
**Example A: 8.4 ÷ 3**
1. Put the point in the answer above the point in 8.4.
2. 8 ÷ 3 = 2 remainder 2. Bring down 4: 24 ÷ 3 = 8.
3. Answer: **2.8**
4. Sense check: 8.4 is close to 9, and 9 ÷ 3 = 3. 2.8 fits. Also 3 × 2.8 = 8.4. ✓
5. ~~8.4 ÷ 3 = 28~~ (margin note: "3 × 28 = 84, not 8.4. 8.4 is about 9, and 9 ÷ 3 is only 3. 28 is far too big. The point must stay in the answer.")

**Example B (word, a remainder needs a zero): "Imagine David pours 9.3 litres of juice equally into 6 jugs. How many litres are in each jug?"**
- Marks, one at a time: "How many litres are in each jug" circled (Asked), "9.3 litres of juice" box (Total or whole), "6 jugs" solid underline (Given amount), "equally into" shaded (Connecting words), "David" greyed (Not useful).
- Equation: 9.3 ÷ 6
- 9 ÷ 6 = 1 remainder 3. Bring down 3: 33 ÷ 6 = 5 remainder 3. Write a zero: 30 ÷ 6 = 5. So 9.30 ÷ 6 = 1.55.
- Answer: **1.55 litres**
- Sense check: 6 × 1.55 = 9.3. ✓

## You do (check) — typed
**7.56 ÷ 4** Answer: **1.89**. The code accepts any equal decimal (1.890 too).
- Right with no help → skip to rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. 6.4 ÷ 2 (s1) → point above the point, 64 ÷ 2 = 32: **3.2**
2. 0.72 ÷ 8 (s2) → 72 ÷ 8 = 9, and the 0 in the tenths place stays: **0.09**
3. 7.5 ÷ 6 (s3) → 7.50 ÷ 6: 7 ÷ 6 = 1 remainder 1, 15 ÷ 6 = 2 remainder 3, 30 ÷ 6 = 5: **1.25**

## You do — rounds of 5 (illustration)
- Easy: 4.8 ÷ 2 (2.4), 9.6 ÷ 3 (3.2)
- Standard: 0.54 ÷ 6 (0.09), 12.6 ÷ 5 (2.52)
- Exam-style: "Imagine a rope is 20.4 m long and is cut into 8 equal pieces. (a) Find the length of one piece. [2 marks] (b) Hence, find the total length of 5 pieces. [1 mark] (c) What length of rope is left over? [1 mark]" [4 marks] (2.55 m; 12.75 m; 7.65 m)

## Re-teach
- **Diagram (for "misplaced point" answers): long division with the point column highlighted.** Draw the short-division frame, drop the point straight up into the answer line before dividing, then fill the digits in. Template: `longDivisionPointAbove`.
- **Analogy (for "divided the parts separately" answers): sharing money into equal piles.** Imagine sharing KSh 7.56 among 4 people: each gets 1 whole shilling, and the leftover KSh 3.56 is shared too. You cannot share the 7 and the 56 separately.
- **Other method: turn into whole numbers.** 7.56 = 756 hundredths. 756 ÷ 4 = 189 hundredths = 1.89.

## Mistake map
| ID | Wrong answer (for 7.56 ÷ 4) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| DEC-7.04/m1 | 189 | divided 756 ÷ 4 and forgot the point | s1 | DEC-7.01 | "7.56 is about 8, and 8 ÷ 4 = 2. Is 189 near 2? Put the point above the point." |
| DEC-7.04/m2 | 18.9 | put the point one place too far right | s1 | DEC-7.01 | "Check: 4 × 18.9 is far bigger than 7.56. The point goes straight above the point in 7.56." |
| DEC-7.04/m3 | 0.189 | put the point one place too far left | s1 | DEC-7.01 | "Check: 4 × 0.189 is less than 1. 7.56 ÷ 4 is about 2. Place the point above the point." |
| DEC-7.04/m4 | 1.14 | did not carry the remainder on to the next digit | s2 | ROOT-long-division | "Bring down the remainder. 7 ÷ 4 leaves 3, so the next digit is 35 ÷ 4." |

## Wording variations
"Divide", "Work out", "Share 7.56 equally among 4", "Find one quarter of 7.56", "Find the length of each piece", "Calculate the average of 4 equal parts".

## Contexts
Kenya-ambitious (sharing litres of milk or kg of beans equally among households), world (a distance divided by the number of days of a trip), future/imagination (a rover charges 7.56 units over 4 equal sessions).

## Word-question marks
Example B: "Imagine David pours 9.3 litres of juice equally into 6 jugs. How many litres are in each jug?"
- "How many litres are in each jug": Asked (circle).
- "9.3 litres of juice": Total or whole (box).
- "6 jugs": Given amount (solid underline).
- "equally into": Connecting words (shaded).
- "David": Not useful (greyed).

## Checked sums
```sums
84/3 = 28
8.4/3 = 2.8
28 != 2.8
3*28 = 84
3*2.8 = 8.4
9/3 = 3
93/6 = 15.5
9.3/6 = 1.55
1.55*6 = 9.3
9.30/6 = 1.55
756/4 = 189
7.56/4 = 1.89
4*1.89 = 7.56
189 != 1.89
18.9 != 1.89
0.189 != 1.89
1 + 14/100 = 1.14
56/4 = 14
1.14 != 1.89
6.4/2 = 3.2
72/8 = 9
0.72/8 = 0.09
7.5/6 = 1.25
4.8/2 = 2.4
9.6/3 = 3.2
0.54/6 = 0.09
12.6/5 = 2.52
20.4/8 = 2.55
2.55*5 = 12.75
20.4 - 12.75 = 7.65
```
