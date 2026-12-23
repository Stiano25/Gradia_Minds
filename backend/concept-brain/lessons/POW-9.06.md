# POW-9.06 · Law: power of a power
Family: Powers and roots (POW) · Level 9.06 · Hard prerequisites: POW-9.04 (multiply same base, add indices) · Bands 4/5/4 · KICD-checked · Status: generated draft from POW-9.04-GOLD
**Why this node:** a bracket with a power outside, like (a³)². This is the one place where multiplying the indices is right (3 × 2 = 6), and the famous wrong answer is adding them (a⁵), the 9.04 law used by habit. It feeds fractional indices (9.09).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-9.06/s1 | Give the outside index to every part of the bracket (number and letter) | stay (POW-9.06) | You gave the outside index to the number and the letter. |
| POW-9.06/s2 | For each letter, multiply its index by the outside index | POW-9.04 | You multiplied the indices here, instead of adding them. |
| POW-9.06/s3 | For a number in the bracket, work out the number to the outside index | POW-9.03 | You raised the number to the outside index as well. |

## I do
**Example A (plain): (2³)²**
1. The outside 2 says: write 2³ two times → 2³ × 2³
2. Add the indices: 3 + 3 = 6. That is the same as 3 × 2 = 6.
3. 2⁶ = **64**
4. Check: 2³ = 8 and 8² = 64. ✓
5. ~~(a³)² = a⁵~~ (margin note: "a³ × a³ is six a's. 3 + 2 = 5 belongs to a³ × a², two different powers side by side, not a power of a power.")

**Example B (number and letter): (2a³)²**
1. Give the 2 outside to both parts: 2² × (a³)²
2. Number: 2² = 4
3. Letter: 3 × 2 = 6 → a⁶
4. **4a⁶**

## You do (check) — typed
**(p²)⁵** Answer: **p^10**. The player gives a ^ key. Accept "p^10" and "p¹⁰" only. "p10" is not marked wrong: show a gentle nudge "Write the power with ^, like p^10" and let them retype.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. (a⁴)³ (s2) → multiply the indices, 4 × 3 → **a^12**
2. (3x²)³ (s1, s3) → 3³ = 27 and x² to the 3 is x⁶ → **27x^6**
3. (a²)³ × a² (s2, then the 9.04 law) → (a²)³ = a⁶, then a⁶ × a² adds 6 + 2 → **a^8**

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: (3²)³ (3⁶, which is 729)
- Standard: (2x⁴)³ (8x¹²)
- Exam-style: "(a) Simplify (3a²)³. [2 marks] (b) Use your answer to (a) to find the value of (3a²)³ when a = 2. [1 mark]" (27a⁶; 27 × 64 = 1728). [3 marks]

## Re-teach
- **Diagram (for "added" answers): copies of copies.** (p²)⁵ is five boxes, and each box holds p × p. Count the p's: 5 boxes of 2 p's each is 10. Template: `powerChain`.
- **Contrast pair (for "added" answers).** a³ × a² has two different powers side by side: add (3 + 2 = 5). (a³)² is one power repeated: multiply (3 × 2 = 6). Template: `lawCompare`.
- **Test with small numbers.** (2²)³ = 4³ = 64 = 2⁶. Adding would give 2⁵ = 32, which is wrong.

## Mistake map
| ID | Wrong answer (for (p²)⁵) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| POW-9.06/m1 | p^7 | added the indices | s2 | POW-9.04 | "(p²)⁵ is p² written five times. How many p's is that in total?" |
| POW-9.06/m2 | p^32 | raised the inside index to the outside index | s2 | POW-9.03 | "The indices are multiplied: 2 × 5. They are not a power of each other." |
| POW-9.06/m3 | p^25 | raised the outside index to the inside index | s2 | POW-9.03 | "Do not raise one index to the other. Two groups of five is 2 × 5." |
| POW-9.06/m4 | 10p | multiplied the indices but did not finish the answer | s2 | POW-9.03 | "The 10 counts how many p's, so it is a small number above p." |

## Wording variations
"Simplify", "Write as a single power", "Express with one index", "Find n if (aᵐ)ⁿ = ...", "Evaluate" (with a number base), "Expand and simplify" for (2a³)².

## Contexts
Mostly plain algebra and numbers. An exam-style line may use squares of squares (a square tile floor of side 2² m) or bacteria that square in number each hour. Use "Imagine".

## Checked sums
```sums
2^3 = 8
8^2 = 64
2^6 = 64
3+3 = 6
3*2 = 6
3+2 = 5
3*2 != 3+2
2^3*2^3 = 2^6
2^2 = 4
2*5 = 10
2+5 = 7
2+5 != 2*5
2^5 = 32
2^5 != 2*5
5^2 = 25
5^2 != 2*5
4*3 = 12
3^3 = 27
2*3 = 6
6+2 = 8
3^2 = 9
9^3 = 729
3^6 = 729
2^3 = 8
3*2^2 = 12
2^6 = 64
27*64 = 1728
(3*2^2)^3 = 1728
```
