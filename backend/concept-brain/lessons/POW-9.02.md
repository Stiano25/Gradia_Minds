# POW-9.02 · Cube root by factor method
Family: Powers and roots (POW) · Level 9.02 · Hard prerequisites: POW-9.01 (cubes), WHL-7.13 (prime factorisation) · Bands 4/5/4 · KICD-checked · Status: generated draft from POW-9.04-GOLD
**Why this node:** a cube root is found by sharing the prime factors into three equal groups. The famous wrong answers are dividing by 3 and treating the cube root like a square root (halving the indices). It feeds fractional indices (9.09) and the volume of cubes and spheres.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-9.02/s1 | Write the number as a product of primes in index form | WHL-7.13 | You wrote the number as a product of primes. |
| POW-9.02/s2 | Divide each index by 3 (group each prime in threes) | POW-9.01 | You divided every index by three. |
| POW-9.02/s3 | Multiply the primes that are left, using the new indices | ROOT-multiplication-facts | You multiplied the primes you kept with the new indices. |

## I do
**Example A (plain): Find ∛216.**
1. 216 = 2³ × 3³
2. Each index is already 3, so each prime makes one group of three: 2 and 3.
3. ∛216 = 2 × 3 = **6**
4. Check: 6 × 6 × 6 = 216. ✓
5. ~~∛216 = 216 ÷ 3 = 72~~ (margin note: "72 × 72 × 72 is far bigger than 216. A cube root is the number that is multiplied by itself three times to make 216.")

**Example B (bigger indices): Imagine a cube-shaped store has volume 5832 m³. Find the length of one edge.**
1. 5832 = 2³ × 3⁶
2. Divide each index by 3: 2³ becomes 2¹, and 3⁶ becomes 3².
3. Edge = 2 × 3² = 2 × 9 = **18 m**
4. Check: 18 × 18 = 324, and 324 × 18 = 5832. ✓

## You do (check) — typed
**Find ∛1728.** Answer: **12** (1728 = 2⁶ × 3³; the indices become 2² and 3; 4 × 3 = 12). Accept "12" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. ∛64 → (s2) 64 = 2⁶; 6 ÷ 3 = 2, so 2² = **4**.
2. ∛3375 → (s1) 3375 = 3³ × 5³ (divide by 3 three times, then by 5 three times); 3 × 5 = **15**.
3. ∛729 → (s3) 729 = 3⁶; 6 ÷ 3 = 2, so 3² = **9**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: ∛125 (5). The prime factorisation may be pre-filled.
- Standard: ∛2744 (14).
- Exam-style: "(a) Express 3375 as a product of prime factors, in index form. [2 marks] (b) Hence find the cube root of 3375. [1 mark] (c) Imagine a cube-shaped tank holds 3375 litres. One litre is 1000 cm³. Find the length of one edge in cm. [2 marks]" (3³ × 5³; 15; 3 375 000 cm³ so the edge is 150 cm). [5 marks]

## Re-teach
- **Diagram (for "6" and "4"): the prime groups.** 2⁶ × 3³ drawn as six 2s and three 3s. Sort them into three equal piles: each pile gets two 2s and one 3. One pile is 2 × 2 × 3 = 12. Template: `primeGroups`.
- **Analogy (for 24 and 576): three equal shares.** Imagine three friends share the prime factors equally. Each friend gets the same bundle, and one bundle is the cube root. If the bundles are not equal, the number is not a perfect cube.
- **Other method: trial.** Try 10³ = 1000 and 12³ = 1728. Fine when the answer is near a round number, slow otherwise.

## Mistake map
| ID | Wrong answer (for ∛1728) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| POW-9.02/m1 | 576 | divided the number by 3 | s2 | POW-9.01 | "∛1728 is the number that, multiplied by itself three times, makes 1728. Is 576 × 576 × 576 close?" |
| POW-9.02/m2 | 6 | kept each prime once and ignored the indices (2 × 3) | s2 | WHL-7.13 | "2⁶ has six 2s, so more than one 2 goes in each group. Divide the index by 3." |
| POW-9.02/m3 | 24 | halved the indices, as for a square root (2³ × 3) | s2 | POW-9.01 | "For a cube root the indices are divided by 3, not 2. Try 24 × 24 × 24." |
| POW-9.02/m4 | 4 | worked out 2² and dropped the 3 | s3 | POW-9.02 | "3³ also gives a group: one 3. Multiply every prime you kept." |
| POW-9.02/m5 | 36 | squared the 2 and the 3 instead of dividing the indices (2² × 3²) | s2 | POW-9.01 | "Divide each index by 3. 3³ becomes 3¹, not 3²." |

## Wording variations
"Find the cube root of", "Evaluate ∛", "Find the edge of a cube whose volume is", "Express as a product of primes, then find the cube root", "Hence find", "Is ... a perfect cube?".

## Contexts
Kenya-ambitious: Imagine a cube-shaped water tank of known volume and the edge needed to build it. World: a cube-shaped shipping container volume and its edge. Future/imagination: a cube-shaped habitat on Mars with a known volume.

## Checked sums
```sums
2^3*3^3 = 216
2*3 = 6
6*6*6 = 216
216/3 = 72
72 != 6
2^3*3^6 = 5832
2*3^2 = 18
18*18 = 324
324*18 = 5832
2^6*3^3 = 1728
2^2*3 = 12
12*12*12 = 1728
1728/3 = 576
576 != 12
2*3 = 6
6 != 12
2^3*3 = 24
24 != 12
2^2 = 4
4 != 12
2^2*3^2 = 36
36 != 12
2^6 = 64
2^2 = 4
3^3*5^3 = 3375
3*5 = 15
15^3 = 3375
3^6 = 729
3^2 = 9
5^3 = 125
14^3 = 2744
3375*1000 = 3375000
15*10 = 150
150^3 = 3375000
```
