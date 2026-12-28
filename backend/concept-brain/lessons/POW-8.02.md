# POW-8.02 · Squares and square roots by calculator
Family: Powers and roots (POW) · Level 8.02 · Hard prerequisites: POW-7.04 (square root of a perfect square) · Bands 4/5/4 · KICD-checked · Status: generated draft from POW-9.04-GOLD
**Why this node:** the maths is the same as before, but now the work is keying: which key, and where the root sign stops. The famous wrong answer is √(5² + 12²) keyed so the root only covers the first term. It feeds trigonometry with a calculator (RIGHT-9.07) and the Pythagoras work.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-8.02/s1 | Choose the key that matches the sign: x² to square, √ to take a root | POW-7.04 | You picked the key that matched the sign, x² or √. |
| POW-8.02/s2 | Press √ first, key everything that sits under the root sign, then close the bracket | stay (POW-8.02) | You put everything under the root inside one bracket. |
| POW-8.02/s3 | Press = , copy the display, and round only at the end, as the question says | DEC-8.04 | You copied the display and rounded only at the end, as asked. |

## I do
**Example A (sum under a root): Use a calculator to find √(5² + 12²).**
1. Keys: √ ( 5 x² + 12 x² ) =
2. The bracket holds 25 + 144 = 169.
3. √169 = **13**.
4. Check: 13² = 169. ✓
5. ~~√5² + 12² = 149~~ (margin note: "The root only covered 5². The 12² sat outside it. The root of about 170 must be about 13, not 149.")

**Example B (rounding): Imagine a square plot has area 50 m². Find its side to 2 decimal places.**
1. Keys: √ ( 50 ) =
2. Display: 7.0710678. The third decimal place is 1, so round down.
3. Side = **7.07 m**.
4. Check: 7.07² = 49.9849, very close to 50. 7.08² = 50.1264 is further away. ✓

## You do (check) — typed
**Use a calculator to find √(8² + 15²).** Answer: **17** (64 + 225 = 289, √289 = 17). Accept "17" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. √(6² + 8²) (s2) → √ ( 6 x² + 8 x² ) = √100 = **10**. Everything is under one root.
2. 13.4² (s1) → use the x² key, not √ → **179.56**. A root would give about 3.7; a square of 13 should be about 170.
3. √200 to 1 decimal place (s3) → display 14.142... → the second decimal is 4, so **14.1**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 24² by calculator (576).
- Standard: √(2.5² + 6²) (6.5).
- Exam-style: "(a) Imagine a square field has area 90 m². Find the length of its side, to 1 decimal place. [2 marks] (b) A second square field has side 12.5 m. Find its area. [1 mark] (c) How many metres longer is the side of the second field than the side in (a)? [1 mark]" (9.5; 156.25; 3). [4 marks]

## Re-teach
- **Diagram (for 233 and 23): the bracket picture.** The √ sign drawn as a long roof over 8² + 15². Everything under the roof is worked out first. Template: `rootRoof`.
- **Analogy (for 289 and 83521): square and root are opposite buttons.** x² builds a square from its side. √ finds the side from the square. Pressing the wrong one goes the wrong way. Quick test: the side must be smaller than the area when the area is more than 1.
- **Other method: work in two steps.** Key 8² + 15² = 289 first, then take √ of the answer. This avoids the bracket problem (but do not round the 289).

## Mistake map
| ID | Wrong answer (for √(8² + 15²)) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| POW-8.02/m1 | 233 | the root covered only 8², then added 15² outside it (8 + 225) | s2 | POW-7.04 | "Everything that is under the root sign goes inside the bracket. Did 15² go inside?" |
| POW-8.02/m2 | 289 | worked out 8² + 15² and never pressed the root key | s1 | POW-7.04 | "289 is the square of the answer. What key takes you back to the side?" |
| POW-8.02/m3 | 83521 | pressed the square key where the root key was wanted | s1 | POW-7.04 | "The answer should be smaller than 289. Which key makes a number smaller here?" |
| POW-8.02/m4 | 23 | took a root of each term separately (√64 + √225) | s2 | POW-7.04 | "A root does not split over a plus sign. Add first, then take one root." |

## Wording variations
"Use a calculator to evaluate", "Find, correct to 2 decimal places", "Find the square root of the sum of", "Find the side of the square whose area is", "Calculate the length", "Give your answer correct to 3 significant figures".

## Contexts
Mostly plain numbers. Kenya-ambitious: Imagine a farmer fences a square plot and needs its side from the area. World: the diagonal of a football pitch or a phone screen. Future/imagination: a drone flies diagonally across a field and needs the distance.

## Checked sums
```sums
5^2+12^2 = 169
sqrt(5^2+12^2) = 13
13^2 = 169
5+12^2 = 149
7.07^2 = 49.9849
7.08^2 = 50.1264
8^2+15^2 = 289
sqrt(8^2+15^2) = 17
17^2 = 289
8+15^2 = 233
233 != 17
289 != 17
289^2 = 83521
83521 != 17
sqrt(64)+sqrt(225) = 23
23 != 17
6^2+8^2 = 100
sqrt(6^2+8^2) = 10
13.4^2 = 179.56
14.1^2 = 198.81
14.2^2 = 201.64
24^2 = 576
2.5^2+6^2 = 42.25
sqrt(2.5^2+6^2) = 6.5
6.5^2 = 42.25
9.5^2 = 90.25
9.4^2 = 88.36
12.5^2 = 156.25
12.5-9.5 = 3
```
