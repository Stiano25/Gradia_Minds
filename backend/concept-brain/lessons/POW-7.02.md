# POW-7.02 · Square a fraction
Family: Powers and roots (POW) · Level 7.02 · Hard prerequisites: FRAC-7.05 (multiply a fraction by a fraction), POW-7.01 (square a whole number) · Bands 4/5/4 · KICD-checked · Status: generated draft from POW-9.04-GOLD
**Why this node:** squaring a fraction means squaring the top and the bottom. The famous wrong answer is (2/3)² = 4/3, which squares only the top. It feeds square roots of fractions (7.05) and, later, areas with fractional sides.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-7.02/s1 | Write the number as one fraction (a mixed number becomes an improper fraction) | ROOT-mixed-numbers-to-improper-fractions | You made sure the number was one fraction before squaring. |
| POW-7.02/s2 | Square the top number | POW-7.01 | You squared the top number, because both copies multiply on top. |
| POW-7.02/s3 | Square the bottom number too, and keep it as the bottom | FRAC-7.05 | You squared the bottom too, keeping it as the bottom of the answer. |
| POW-7.02/s4 | Simplify if the top and bottom share a factor | ROOT-fractions-simplify-fractions | You divided top and bottom by a shared factor to simplify. |

## I do
**Example A (plain): Work out (3/5)².**
1. Two copies multiplied: 3/5 × 3/5
2. Top: 3² = 9. Bottom: 5² = 25.
3. (3/5)² = **9/25**
4. Check: 3/5 is 0.6 and 9/25 is 0.36. A fraction below 1 gets smaller when you square it. ✓
5. ~~(3/5)² = 9/5~~ (margin note: "9/5 is 1.8, bigger than 1. But 3/5 is less than 1, so its square must be less than 3/5. The bottom is squared too.")

**Example B (mixed number): Work out (1½)².**
1. Make one fraction: 1½ = 3/2
2. Top: 3² = 9. Bottom: 2² = 4.
3. (3/2)² = 9/4 = **2¼**
4. Check: 1½ is 1.5 and 1.5² = 2.25. It must sit between 1² = 1 and 2² = 4. ✓

## You do (check) — typed
**Work out (2/3)².** Answer: **4/9**. Accept "4/9" only. An unsimplified form with the same value gets a gentle nudge ("Can you write it in simplest form?") and a retype.
- Right with no help → skip to rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. (5/6)² (s2, s3) → top 5² = 25, bottom 6² = 36 → **25/36**.
2. (4/6)² (s4) → top 16, bottom 36 → 16/36. Both divide by 4 → **4/9**.
3. (2½)² (s1) → 2½ = 5/2 → top 25, bottom 4 → **25/4** (6¼).

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: (1/2)² (1/4).
- Standard: (7/10)² (49/100).
- Exam-style: "(a) Work out (3/4)². [1 mark] (b) Imagine 16 identical square cloths, each with sides of 3/4 m. Use your answer to (a) to find the total area of the 16 cloths in m². [2 marks]" (9/16; 16 × 9/16 = 9 m²). [3 marks]

## Re-teach
- **Diagram (for "squared only the top" and "squared only the bottom"): square cut into parts.** A unit square is cut into 3 by 3 = 9 equal boxes. Shade 2 by 2 = 4 of them. The shaded part is 4/9 of the square: 2² on top, 3² on the bottom. Template: `fractionSquare`.
- **Analogy (for "4/6"): half of a half.** Imagine half a loaf, then half of that. You have one quarter, 1/4. The bottom grew from 2 to 4 because it is squared too.
- **Other method: decimals.** 2/3 does not become a neat decimal, so use 1/2 = 0.5: 0.5² = 0.25 = 1/4. Same answer as (1/2)².

## Mistake map
| ID | Wrong answer (for (2/3)²) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| POW-7.02/m1 | 4/3 | squared the top and left the bottom as 3 | s3 | FRAC-7.05 | "Is 4/3 smaller than 2/3? Multiplying by a fraction below 1 gives less. The bottom is squared too." |
| POW-7.02/m2 | 2/9 | left the top and squared only the bottom | s2 | POW-7.01 | "2/3 times 2/3 has 2 × 2 on top, not 2." |
| POW-7.02/m3 | 4/6 | squared the top but doubled the bottom (3 × 2) | s3 | POW-7.01 | "The small 2 means 3 × 3, not 3 × 2." |
| POW-7.02/m4 | 6/9 | multiplied top and bottom by 3 (used the bottom as the multiplier) | s2 | FRAC-7.05 | "Multiply 2/3 by 2/3: top times top, bottom times bottom." |

## Wording variations
"Work out (2/3)²", "Find the square of 2/3", "Evaluate (2/3)²", "Express (1½)² as a mixed number", "A square has sides of 2/3 m. Find its area", "Square 2/3 and simplify".

## Contexts
- Kenya: Imagine a square vegetable bed with sides of 3/4 m; the area is 9/16 m².
- World: paper folded in half twice (each half is a fraction of the sheet).
- Future: Imagine a square solar tile with sides of 1/2 m.

## Checked sums
```sums
(3/5)^2 = 9/25
3/5*3/5 = 9/25
3^2 = 9
5^2 = 25
3/5 = 0.6
9/25 = 0.36
9/5 = 1.8
(3/5)^2 != 9/5
(1+1/2) = 3/2
(3/2)^2 = 9/4
9/4 = (2+1/4)
1.5^2 = 2.25
1^2 = 1
2^2 = 4
(2/3)^2 = 4/9
2/3*2/3 = 4/9
4/3 != 4/9
2/9 != 4/9
4/6 != 4/9
6/9 != 4/9
(2*3)/(3*3) = 6/9
(5/6)^2 = 25/36
5^2 = 25
6^2 = 36
(4/6)^2 = 16/36
16/36 = 4/9
(2+1/2) = 5/2
(5/2)^2 = 25/4
25/4 = (6+1/4)
(1/2)^2 = 1/4
(7/10)^2 = 49/100
(3/4)^2 = 9/16
16*9/16 = 9
(1/2)*(1/2) = 1/4
0.5^2 = 0.25
```
