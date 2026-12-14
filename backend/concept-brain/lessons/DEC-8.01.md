# DEC-8.01 · Change a fraction to a terminating decimal
Family: Decimals (DEC) · Level 8.01 · Hard prerequisites: DEC-7.04 (divide a decimal by a whole number) · Bands 4/5/4 · KICD-checked · Status: generated draft from DEC-7.03-GOLD
**Why this node:** a fraction is a division, so 3/8 means 3 ÷ 8. The famous wrong answers are "0.38" (top and bottom put either side of a point) and dividing the wrong way round (8 ÷ 3). It feeds recurring decimals (8.02) and probability and right-angle work later.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| DEC-8.01/s1 | Read the fraction as top ÷ bottom (3/8 means 3 ÷ 8) | stay (DEC-8.01) | You read the fraction as top divided by bottom. |
| DEC-8.01/s2 | Divide: write the top as a decimal (3.000), put the point straight up into the answer | DEC-7.04 | You wrote the top with zeros and put the point straight up. |
| DEC-8.01/s3 | Keep dividing, adding zeros, until the remainder is 0 | ROOT-long-division | You kept dividing and adding zeros until nothing was left over. |
| DEC-8.01/s4 | Sense check: compare with 1/2 (0.5) and with 1 | stay (DEC-8.01) | You checked the answer against a half and against one. |

## I do
**Example A (plain): Write 3/4 as a decimal.**
1. 3/4 means 3 ÷ 4. Write 3 as 3.00.
2. 30 ÷ 4 = 7 remainder 2. So the first digit after the point is 7.
3. Bring down a zero: 20 ÷ 4 = 5 remainder 0. Stop.
4. 3/4 = **0.75**
5. Sense check: 3/4 is more than 1/2 (0.5) and less than 1. 0.75 fits.
6. ~~0.34~~ (margin note: "That is 3 and 4 side by side. 0.34 is less than 0.5, but 3/4 is more than a half.")

**Example B (mixed number): Write 2 5/8 as a decimal.**
1. The whole number 2 stays. Only the fraction 5/8 needs changing.
2. 5/8 means 5 ÷ 8. Write 5 as 5.000.
3. 50 ÷ 8 = 6 remainder 2. 20 ÷ 8 = 2 remainder 4. 40 ÷ 8 = 5 remainder 0. So 5/8 = 0.625.
4. 2 5/8 = 2 + 0.625 = **2.625**
5. Sense check: 5/8 is a little more than a half, so the answer is a little more than 2.5. ✓

## You do (check) — typed
**Write 3/8 as a decimal.** Answer: **0.375**. The code accepts 0.375 (also .375 and 0.3750).
- Right with no help → skip to rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. 7/20 as a decimal (s2) → 7.00 ÷ 20: 70 ÷ 20 = 3 r 10, 100 ÷ 20 = 5 → **0.35**.
2. 9/16 as a decimal (s3) → 90 ÷ 16 = 5 r 10, 100 ÷ 16 = 6 r 4, 40 ÷ 16 = 2 r 8, 80 ÷ 16 = 5 → **0.5625**. Keep going until the remainder is 0.
3. Write 1 3/25 as a decimal (s1) → keep the 1; 3 ÷ 25 = 0.12 → **1.12**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Write 1/4 as a decimal (0.25).
- Standard: Express 13/40 as a decimal (0.325).
- Exam-style: "(a) Change 7/8 to a decimal. [2 marks] (b) Hence write 3 7/8 as a decimal. [1 mark] (c) Use your answer to (a) to find 21/8 as a decimal. [1 mark]" (0.875; 3.875; 21/8 = 3 × 7/8 = 2.625). [4 marks]

## Re-teach
- **Diagram (for "0.38" and "point in the wrong place" answers): long-division strip.** 3.000 ÷ 8 with the point dropped straight up into the answer line, one digit per row. Template: `decimalLongDivision`.
- **Analogy (for "8 ÷ 3" answers): sharing.** Imagine 3 bars of soap shared by 8 children. Each child gets less than one bar, so the answer must be less than 1. 3 ÷ 8 = 0.375 of a bar each.
- **Other method (for "stopped too early" answers): make the bottom 10, 100 or 1000.** 7/20 = 35/100 = 0.35. Works only when the bottom multiplies up to 10, 100 or 1000; division always works.

## Mistake map
| ID | Wrong answer (for 3/8) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| DEC-8.01/m1 | 0.38 | put the top and the bottom either side of a point | DEC-8.01/s1 | DEC-7.01 | "3/8 is less than a half. Is 0.38 less than 0.5? Now do 3 ÷ 8 properly." |
| DEC-8.01/m2 | 2.67 | divided the bottom by the top (8 ÷ 3) and rounded | DEC-8.01/s1 | DEC-8.01 | "3/8 is less than 1, but 2.67 is more than 1. Top ÷ bottom, not bottom ÷ top." |
| DEC-8.01/m3 | 0.125 | worked out 1/8 and forgot to multiply by the top 3 | DEC-8.01/s2 | DEC-8.01 | "1/8 is 0.125. 3/8 is three of those." |
| DEC-8.01/m4 | 3.75 | put the point one place too far right | DEC-8.01/s2 | DEC-7.04 | "3/8 is less than 1. Where does the point go straight up from 3.000?" |
| DEC-8.01/m5 | 0.0375 | put the point one place too far left | DEC-8.01/s2 | DEC-7.04 | "3/8 is nearly a half. 0.0375 is tiny. Check the first digit again." |
| DEC-8.01/m6 | 0.37 | stopped dividing while a remainder was left | DEC-8.01/s3 | DEC-7.04 | "You had a remainder of 4. Add another zero and divide again." |

## Wording variations
"Write as a decimal", "Express 3/8 as a decimal", "Convert to a decimal", "Change ... to a terminating decimal", "Give your answer as a decimal", "Write 0.375 as a fraction in its simplest form" (the reverse, a wanted-versus-unwanted pair with 3/8).

## Contexts
Kenya-ambitious: Imagine Wanjiru gets 17 out of 20 in a test and writes her score as a decimal; Imagine 3 litres of juice shared among 8 cups. World: a football player scores in 7/20 of his matches. Future: Imagine a drone battery that is 7/8 full.

## Checked sums
```sums
3/4 = 0.75
3/4 != 0.34
2+5/8 = 2.625
5/8 = 0.625
3/8 = 0.375
3/8 != 0.38
round(8/3,2) = 2.67
3/8 != round(8/3,2)
8/3 != 3/8
1/8 = 0.125
3/8 != 1/8
3/8*10 = 3.75
3/8 != 3/8*10
3/8/10 = 0.0375
3/8 != 3/8/10
3/8 != 0.37
7/20 = 0.35
9/16 = 0.5625
1+3/25 = 1.12
3/25 = 0.12
1/4 = 0.25
13/40 = 0.325
7/8 = 0.875
3+7/8 = 3.875
3*7/8 = 21/8
21/8 = 2.625
3*0.875 = 2.625
1/2 = 0.5
```
