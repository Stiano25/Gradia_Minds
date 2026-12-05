# POW-9.01 · Cubes
Family: Powers and roots (POW) · Level 9.01 · Hard prerequisites: POW-7.01 (square a whole number) · Bands 4/5/4 · KICD-checked · Status: generated draft from POW-9.04-GOLD
**Why this node:** a cube is the square idea with one more factor. The famous wrong answer is n³ = n × 3 (7³ = 21). It feeds cube roots (9.02), repeated multiplication as a power (9.03) and the volume of a sphere (VOL-9.04).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-9.01/s1 | Write the number as three factors: n × n × n (not n × 3) | POW-7.01 | You wrote the number as three equal factors. |
| POW-9.01/s2 | Multiply the first two: n × n, which is the square | ROOT-multiplication-facts | You multiplied the first two factors to get the square. |
| POW-9.01/s3 | Multiply that result by n once more, and stop | stay (POW-9.01) | You multiplied by the base once more and stopped. |

## I do
**Example A (plain): Work out 4³.**
1. 4³ = 4 × 4 × 4
2. 4 × 4 = 16
3. 16 × 4 = **64**
4. Check: 4² = 16 and 5² = 25 are squares. A cube of 4 must be bigger than 4², so bigger than 16. 64 is. ✓
5. ~~4³ = 4 × 3 = 12~~ (margin note: "4³ is a box 4 by 4 by 4. One layer alone is 16 blocks, so 12 is too small.")

**Example B (a decimal): Work out 1.5³.**
1. 1.5³ = 1.5 × 1.5 × 1.5
2. 1.5 × 1.5 = 2.25
3. 2.25 × 1.5 = **3.375**
4. Check: 1³ = 1 and 2³ = 8. 1.5 is between 1 and 2, so its cube is between 1 and 8. 3.375 is. ✓

## You do (check) — typed
**Work out 7³.** Answer: **343** (7 × 7 = 49, 49 × 7 = 343). Accept "343" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. 9³ → (s2) 9 × 9 = 81, then 81 × 9 = **729**.
2. 10³ → (s3) 10 × 10 = 100, then 100 × 10 = **1000**. Stop after three 10s.
3. 0.3³ → (s2) 0.3 × 0.3 = 0.09, then 0.09 × 0.3 = **0.027**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 3³ (27).
- Standard: 12³ (1728).
- Exam-style: "(a) Work out 5³. [1 mark] (b) Imagine a cube-shaped box has edges 10 cm. Find its volume in cm³. [1 mark] (c) How many times bigger is the volume in (b) than the volume of a cube with edges 5 cm? [2 marks]" (125; 1000; 8). [4 marks]

## Re-teach
- **Diagram (for 49 and 2401): the layered cube.** A 7 by 7 floor of blocks is one layer (49). Stack 7 layers and count: 343. Shows that "stopping at the square" is only the first layer. Template: `cubeLayers`.
- **Analogy (for 21 and 10): a 3 × 3 × 3 puzzle cube.** It has 3 layers of 9 small cubes, so 27, not 3 × 3 = 9 and not 3 + 3 + 3. Cube means three directions, length, width and height.
- **Other method: square, then times n.** Work out n² first, then multiply by n. Same steps, written as two short lines.

## Mistake map
| ID | Wrong answer (for 7³) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| POW-9.01/m1 | 21 | multiplied the base by the index (7 × 3) | s1 | POW-9.03 | "7³ means three 7s multiplied together, not 7 times 3. Write 7 × 7 × 7." |
| POW-9.01/m2 | 49 | stopped after the square | s3 | POW-7.01 | "49 is 7². A cube needs one more 7. Multiply 49 by 7." |
| POW-9.01/m3 | 2401 | multiplied the square by itself (49 × 49) | s3 | POW-9.03 | "7³ has three 7s. 49 × 49 uses four. Multiply 49 by just one more 7." |
| POW-9.01/m4 | 10 | added the base and the index (7 + 3) | s1 | POW-9.03 | "The small 3 counts how many 7s to multiply. Write them out." |

## Wording variations
"Work out", "Find the cube of", "Evaluate", "Calculate", "What is the volume of a cube with edge ...", "Write 7 × 7 × 7 as a number".

## Contexts
Kenya-ambitious: Imagine a cube-shaped water tank with edge 2 m, how many cubic metres it holds. World: a Rubik's cube of 3 × 3 × 3 small cubes, or a dice of side 1 cm. Future/imagination: a cube-shaped 3D-printed building block on a space station.

## Checked sums
```sums
4*4 = 16
4*4*4 = 64
4^3 = 64
4*3 = 12
4^2 = 16
5^2 = 25
1.5*1.5 = 2.25
2.25*1.5 = 3.375
1.5^3 = 3.375
1^3 = 1
2^3 = 8
7*7 = 49
49*7 = 343
7^3 = 343
7*3 = 21
21 != 343
49 != 343
49*49 = 2401
2401 != 343
7+3 = 10
10 != 343
9*9 = 81
81*9 = 729
10*10 = 100
100*10 = 1000
0.3*0.3 = 0.09
0.09*0.3 = 0.027
3^3 = 27
12^3 = 1728
5^3 = 125
10^3 = 1000
1000/125 = 8
```
