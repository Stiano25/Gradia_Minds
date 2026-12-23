# POW-8.01 · Squares and square roots from tables
Family: Powers and roots (POW) · Level 8.01 · Hard prerequisites: POW-7.04 (square root of a perfect square) · Bands 4/5/4 · KICD-checked · Status: generated draft from POW-9.04-GOLD
**Why this node:** the table only holds numbers from 1 to 10 (squares) or 1 to 100 (roots), so the new skill is reading it correctly and then putting the answer back to the right size. The famous wrong answers are a row and column swap, and scaling the answer by 10 instead of 100. It feeds square roots by calculator (8.02) and the later table work in trigonometry.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-8.01/s1 | Write the number as A × 10^n so that A is in the table (1 to 10 for a square; 1 to 100 with n even for a root) | DEC-8.06 | You wrote the number as a table number times a power of ten. |
| POW-8.01/s2 | Find A in the table: the row is the first two digits, the column is the third digit, the add column is the fourth | stay (POW-8.01) | You read across to the row, then the column, without swapping them. |
| POW-8.01/s3 | Scale back: for a square, 10^n becomes 10^(2n); for a root, 10^n becomes 10^(n/2) | DEC-R.01 | You scaled back by squaring or halving the power of ten. |

## I do
**Example A (square): Use tables to find 62.8².**
1. 62.8 = 6.28 × 10, so A = 6.28 and n = 1.
2. Table: row 6.2, column 8 → 6.28² = 39.44.
3. Squaring the number squares the 10 too: 10² = 100. So 62.8² = 39.44 × 100 = **3944**.
4. Check: 60² = 3600 and 63² = 3969. 3944 sits between them. ✓
5. ~~62.8² = 39.44 × 10 = 394.4~~ (margin note: "60² is 3600, so 394.4 is far too small. 62.8 is 6.28 times 10, so its square is 6.28² times 10 × 10, which is 100.")

**Example B (root): Use tables to find √437.**
1. 437 = 4.37 × 100. The power of 10 is 100, which is 10², so it will come out as a whole 10.
2. Table: √4.37 = 2.090.
3. √437 = 2.090 × 10 = **20.90**.
4. Check: 20.9² = 436.81, very close to 437. ✓

## You do (check) — typed
**Use tables to find 43.7².** Answer: **1910** (43.7 = 4.37 × 10, table gives 4.37² = 19.10, then × 100). Accept "1910" and "1.91×10^3" only (x and × both accepted).
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. 3.85² (s2) → row 3.8, column 5 → **14.82**. (Row = first two digits, column = third digit.)
2. 0.47² (s1) → 0.47 = 4.7 × 10^-1. Table: 4.7² = 22.09. The power squares too: 10^-1 becomes 10^-2, which is ÷ 100 → **0.2209**.
3. √6500 (s3) → 6500 = 65 × 100. Table: √65 = 8.062. 100 is 10², so it becomes 10 → 8.062 × 10 = **80.62**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 2.54² from the table (6.452).
- Standard: 56.3² using tables (3170).
- Exam-style: "(a) Write 0.0724 in standard form. [1 mark] (b) Use tables to find 7.24². [1 mark] (c) Hence find 0.0724². [1 mark] (d) Use your answers to find 72.4². [1 mark]" (7.24 × 10^-2; 52.42; 0.005242; 5242). [4 marks]

## Re-teach
- **Diagram (for scaling answers 191 and 19.1): the size ladder.** 6.28 × 10 = 62.8. A square doubles the number of tens: (6.28 × 10)² = 6.28² × 100. A number line shows 39.44 jumping two places to 3944. Template: `sizeLadder`.
- **Analogy (for row and column swaps): finding a seat.** The row is the first two digits and the column is the third, like row 6.2, seat 8. Swapping them is sitting in the wrong seat in the wrong row. Estimate first to catch it: 62.8 is just over 60, so the square is a bit over 3600.
- **Other method: estimate first.** Round to one figure and square it (60² = 3600). If the table answer is not near it, a step went wrong.

## Mistake map
| ID | Wrong answer (for 43.7²) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| POW-8.01/m1 | 191 | squared the table number but multiplied by ten only | s3 | DEC-R.01 | "43.7² is about 40 × 40 = 1600. Squaring a number also squares its 10. How many times 10 is that?" |
| POW-8.01/m2 | 19.1 | gave the table value and forgot to scale back | s3 | DEC-8.06 | "19.1 is the square of 4.37. 43.7 is ten times bigger, so the answer is much bigger than 19.1." |
| POW-8.01/m3 | 2237 | read the wrong row and column, with two digits swapped | s2 | POW-8.01 | "43.7 starts with 4.3. The first two digits give the row, the third digit gives the column." |
| POW-8.01/m4 | 87.4 | doubled the number instead of squaring it | s2 | POW-7.01 | "43.7² means 43.7 times itself, not 43.7 times 2. Estimate: 40 × 40." |
| POW-8.01/m5 | 0.191 | moved the decimal point the wrong way when scaling back | s3 | DEC-R.01 | "Squaring 43.7 makes a number much bigger than 43.7. Does 0.191 look bigger?" |

## Wording variations
"Use tables to find", "From the tables, work out the square of", "Use mathematical tables to evaluate", "Find the square root of ... using tables", "Hence find", "Write ... in standard form first".

## Contexts
Mostly plain numbers. Kenya-ambitious: Imagine a farmer finds the side of a square plot from its area (√437 m²). World: the area of a square screen or pitch from its side. Future/imagination: a robot lays square solar panels and needs the area of each.

## Checked sums
```sums
6.28^2 = 39.4384
sf(6.28^2,4) = 39.44
39.44*100 = 3944
60^2 = 3600
63^2 = 3969
39.44*10 = 394.4
4.37*100 = 437
2.09^2 = 4.3681
2.09*10 = 20.9
20.9^2 = 436.81
4.37^2 = 19.0969
sf(4.37^2,4) = 19.10
19.10*100 = 1910
19.10*100 != 191
19.10*100 != 19.1
4.73^2 = 22.3729
sf(4.73^2,4) = 22.37
22.37*100 = 2237
2237 != 1910
43.7*2 = 87.4
87.4 != 1910
19.10/100 = 0.191
0.191 != 1910
40*40 = 1600
sf(3.85^2,4) = 14.82
4.7^2 = 22.09
22.09/100 = 0.2209
65*100 = 6500
8.062^2 = 64.995844
8.062*10 = 80.62
80.62^2 = 6499.5844
sf(2.54^2,4) = 6.452
sf(5.63^2,4) = 31.70
31.70*100 = 3170
56.3^2 = 3169.69
0.0724*100 = 7.24
sf(7.24^2,4) = 52.42
52.42/10000 = 0.005242
0.005242*1000000 = 5242
72.4^2 = 5241.76
```
