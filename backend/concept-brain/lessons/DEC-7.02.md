# DEC-7.02 · Multiply a decimal by a whole number
Family: Decimals (DEC) · Level 7.2 · Hard prerequisites: DEC-7.01 (place value of decimals), WHL-7.04 (operations on large whole numbers) · Bands 4/5/4 · KICD-checked · Status: generated draft from DEC-7.03-GOLD
**Why this node:** this is the first decimal multiplication: ignore the point, multiply, then put the point back so the answer has the same number of decimal places as the decimal. The famous wrong answers are multiplying only the whole part (3.45 × 6 = 18.45) and losing or misplacing the point. It feeds decimal × decimal (7.03), area and length work.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| DEC-7.02/s1 | Ignore the point and multiply as whole numbers | WHL-7.04 | You ignored the point and multiplied the digits as whole numbers. |
| DEC-7.02/s2 | Count the decimal places in the decimal | DEC-7.01 | You counted the decimal places in the number you were multiplying. |
| DEC-7.02/s3 | Put the point so the answer has the same number of places | DEC-7.01 | You put the point back so the answer had the same places. |
| DEC-7.02/s4 | Sense check by rounding | stay (DEC-7.02) | You rounded to check the answer was about the right size. |

## I do
**Example A: 2.4 × 3**
1. Ignore the point: 24 × 3 = 72.
2. 2.4 has 1 decimal place.
3. Give the answer 1 place: **7.2**
4. Sense check: 2.4 is a bit more than 2, and 3 lots of 2 is 6. A bit more than 6 fits 7.2.
5. ~~2 × 3 = 6, 4 × 3 = 12, so 6.12~~ (margin note: "3 lots of 0.4 alone is 1.2, so the answer is at least 6 + 1.2 = 7.2. 6.12 is too small. The 4 is tenths, not units.")

**Example B (word): "Imagine a bottle holds 1.25 litres. Chebet buys 8 bottles. How many litres is that altogether?"**
- Marks, one at a time: "How many litres" circled (Asked), "1.25 litres" per bottle double underline (Rate), "8 bottles" solid underline (Given amount), "Chebet" greyed (Not useful).
- Equation: 1.25 × 8
- 125 × 8 = 1000. Two places: 10.00 = **10 litres**
- Sense check: 1.25 is 1 and a quarter. 8 × 1 = 8 and 8 quarters = 2. So 10 litres. ✓

## You do (check) — typed
**3.45 × 6** Answer: **20.7**. The code accepts any equal decimal (20.70 too).
- Right with no help → skip to rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. 0.7 × 5 (s3) → 7 × 5 = 35; 1 place → **3.5**
2. 12.6 × 4 (s1) → 126 × 4 = 504; 1 place → **50.4**
3. 0.35 × 12 (s3, s4) → 35 × 12 = 420; 2 places → 4.20 = **4.2** (check: 0.35 is a bit more than 0.3, and 12 lots of 0.3 is 3.6)

## You do — rounds of 5 (illustration)
- Easy: 0.3 × 4 (1.2), 2.5 × 2 (5)
- Standard: 4.07 × 6 (24.42)
- Exam-style: "Imagine a ribbon is 2.35 m long. (a) Work out the total length of 6 such ribbons. [2 marks] (b) Hence, find the total length of 12 such ribbons. [1 mark] (c) Mwende cuts 9.75 m from the total length in (b). How much ribbon is left? [2 marks]" [5 marks] (14.1 m; 28.2 m; 18.45 m)

## Re-teach
- **Diagram (for "multiplied only the whole part" and "point in the wrong place" answers): money-style blocks, tenths and hundredths bars.** Show 3.45 as 3 flats, 4 tenth-bars and 5 hundredth-dots. Six lots of each, then regroup: 18 + 2.4 + 0.30. Template: `decimalBlocks`.
- **Analogy (for "lost the point" answers): count the points back.** Imagine the point is a fence between ones and parts. The number of places after the fence stays the same before and after multiplying by a whole number.
- **Other method: split the number.** 3.45 × 6 = 3 × 6 + 0.45 × 6 = 18 + 2.7 = 20.7. Always works, but the whole-number method is quicker.

## Mistake map
| ID | Wrong answer (for 3.45 × 6) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| DEC-7.02/m1 | 18.45 | multiplied only the whole part: 3 × 6 and kept 0.45 | s1 | DEC-7.01 | "The 0.45 is multiplied too. 6 lots of 0.45 is more than 2." |
| DEC-7.02/m2 | 2070 | forgot to put the point back | s3 | DEC-7.01 | "3.45 is about 3, so 6 lots is about 18. Is 2070 near 18?" |
| DEC-7.02/m3 | 2.07 | put the point one place too far left (3 places) | s2 | DEC-7.01 | "Count the places in 3.45: there are 2, so the answer needs 2 places after multiplying 345 × 6." |
| DEC-7.02/m4 | 18.4 | forgot to carry in 345 × 6, got 1840 | s1 | WHL-7.04 | "Recheck 345 × 6. Carry the 3 from 5 × 6 = 30." |

## Wording variations
"Work out", "Calculate", "Find the product of 3.45 and 6", "What is 6 lots of 3.45", "Find the total length of 6 pieces each 3.45 m long", "Evaluate".

## Contexts
Kenya-ambitious (litres of milk per cow times a number of cows, kg of maize per bag), world (a car using 7.5 litres per 100 km over several trips), future/imagination (a solar drone gains 2.35 km of range per charge-hour for 6 hours).

## Word-question marks
Example B: "Imagine a bottle holds 1.25 litres. Chebet buys 8 bottles. How many litres is that altogether?"
- "How many litres is that altogether": Asked (circle).
- "1.25 litres" (per bottle): Rate (double underline).
- "8 bottles": Given amount (solid underline).
- "Chebet": Not useful (greyed).

## Checked sums
```sums
24*3 = 72
2.4*3 = 7.2
2*3 = 6
4*3 = 12
6.12 != 7.2
0.4*3 = 1.2
125*8 = 1000
1.25*8 = 10
345*6 = 2070
3.45*6 = 20.7
20.7 = 20.70
3*6 + 0.45 = 18.45
18.45 != 20.7
2070 != 20.7
2070/1000 = 2.07
2.07 != 20.7
1840/100 = 18.4
18.4 != 20.7
3*6 + 0.45*6 = 20.7
0.7*5 = 3.5
126*4 = 504
12.6*4 = 50.4
35*12 = 420
0.35*12 = 4.2
0.35*12 = 4.20
0.3*4 = 1.2
2.5*2 = 5
407*6 = 2442
4.07*6 = 24.42
2.35*6 = 14.1
2.35*12 = 28.2
28.2 - 9.75 = 18.45
```
