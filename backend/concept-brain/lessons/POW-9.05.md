# POW-9.05 · Law: divide same base, subtract indices
Family: Powers and roots (POW) · Level 9.05 · Hard prerequisites: POW-9.03 (write repeated multiplication as a power) · Bands 4/5/4 · KICD-checked · Status: generated draft from POW-9.04-GOLD
**Why this node:** the twin of the multiply law (9.04): same base on top and bottom, and the indices are subtracted, top minus bottom. The famous wrong answers are adding the indices (the 9.04 law used by habit) and dividing them (a⁶ ÷ a² = a³). It feeds the zero index (9.07) and negative indices (9.08).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-9.05/s1 | Check the bases are the same | stay (POW-9.05) | You checked that both bases were the same first. |
| POW-9.05/s2 | Subtract the indices: top index minus bottom index (a letter on its own has index 1) | POW-9.03 | You subtracted the indices, because dividing cancels the bottom copies. |
| POW-9.05/s3 | Keep the base. Divide any numbers in front. | ROOT-whole-numbers-divide | You kept the base, because cancelling never changes the base. |

## I do
**Example A (plain): 2⁷ ÷ 2³**
1. Write it out as a fraction: (2 × 2 × 2 × 2 × 2 × 2 × 2) ÷ (2 × 2 × 2)
2. Cancel three 2s from the top with the three 2s on the bottom. Four 2s are left.
3. Index: 7 − 3 = 4 → 2⁴ = **16**
4. Check: 128 ÷ 8 = 16. ✓
5. ~~a⁶ ÷ a² = a³~~ (margin note: "a⁶ is six a's. Dividing by a² cancels two of them, so four a's are left. You take away, you do not share out.")

**Example B (letters, numbers and a lone letter): 12a⁸ ÷ 4a**
1. Numbers: 12 ÷ 4 = 3
2. Letters: a⁸ ÷ a, and a on its own is a¹. So 8 − 1 = 7 → a⁷
3. **3a⁷**

## You do (check) — typed
**p⁷ ÷ p³** Answer: **p^4**. The player gives a ^ key. Accept "p^4" and "p⁴" only. "p4" is not marked wrong: show a gentle nudge "Write the power with ^, like p^4" and let them retype.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. a⁹ ÷ a⁴ (s2) → same base, subtract 9 − 4 → **a⁵**
2. 18x⁶ ÷ 6x² (s3) → 18 ÷ 6 = 3; x⁶ ÷ x² = x⁴ → **3x⁴**
3. 2⁵ ÷ 3² (s1) → the bases differ, so the law does not apply. Work out each: 32 ÷ 9 = **32/9**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 5⁶ ÷ 5² (5⁴)
- Standard: 20x⁷ ÷ 5x⁴ (4x³)
- Exam-style: "(a) Write 3⁸ ÷ 3⁵ as a single power of 3. [1 mark] (b) Use your answer to (a) to work out its value. [1 mark] (c) Given that 3ⁿ ÷ 3² = 3⁸ ÷ 3⁵, find the value of n. [1 mark]" (3³; 27; n = 5). [3 marks]

## Re-teach
- **Diagram (for "added" and "divided" answers): cancel and count.** p⁷ is seven p's on top, p³ is three p's on the bottom. Three pairs cancel. Count what is left on top: four p's. Template: `cancelStrip`.
- **Test with small numbers (for "added" answers).** 2⁵ ÷ 2² = 32 ÷ 4 = 8 = 2³. Adding would give 2⁷ = 128, which is bigger than 32. Dividing by something cannot make a whole number bigger.
- **Other method (for the minus-sign answer): count what is left.** The bigger index has more copies, so the answer stays on top. 7 − 3 is positive.

## Mistake map
| ID | Wrong answer (for p⁷ ÷ p³) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| POW-9.05/m1 | p^10 | added the indices (used the multiply law) | s2 | POW-9.03 | "Dividing cancels p's. Should there be more p's than the p⁷ you started with?" |
| POW-9.05/m2 | p^(7/3) (indices divided) | divided the indices | s2 | POW-9.03 | "Cancel three p's from seven p's. How many are left?" |
| POW-9.05/m3 | p^-4 | subtracted the other way round (3 − 7) | s2 | INT-9.01 | "There are more p's on top than on the bottom. Top index minus bottom index." |
| POW-9.05/m4 | 4 | subtracted correctly but dropped the base | s3 | POW-9.05 | "The 4 counts how many p's are left. Write the p with the 4 above it." |

## Wording variations
"Simplify", "Write as a single power", "Express as one power of 5", "Divide ... by ...", "Find n if ...", "Evaluate" (with a number base). Fraction form: "x⁸ over x³".

## Contexts
Mostly plain algebra and numbers. Exam-style questions may use a short context line: file sizes shrinking, cells halving, a number written as a power of 2 divided by another.

## Checked sums
```sums
2^7 = 128
2^3 = 8
2^4 = 16
7-3 = 4
128/8 = 16
2^7/2^3 = 2^4
6-2 = 4
6/2 = 3
6/2 != 6-2
12/4 = 3
8-1 = 7
7-3 = 4
7+3 = 10
7+3 != 7-3
7/3 != 4
3-7 = -4
3-7 != 7-3
9-4 = 5
18/6 = 3
6-2 = 4
2^5 = 32
3^2 = 9
2^5/3^2 = 32/9
5^6 = 15625
5^2 = 25
5^4 = 625
6-2 = 4
15625/25 = 625
20/5 = 4
7-4 = 3
8-5 = 3
3^3 = 27
3^8 = 6561
3^5 = 243
6561/243 = 27
3^8/3^5 = 3^3
3^5/3^2 = 27
5-2 = 3
```
