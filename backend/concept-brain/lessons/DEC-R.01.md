# DEC-R.01 · multiply and divide by 10, 100, 1000
Family: Decimals (DEC) · Level R.1 · Hard prerequisites: none (refresher) · Bands 4/5/3 · KICD-checked · Status: generated draft from DEC-7.03-GOLD
**Why this node:** this is a Grade 6 refresher. The digits never change, only their place value does. The famous wrong answers are "just add zeros after the point" (6.7 × 100 = 6.700) and moving the point the wrong number of places. It feeds unit changes (cm, m, km, g, kg) and standard form.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| DEC-R.01/s1 | Count the zeros in 10, 100 or 1000 | ROOT-place-value-of-4-6-digit-numbers | You counted the zeros in 10, 100 or 1000. |
| DEC-R.01/s2 | To multiply, move the point that many places to the right (fill gaps with zeros) | ROOT-decimals-to-hundredths | You moved the point to the right. Any gap gets a zero. |
| DEC-R.01/s3 | To divide, move the point that many places to the left | ROOT-decimals-to-hundredths | You moved the point left that many places to divide. |
| DEC-R.01/s4 | Sense check: multiplying makes it bigger, dividing makes it smaller | stay (DEC-R.01) | You checked the answer grew for multiplying and shrank for dividing. |

## I do
**Example A: 3.4 × 10**
1. 10 has 1 zero, so move the point 1 place to the right.
2. 3.4 becomes 34. Answer: **34**.
3. Sense check: 3.4 is a bit more than 3, and ten 3s make about 30. 34 fits.
4. ~~3.4 × 10 = 3.40~~ (margin note: "Adding a zero after the point does not change the value. 3.40 is still 3.4, and ten lots of 3.4 must be much bigger.")

**Example B (word): "Imagine Grace has 25 g of spice. Write this in kg. (1 kg = 1000 g)"**
1. Grams to kilograms is smaller units into bigger units, so divide by 1000. The answer must be much smaller than 25.
2. 1000 has 3 zeros. Move the point 3 places left: 25 = 25.0, so write 0.025 (zeros fill the gaps).
3. 25 ÷ 1000 = **0.025 kg**
4. Check: 0.025 × 1000 = 25. It matches the start.

## You do (check) — typed
**6.7 × 100** Answer: **670**. The code accepts 670 only (670.0 also accepted).
- Right with no help → skip to rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. 0.82 × 10 (s2) → 1 zero, move the point 1 place right: **8.2**
2. 4.07 × 1000 (s2) → 3 zeros, move the point 3 places right and fill the gap with a zero: **4070**
3. 93 ÷ 100 (s3) → 2 zeros, move the point 2 places left from 93.: **0.93**

## You do — rounds of 5 (illustration)
- Easy: 3.2 × 10 (32), 0.5 × 100 (50)
- Standard: 7.05 × 1000 (7050), 360 ÷ 1000 (0.36)
- Exam-style: "Imagine a pencil is 0.15 m long. (a) Write 0.15 m in cm. (1 m = 100 cm) [1 mark] (b) Mwikali lays 100 of these pencils end to end. How long is the line in cm? [1 mark] (c) Hence, write the length in (b) in metres. [1 mark]" [3 marks] (15 cm; 1500 cm; 15 m)

## Re-teach
- **Diagram (for "moved the wrong number of places" answers): place value chart with arrows.** Put the digits of 6.7 in a chart (tens, ones, tenths). Times 100 slides every digit 2 columns to the left. Template: `placeValueShiftChart`.
- **Analogy (for "added zeros after the point" answers): the digits climb stairs.** Each step up is times 10. The point stays still, the digits move. Imagine 6.7 climbing two stairs: 6 and 7 land in the hundreds and tens columns, with a zero in the ones column.
- **Other method: repeated times 10.** 6.7 × 100 = 6.7 × 10 × 10 = 67 × 10 = 670.

## Mistake map
| ID | Wrong answer (for 6.7 × 100) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| DEC-R.01/m1 | 67 | moved the point 1 place, as if × 10 | s1 | ROOT-place-value-of-4-6-digit-numbers | "100 has two zeros. Move the point two places." |
| DEC-R.01/m2 | 6700 | moved the point 3 places, as if × 1000 | s1 | ROOT-place-value-of-4-6-digit-numbers | "Count the zeros in 100: there are 2, not 3." |
| DEC-R.01/m3 | 6.7 | kept the same number, so the point did not move | s2 | DEC-R.01 | "6.700 is the same as 6.7. Multiplying by 100 must make it bigger. Slide the digits instead." |
| DEC-R.01/m4 | 0.067 | moved the point left instead of right (6.7 ÷ 100) | s2 | ROOT-decimals-to-hundredths | "Times makes it bigger. Which way does the point go to make it bigger?" |

## Wording variations
"Multiply by 100", "Work out", "Find the value of", "Change 6.7 m to cm", "Write 25 g in kg", "Divide 93 by 100", "How many cm are in 6.7 m?"

## Contexts
Kenya-ambitious (metres to centimetres on a tailor's tape, grams to kilograms for maize flour), world (millimetres to metres in sports measures), future/imagination (a robot arm moves 0.15 m per step, how many cm in 100 steps).

## Word-question marks
Example B: "Imagine Grace has 25 g of spice. Write this in kg. (1 kg = 1000 g)"
- "Write this in kg": Asked (circle).
- "25 g": Given amount (solid underline).
- "1 kg = 1000 g": Rate (double underline).
- "Grace" and "spice": Not useful (greyed).

## Checked sums
```sums
3.4*10 = 34
3.4*10 != 3.4
3.40 = 3.4
25/1000 = 0.025
0.025*1000 = 25
6.7*100 = 670
6.7*10 = 67
67 != 670
6.7*1000 = 6700
6700 != 670
6.700 = 6.7
6.7 != 670
6.7/100 = 0.067
0.067 != 670
0.82*10 = 8.2
4.07*1000 = 4070
93/100 = 0.93
3.2*10 = 32
0.5*100 = 50
7.05*1000 = 7050
360/1000 = 0.36
0.15*100 = 15
15*100 = 1500
1500/100 = 15
```
