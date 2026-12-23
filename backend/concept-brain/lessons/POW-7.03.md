# POW-7.03 · Square a decimal
Family: Powers and roots (POW) · Level 7.03 · Hard prerequisites: DEC-7.03 (multiply a decimal by a decimal), POW-7.01 (square a whole number) · Bands 4/5/4 · KICD-checked · Status: generated draft from POW-9.04-GOLD
**Why this node:** squaring a decimal below 1 gives a smaller number, and the decimal places double. The famous wrong answer is 0.3² = 0.9. It feeds square roots of decimals (7.05) and areas of squares with decimal sides.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-7.03/s1 | Ignore the decimal point and square the digits as a whole number (0.4 → 4² = 16) | POW-7.01 | You squared the digits as a whole number and set the point aside. |
| POW-7.03/s2 | Count the decimal places in the number, then double that count | DEC-7.03 | You doubled the number of decimal places, since two copies were multiplied. |
| POW-7.03/s3 | Put the point in so the answer has that many places (add zeros in front if needed) | DEC-7.03 | You put the point back with that many places, adding zeros where needed. |

## I do
**Example A (plain): Work out 0.3².**
1. Ignore the point: 3² = 9
2. 0.3 has 1 decimal place, so the answer has 2 places.
3. Put the point in so 9 has 2 places: 0.09
4. 0.3² = **0.09**
5. Check: 0.3 is 3 tenths. 3 tenths of 3 tenths is 9 hundredths. ✓
6. ~~0.3² = 0.9~~ (margin note: "0.3 is less than 1, so its square must be less than 0.3. 0.9 is bigger than 0.3. Double the places.")

**Example B (word question): Imagine a square mat has sides of 1.2 m. Find its area.**
1. Ignore the point: 12² = 144
2. 1.2 has 1 decimal place, so the answer has 2 places.
3. 1.2² = **1.44** m²
4. Check: 1.2 is between 1 and 2, so the square must be between 1² = 1 and 2² = 4. ✓

## You do (check) — typed
**Work out 0.4².** Answer: **0.16**. Accept "0.16" and ".16".
- Right with no help → skip to rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. 0.7² (s1, s3) → 7² = 49, 2 places → **0.49**.
2. 0.05² (s2) → 5² = 25. 0.05 has 2 places, so the answer has 4 places → 0.0025. So **0.0025**.
3. 2.5² (s2) → 25² = 625. 2.5 has 1 place, so 2 places → **6.25**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 0.6² (0.36).
- Standard: 0.15² (0.0225).
- Exam-style: "(a) Work out 0.8². [1 mark] (b) Imagine a square tile has sides of 0.8 m. Imagine 50 of these tiles cover a floor. Use your answer to (a) to find the area of the floor in m². [2 marks]" (0.64; 50 × 0.64 = 32 m²). [3 marks]

## Re-teach
- **Diagram (for "0.8", "1.6" and "16"): hundred grid.** A 10 by 10 grid is 1 whole. 0.4 is 4 columns. 0.4 of 0.4 is a 4 by 4 patch of small boxes = 16 boxes out of 100 = 0.16. Template: `decimalGrid`.
- **Other method (for "0.8" and "1.6"): use fractions.** 0.4 = 4/10. (4/10)² = 16/100 = 0.16. The bottom 10 × 10 = 100 shows why the answer has two places.
- No analogy: the grid and the fraction view already show it.

## Mistake map
| ID | Wrong answer (for 0.4²) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| POW-7.03/m1 | 0.8 | doubled the number instead of squaring it | s1 | POW-7.01 | "The small 2 means 0.4 × 0.4, not 0.4 × 2." |
| POW-7.03/m2 | 1.6 | squared the 4 to get 16, but kept 1 decimal place | s2 | DEC-7.03 | "0.4 is less than 1, so 0.4² is less than 0.4. 1.6 is bigger. How many places should 0.4 × 0.4 have?" |
| POW-7.03/m3 | 16 | squared the digits and forgot the point | s3 | DEC-7.03 | "0.4 × 0.4 is 4 tenths of 4 tenths. Can that be 16?" |
| POW-7.03/m4 | 0.016 | put 3 decimal places instead of 2 | s3 | DEC-7.03 | "1 place doubled is 2 places, not 3. Is 0.4² bigger or smaller than 0.1?" |

## Wording variations
"Work out 0.4²", "Find the square of 0.4", "Evaluate 0.4²", "Find the area of a square of side 0.4 m", "Write 0.4 × 0.4 as a power, then work it out".

## Contexts
- Kenya: Imagine a square photo frame with sides of 0.5 m, or a square tile of 0.3 m.
- World: a square screen or a square chessboard with decimal side lengths in cm.
- Future: Imagine a square sensor on a drone with sides of 0.2 m.

## Checked sums
```sums
0.3^2 = 0.09
3^2 = 9
0.3^2 != 0.9
0.3*0.3 = 0.09
1.2^2 = 1.44
12^2 = 144
1^2 = 1
2^2 = 4
0.4^2 = 0.16
4^2 = 16
0.4*2 = 0.8
0.4^2 != 0.8
0.4^2 != 1.6
0.4^2 != 16
0.4^2 != 0.016
(4/10)^2 = 16/100
16/100 = 0.16
0.7^2 = 0.49
7^2 = 49
0.05^2 = 0.0025
5^2 = 25
2.5^2 = 6.25
25^2 = 625
0.6^2 = 0.36
0.15^2 = 0.0225
15^2 = 225
0.8^2 = 0.64
50*0.64 = 32
```
