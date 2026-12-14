# POW-9.09 · Fractional indices (a^(1/2), a^(1/3), a^(m/n))
Family: Powers and roots (POW) · Level 9.09 · Hard prerequisites: POW-7.04 (square root), POW-9.02 (cube root), POW-9.06 (power of a power) · Bands 4/5/4 · Innodems-unchecked · Status: generated draft from POW-9.04-GOLD
**Why this node:** a fraction index is a root and a power in one: the bottom number says which root, the top number says which power. The famous wrong answers are reading 1/2 as "half of" (16^(1/2) = 8) and swapping top and bottom. It uses the power-of-a-power law (9.06) to explain why. Not checked against the KICD design; flagged as Innodems-unchecked.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-9.09/s1 | Read the index m/n: the bottom n is the root (2 is a square root, 3 is a cube root), the top m is the power | stay (POW-9.09) | You read the bottom of the index as the root. |
| POW-9.09/s2 | Take the root first | POW-9.02 | You took the root first, before raising to the power. |
| POW-9.09/s3 | Then raise the answer to the top power m (m = 1 needs nothing more) | POW-9.03 | You raised the root to the top power after that. |

## I do
**Example A (plain): 16^(1/2)**
1. Square the index to see what it is doing: (16^(1/2))² = 16^(1/2 × 2) = 16¹ = 16 (power of a power)
2. So 16^(1/2) is the number whose square is 16
3. That is the square root: 16^(1/2) = √16 = **4**
4. Check: 4² = 16. ✓
5. ~~16^(1/2) = 8~~ (margin note: "Half of 16 is 8, but the index 1/2 is not 'half of'. Square your answer: 8² = 64, not 16.")

**Example B (a power as well): 27^(2/3)**
1. Bottom 3 → cube root. Top 2 → square.
2. Root first: ∛27 = 3
3. Then the power: 3² = 9
4. **9**

## You do (check) — typed
**Work out 64^(2/3).** Answer: **16** (∛64 = 4, then 4² = 16). Accept "16" only. The player shows the fraction index as 2/3 with a ^ key and brackets.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. 49^(1/2) (s1) → bottom 2 means square root → **7**
2. 8^(2/3) (s2, s3) → cube root of 8 is 2, then 2² → **4**
3. 100^(3/2) (s1) → bottom 2 is the root, top 3 is the power: √100 = 10, then 10³ → **1000**

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 36^(1/2) (6)
- Standard: 25^(3/2) (125)
- Exam-style: "(a) Find the value of 125^(1/3). [1 mark] (b) Use your answer to (a) to find the value of 125^(2/3). [1 mark] (c) Work out 125^(2/3) × 125^(1/3), and show that it equals 125. [2 marks]" (5; 25; 25 × 5 = 125). [4 marks]

## Re-teach
- **Diagram (for "half of" and swapped answers): the root-then-power machine.** The bottom number goes into the root slot, the top number into the power slot. 64^(2/3): root slot 3 gives 4, power slot 2 gives 16. Template: `rootPowerMachine`.
- **Test by squaring or cubing back (for "half of" answers).** If x = 16^(1/2), then x² must be 16. Only 4 does that, not 8. For ∛, cube back.
- **Other method (for "root only" or "power only" answers): the index is two jobs.** The top 2 in 2/3 is a job, and so is the bottom 3. Tick off both jobs before writing the answer.

## Mistake map
| ID | Wrong answer (for 64^(2/3)) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| POW-9.09/m1 | 4 | took the cube root and forgot the power 2 | s3 | POW-9.09 | "The index is 2/3, two jobs. You did the bottom job. What about the top number?" |
| POW-9.09/m2 | 4096 | squared 64 and forgot the root | s2 | POW-9.02 | "64² is a huge number. The bottom of the index says to take a root first." |
| POW-9.09/m3 | 512 | swapped top and bottom: square root first (8), then cubed | s1 | POW-9.09 | "The bottom is the root. 3 on the bottom means cube root." |
| POW-9.09/m4 | 128/3 | read 2/3 as "two thirds of" 64 (64 × 2/3) | s1 | POW-9.06 | "An index is not a number to multiply by. Square your answer: do you get 64?" |

## Wording variations
"Evaluate", "Work out", "Find the value of", "Express as a root" (a^(1/2) = √a), "Write ∛a as a power", "Simplify" (for a^(1/2) × a^(1/2)), "Without a calculator, find ...".

## Contexts
Mostly plain numbers. Roots and powers meet in areas and volumes: Imagine a square field of area 100 m², whose side is 100^(1/2) m, or a cube-shaped tank of volume 27 m³, whose edge is 27^(1/3) m. Use "Imagine".

## Checked sums
```sums
sqrt(16) = 4
4^2 = 16
16/2 = 8
8^2 = 64
8^2 != 16
cbrt(27) = 3
3^2 = 9
cbrt(64) = 4
cbrt(64)^2 = 16
4^3 = 64
4^2 = 16
cbrt(64) != 16
64^2 = 4096
4096 != 16
sqrt(64) = 8
8^3 = 512
512 != 16
64*2/3 = 128/3
128/3 != 16
sqrt(49) = 7
cbrt(8) = 2
2^2 = 4
sqrt(100) = 10
10^3 = 1000
sqrt(36) = 6
sqrt(25) = 5
5^3 = 125
cbrt(125) = 5
5^2 = 25
25*5 = 125
```
