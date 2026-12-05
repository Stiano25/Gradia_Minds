# INT-9.03 · Divide integers
Family: Integers (INT) · Level 9.03 · Hard prerequisites: INT-9.02 (multiply integers) · Bands 4/5/4 · KICD-checked · Status: generated draft from INT-9.02-GOLD
**Why this node:** division uses the same sign rule as multiplication, but learners rarely connect them. The famous wrong answer is that two negatives stay negative (−8 ÷ −2 = −4). The lesson teaches division as "undo the multiplication", so the sign is checked by multiplying back. It feeds combined operations (9.04) and inequalities.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| INT-9.03/s1 | Divide the sizes, ignoring the signs (bigger size ÷ smaller size) | ROOT-whole-numbers-divide | You divided the sizes and left the signs until later. |
| INT-9.03/s2 | Decide the sign: same signs give +, different signs give − | INT-9.02 | You chose the sign with the same rule as multiplying. |
| INT-9.03/s3 | Multiply your answer by the divisor; you must get the first number back | INT-9.02 | You multiplied back and got the first number again. |

## I do
**Example A (plain): Work out −12 ÷ 4.**
1. Divide the sizes: 12 ÷ 4 = 3.
2. Different signs, so the sign is negative: −3.
3. Multiply back: 4 × (−3) = −12. This is the first number, so **−3** is right.
4. ~~−12 ÷ 4 = 3~~ (margin note: "Multiply back: 4 × 3 = 12, not −12. The check catches a missing sign.")

**Example B (three numbers): Work out (−72) ÷ (−8) ÷ (−3).**
1. Left to right. First (−72) ÷ (−8): sizes 72 ÷ 8 = 9, same signs, so +9.
2. Now 9 ÷ (−3): sizes 9 ÷ 3 = 3, different signs, so **−3**.
3. Multiply back: (−3) × (−3) = 9, then 9 × (−8) = −72. Yes.

## You do (check) — typed
**Work out (−56) ÷ (−7).** Answer: **8** (sizes 56 ÷ 7 = 8; same signs, so positive). Accept "8" and "+8".
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. 45 ÷ (−9) (s2) → sizes 5; different signs → **−5**.
2. (−81) ÷ (−9) (s2) → sizes 9; same signs → **9**.
3. −54/6 (s1, s3) → a fraction bar means divide; sizes 9; different signs → −9; multiply back 6 × (−9) = −54 → **−9**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: −20 ÷ 4 (−5), (−18) ÷ (−3) (6).
- Standard: 72 ÷ (−8) (−9), (−96) ÷ (−12) (8).
- Exam-style: "Imagine the temperature in a freezer falls from 4 °C to −20 °C in 6 hours, at an even rate. (a) Find the total change in temperature. [1 mark] (b) Find the change each hour. [2 marks] (c) Find the temperature 3 hours after −20 °C if it keeps falling at the same rate. [2 marks]" (−20 − 4 = −24; −24 ÷ 6 = −4; −20 + 3 × (−4) = −32). [5 marks]

## Re-teach
- **Diagram (for the "stays negative" answer): multiplication family triangle.** Draw 7, 8 and 56 in a triangle: 7 × 8 = 56 and (−7) × (−8) = 56, so 56 ÷ (−7) = −8 and (−56) ÷ (−7) = 8. Template: `factFamilyTriangle`.
- **Analogy (for the "stays negative" answer): sharing a debt.** Imagine a group owes KSh 56 and 7 people share it equally: each owes 8. Taking 7 debts away from a pile of debts leaves a positive number of groups of debt.
- **Other method (for the "flipped" and "multiplied" answers):** write the division as a missing-number question: ? × (−7) = −56, then find ?.

## Mistake map
| ID | Wrong answer (for (−56) ÷ (−7)) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| INT-9.03/m1 | −8 | two negatives stay negative | s2 | INT-9.02 | "Multiply back: (−8) × (−7) = 56, not −56. What sign makes it work?" |
| INT-9.03/m2 | 49 | took the sizes away, 56 − 7, instead of dividing | s1 | ROOT-whole-numbers-divide | "Divide asks how many 7s fit into 56. Check: 49 × 7 is far more than 56." |
| INT-9.03/m3 | 392 | multiplied instead of dividing | s1 | INT-9.02 | "The question says divide. Check: 392 × (−7) is far bigger than −56." |
| INT-9.03/m4 | −49 | worked out (−56) − (−7) by mixing up the signs | s1 | INT-9.01 | "Divide means how many 7s are in 56. Subtracting does not answer that. Multiply back to check." |

## Wording variations
"Work out", "Find the quotient of −56 and −7", "Divide −56 by −7", "What is −56 shared by −7?", "(−56)/(−7)", "−56 ÷ −7 with no brackets".

## Contexts
Kenya-ambitious: Imagine a debt shared equally among friends, or a mobile-money fee taken in equal monthly parts. World: temperature falling at an even rate, a diver descending in equal steps. Future: Imagine a drone losing height evenly each second.

## Checked sums
```sums
12/4 = 3
-12/4 = -3
4*(-3) = -12
4*3 = 12
4*3 != -12
-12/4 != 3
(-72)/(-8) = 9
72/8 = 9
9/(-3) = -3
(-3)*(-3) = 9
9*(-8) = -72
(-56)/(-7) = 8
56/7 = 8
(-56)/(-7) != -8
(-8)*(-7) = 56
56-7 = 49
(-56)/(-7) != 49
(-56)*(-7) = 392
(-56)/(-7) != 392
(-56)-(-7) = -49
(-56)/(-7) != -49
45/(-9) = -5
(-81)/(-9) = 9
(-54)/6 = -9
6*(-9) = -54
(-20)/4 = -5
(-18)/(-3) = 6
72/(-8) = -9
(-96)/(-12) = 8
-20-4 = -24
(-24)/6 = -4
-20+3*(-4) = -32
```
