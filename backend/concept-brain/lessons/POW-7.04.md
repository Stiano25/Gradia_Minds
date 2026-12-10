# POW-7.04 · Square root of a perfect square (whole)
Family: Powers and roots (POW) · Level 7.04 · Hard prerequisites: POW-7.01 (square a whole number) · Bands 4/5/4 · KICD-checked · Status: generated draft from POW-9.04-GOLD
**Why this node:** the square root undoes the square. The famous wrong answers are halving the number (√81 = 40.5) or squaring it. For big numbers, prime factors in pairs find the root. It feeds the Pythagorean relationship and squares and roots by tables and calculator.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-7.04/s1 | Ask: which number multiplied by itself gives this one? (√ undoes squaring) | POW-7.01 | You asked what number multiplied by itself gave the number under the root. |
| POW-7.04/s2 | Find it: use a square you know, or split into prime factors and take one number from each pair | WHL-7.13 | You found the root from a square you knew or from factor pairs. |
| POW-7.04/s3 | Multiply the numbers you took from the pairs | ROOT-multiplication-facts | You multiplied the numbers you took out of the pairs. |
| POW-7.04/s4 | Check: square your answer. It must give the number back. | POW-7.01 | You squared your answer to check it gave the number back. |

## I do
**Example A (plain): Find √49.**
1. Ask: which number times itself is 49?
2. 7 × 7 = 49
3. √49 = **7**
4. Check: 7² = 49. ✓
5. ~~√49 = 24.5~~ (margin note: "24.5 is 49 ÷ 2. Square it: 24.5 × 24.5 is about 600, not 49. A root is much smaller than the number.")

**Example B (bigger number, prime factors): Find √144.**
1. 144 = 2 × 2 × 2 × 2 × 3 × 3
2. Make pairs: (2 × 2) (2 × 2) (3 × 3)
3. Take one number from each pair: 2, 2, 3
4. 2 × 2 × 3 = 12, so √144 = **12**
5. Check: 12² = 144. ✓

## You do (check) — typed
**Find √81.** Answer: **9**. Accept "9" only.
- Right with no help → skip to rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. √64 (s2) → 8 × 8 = 64 → **8**.
2. √225 (s2, s3) → 225 = 3 × 3 × 5 × 5 → pairs (3 × 3) (5 × 5) → take 3 and 5 → 3 × 5 = **15**.
3. √900 (s3, s4) → 900 = 2 × 2 × 3 × 3 × 5 × 5 → take 2, 3, 5 → 2 × 3 × 5 = 30. Check: 30² = 900 → **30**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: √36 (6).
- Standard: √196 (14).
- Exam-style: "(a) Write 324 as a product of prime factors, in index form. [1 mark] (b) Hence find √324. [2 marks] (c) Imagine a square field has an area of 324 m². Find the length of fence needed to go once round it. [1 mark]" (2² × 3⁴; 18; 4 × 18 = 72 m). [4 marks]

## Re-teach
- **Diagram (for "halved" and "squared" answers): build a square.** Arrange 81 small squares into a big square. It comes out 9 by 9. The side is the root. Template: `squareBuilder`.
- **Analogy (for "squared" answers): putting on and taking off.** Squaring puts a sock on. The root takes it off. Do both and you are back where you started.
- **Other method (for pair mistakes): factor rainbow.** Write the prime factors in a row and join equal ones in pairs. One number from each pair is the root. Template: `factorRainbow`.

## Mistake map
| ID | Wrong answer (for √81) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| POW-7.04/m1 | 40.5 | halved the number (81 ÷ 2) | s1 | POW-7.01 | "Square 40.5. Do you get 81? The root is the number that multiplies by itself to give 81." |
| POW-7.04/m2 | 6561 | squared the number instead of rooting (81 × 81) | s1 | POW-7.01 | "√ goes the other way from squaring. The root of 81 must be smaller than 81." |
| POW-7.04/m3 | 3 | split 81 into 3 × 3 × 3 × 3 and took only one 3 from the pairs | s3 | WHL-7.13 | "You took one 3 from each pair. There are two pairs. Multiply both 3s." |
| POW-7.04/m4 | 8 | picked a square next door (8 is near 9) and did not check | s4 | POW-7.01 | "Square your answer. 8 × 8 = 64. Is that 81?" |

## Wording variations
"Find √81", "Find the square root of 81", "Evaluate √81", "What number multiplied by itself gives 81?", "A square has an area of 81 cm². Find its side", "Hence find √324".

## Contexts
- Kenya: Imagine a square plot of 400 m². How long is each side?
- World: a square chessboard of 64 squares has 8 squares along each side.
- Future: Imagine a square solar farm of 900 panels laid in equal rows and columns.

## Checked sums
```sums
7*7 = 49
sqrt(49) = 7
7^2 = 49
49/2 = 24.5
24.5^2 = 600.25
24.5^2 != 49
2^4*3^2 = 144
2*2*3 = 12
sqrt(144) = 12
12^2 = 144
sqrt(81) = 9
9^2 = 81
81/2 = 40.5
sqrt(81) != 40.5
81*81 = 6561
sqrt(81) != 6561
3^4 = 81
3*3 = 9
sqrt(81) != 3
8^2 = 64
sqrt(81) != 8
sqrt(64) = 8
8*8 = 64
3^2*5^2 = 225
3*5 = 15
sqrt(225) = 15
2^2*3^2*5^2 = 900
2*3*5 = 30
30^2 = 900
sqrt(900) = 30
sqrt(36) = 6
sqrt(196) = 14
2^2*3^4 = 324
sqrt(324) = 18
4*18 = 72
```
