# DEC-7.01 · Place value and total value of decimals
Family: Decimals (DEC) · Level 7.1 · Hard prerequisites: ROOT-decimals-to-hundredths (decimals to hundredths) · Bands 4/5/4 · KICD-checked · Status: generated draft from DEC-7.03-GOLD
**Why this node:** place value names the column a digit sits in, and total value is the digit times that column. The famous wrong answers are skipping a zero (7 in 4.0753 is called 0.7), counting places from the wrong end, and giving the digit itself. It feeds every other decimal node, rounding and standard form.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| DEC-7.01/s1 | Write the column names after the point: tenths, hundredths, thousandths, ten-thousandths | ROOT-decimals-to-hundredths | You named the columns after the point, in order from the point. |
| DEC-7.01/s2 | Count from the point (left to right) to the digit, including zeros | stay (DEC-7.01) | You counted from the point to the digit, counting the zeros too. |
| DEC-7.01/s3 | Total value = the digit × the value of its column | ROOT-multiplication-facts | You multiplied the digit by the value of its column. |
| DEC-7.01/s4 | Sense check: the first place after the point is the biggest | stay (DEC-7.01) | You checked the answer was the right size for its column. |

## I do
**Example A: the total value of the digit 2 in 5.28**
1. Columns after the point: 1st is tenths, 2nd is hundredths.
2. Count from the point: the 2 is in the 1st place, so tenths.
3. Total value = 2 × 0.1 = **0.2**
4. Sense check: 5.28 is nearly 5.3, so the 2 stands for about two tenths. 0.2 fits.
5. ~~the 2 is worth 0.02~~ (margin note: "0.02 is two hundredths. The 2 comes right after the point, so it is in the tenths place. Count from the point, not from the end.")

**Example B (one layer harder, a zero holds a place): write 3.406 as a sum of the values of its digits**
1. 3 is in the ones place: 3.
2. 4 is in the tenths place: 4 × 0.1 = 0.4.
3. 0 is in the hundredths place: 0 × 0.01 = 0. It holds the place, so the 6 is not in the hundredths.
4. 6 is in the thousandths place: 6 × 0.001 = 0.006.
5. 3.406 = **3 + 0.4 + 0.006**

## You do (check) — typed
**Write the total value of the digit 7 in 4.0753** Answer: **0.07**. The code accepts any equal decimal (0.070 too). Do not accept 7/100 unless the answer format allows fractions.
- Right with no help → skip to rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. Total value of 9 in 0.093 (s2) → 0 tenths, 9 hundredths: 9 × 0.01 = **0.09**
2. Total value of 8 in 15.678 (s2) → 6 tenths, 7 hundredths, 8 thousandths: 8 × 0.001 = **0.008**
3. Write 2.35 as a sum of the values of its digits (s3) → 2 + 0.3 + 0.05 = **2.35**, so the answer is 2 + 0.3 + 0.05

## You do — rounds of 5 (illustration)
- Easy: total value of 3 in 6.31 (0.3), total value of 8 in 0.085 (0.08)
- Standard: total value of 5 in 7.2054 (0.005)
- Exam-style: "Look at the number 52.4706. (a) Write down the place value of the digit 7. [1 mark] (b) Write down the total value of the digit 7. [1 mark] (c) Hence, find the difference between the total value of the digit 7 and the total value of the digit 6. [2 marks]" [4 marks] (hundredths; 0.07; 0.07 - 0.0006 = 0.0694)

## Re-teach
- **Diagram (for "skipped the zero" and "counted from the wrong end" answers): place value chart.** Put each digit of 4.0753 in its own box under tens, ones, point, tenths, hundredths, thousandths, ten-thousandths. The zero gets its own box. Template: `decimalPlaceValueChart`.
- **Analogy (for "gave the digit itself" answers): a chapati cut into pieces.** Imagine one chapati cut into 10 equal pieces, then each piece cut into 10 again. A tenth is a big piece, a hundredth is a small crumb. The digit says how many pieces, the column says what size.
- **Other method: expand the number.** 4.0753 = 4 + 0 + 0.07 + 0.005 + 0.0003. The 7 stands for 0.07.

## Mistake map
| ID | Wrong answer (for the 7 in 4.0753) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| DEC-7.01/m1 | 0.7 | skipped the zero and called the 7 tenths | s2 | DEC-7.01 | "The 0 is in the tenths place. Count it. The 7 is the second place after the point." |
| DEC-7.01/m2 | 0.007 | counted places from the right end of the number | s2 | DEC-7.01 | "Start counting from the decimal point, not from the last digit." |
| DEC-7.01/m3 | 7 | gave the digit instead of its total value | s3 | ROOT-place-value-of-4-6-digit-numbers | "7 is only the digit. In which column is it? What is that column worth?" |
| DEC-7.01/m4 | 700 | mixed up hundredths with hundreds (7 × 100) | s1 | ROOT-decimals-to-hundredths | "Hundredths are parts of 1, not lots of 100. They are after the point." |

## Wording variations
"Write down the place value of ...", "State the total value of the digit ...", "What is the value of the digit 7 in ...", "What does the digit 7 stand for", "Write ... in expanded form".

## Contexts
Kenya-ambitious (a race timed in seconds, 4.0753 as a chapati-weight reading on a kitchen scale in kg), world (a sprinter's time such as 9.58 s), future/imagination (a probe measures a mineral at 0.0753 g).

## Checked sums
```sums
2*0.1 = 0.2
0.02 != 0.2
2*0.01 = 0.02
3 + 0.4 + 0.006 = 3.406
4*0.1 = 0.4
0*0.01 = 0
6*0.001 = 0.006
7*0.01 = 0.07
0.7 != 0.07
7*0.1 = 0.7
0.007 != 0.07
7*0.001 = 0.007
7 != 0.07
7*100 = 700
700 != 0.07
9*0.01 = 0.09
8*0.001 = 0.008
2 + 0.3 + 0.05 = 2.35
3*0.1 = 0.3
8*0.01 = 0.08
5*0.001 = 0.005
6*0.0001 = 0.0006
0.07 - 0.0006 = 0.0694
```
