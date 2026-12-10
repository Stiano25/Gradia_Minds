# POW-7.05 · Square root of a fraction or decimal perfect square
Family: Powers and roots (POW) · Level 7.05 · Hard prerequisites: POW-7.02 (square a fraction), POW-7.03 (square a decimal), POW-7.04 (square root of a whole perfect square) · Bands 4/5/4 · KICD-checked · Status: generated draft from POW-9.04-GOLD
**Why this node:** a fraction is rooted top and bottom separately, and a decimal gets half as many places. The famous wrong answer is √0.09 = 0.03 (root of the digits, places kept). It feeds the Pythagorean relationship with decimals and fractions, and squares and roots by tables and calculator.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-7.05/s1 | Read √ as "multiply by itself to give this". It undoes squaring: not halving, not squaring. | POW-7.04 | You read √ as the number that multiplies by itself, not as half. |
| POW-7.05/s2 | Fraction: take the root of the top and the root of the bottom. Decimal: take the root of the digits as a whole number. | POW-7.04 | You rooted the top and the bottom, or the digits as a whole number. |
| POW-7.05/s3 | Fraction: root of top over root of bottom. Decimal: put the point so the answer has half as many places. | POW-7.03 | You kept the roots top over bottom, or halved the decimal places. |
| POW-7.05/s4 | Check: square your answer. It must give the number back. | POW-7.02 | You squared your answer, so it had to give the number back. |

## I do
**Example A (fraction): Find √(25/36).**
1. Root of the top: √25 = 5
2. Root of the bottom: √36 = 6
3. √(25/36) = **5/6**
4. Check: (5/6)² = 25/36. ✓
5. ~~√(25/36) = 25/6~~ (margin note: "25/6 is 4 and 1/6, but 25/36 is less than 1. The root of a fraction below 1 is also below 1. Root the top and the bottom.")

**Example B (decimal, word question): Imagine a square mat has an area of 1.44 m². Find the length of its side.**
1. Root of the digits: √144 = 12
2. 1.44 has 2 decimal places, so the answer has 1 place.
3. √1.44 = **1.2** m
4. Check: 1.2² = 1.44. ✓ Also, 1.44 is between 1 and 4, so the root is between 1 and 2.

## You do (check) — typed
**Find √(16/49).** Answer: **4/7**. Accept "4/7" only.
- Right with no help → skip to rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. √(49/81) (s2) → √49 = 7, √81 = 9 → **7/9**.
2. √0.16 (s3) → √16 = 4. 0.16 has 2 places, so 1 place → **0.4**. (0.04 would be 0.04² = 0.0016, not 0.16.)
3. √0.0025 (s3, s4) → √25 = 5. 4 places, so 2 places → 0.05. Check: 0.05² = 0.0025 → **0.05**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: √(4/9) (2/3).
- Standard: √2.25 (1.5).
- Exam-style: "Imagine a square carpet has an area of 2.25 m². (a) Find the length of one side. [2 marks] (b) Use your answer to (a) to find the length of the edge round the carpet. [1 mark] (c) Edging costs Imagine KSh 200 for each metre. Find the cost of edging all round. [1 mark]" (1.5 m; 6 m; KSh 1 200). [4 marks]

## Re-teach
- **Diagram (for "root of the top only", "flipped" answers): two squares side by side.** One square of 16 boxes (side 4) over one square of 49 boxes (side 7). The sides give 4/7. Template: `squarePair`.
- **Other method (for decimal places): turn the decimal into a fraction.** 0.09 = 9/100. √(9/100) = 3/10 = 0.3. The bottom 100 has root 10, which is 1 place.
- **Analogy (for "squared" answers): undo it.** Squaring a fraction squares the top and bottom. The root takes both back.

## Mistake map
| ID | Wrong answer (for √(16/49)) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| POW-7.05/m1 | 256/2401 | squared the top and bottom instead of rooting | s1 | POW-7.02 | "√ goes the opposite way from squaring. Is the root of a fraction below 1 bigger than the fraction?" |
| POW-7.05/m2 | 4/49 | took the root of the top and left the bottom | s2 | POW-7.04 | "The bottom is also a perfect square. What is √49?" |
| POW-7.05/m3 | 16/7 | left the top and took the root of the bottom | s2 | POW-7.04 | "The top is a perfect square too. What is √16?" |
| POW-7.05/m4 | 7/4 | put the roots the wrong way up | s3 | POW-7.04 | "The top of the answer comes from the top of the question." |

## Wording variations
"Find √(16/49)", "Find the square root of 16/49", "Evaluate √0.09", "What is the side of a square with area 2.25 m²?", "Without a calculator, find √0.0144", "Write √(9/25) as a decimal".

## Contexts
- Kenya: Imagine a square vegetable garden of 0.36 m² (a small bed), and find its side.
- World: a square pizza box with an area given in decimals of m².
- Future: Imagine a square display screen of 0.49 m² and find its side.

## Checked sums
```sums
sqrt(25) = 5
sqrt(36) = 6
sqrt((25/36)) = 5/6
(5/6)^2 = 25/36
25/6 = (4+1/6)
25/6 != 5/6
sqrt(144) = 12
sqrt(1.44) = 1.2
1.2^2 = 1.44
sqrt((16/49)) = 4/7
sqrt(16) = 4
sqrt(49) = 7
(16/49)^2 = 256/2401
256/2401 != 4/7
4/49 != 4/7
16/7 != 4/7
sqrt(49)/sqrt(16) = 7/4
7/4 != 4/7
sqrt((49/81)) = 7/9
sqrt(0.16) = 0.4
0.04^2 = 0.0016
0.0016 != 0.16
sqrt(0.0025) = 0.05
0.05^2 = 0.0025
sqrt((4/9)) = 2/3
sqrt(2.25) = 1.5
4*1.5 = 6
6*200 = 1200
sqrt(0.09) = 0.3
sqrt(9/100) = 3/10
sqrt(9)/sqrt(100) = 3/10
sqrt(0.09) != 0.03
```
