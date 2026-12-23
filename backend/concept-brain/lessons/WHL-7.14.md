# WHL-7.14 · GCD by the factor method
Family: Whole numbers and factors (WHL) · Level 7.14 · Hard prerequisites: WHL-7.13 (prime factorisation) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15-GOLD
**Why this node:** it is the twin of LCM (7.15) with one step flipped: keep only the primes shared by every number, and take the lowest power. The famous wrong answers are the LCM (highest powers) and the product. It feeds simplifying fractions and ratios, and word problems (7.16).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| WHL-7.14/s1 | Write each number as a product of primes (index form) | WHL-7.13 | You wrote each number as a product of primes. |
| WHL-7.14/s2 | List only the primes that appear in **every** number | WHL-7.13 | You listed only the primes common to every number. |
| WHL-7.14/s3 | For each of those primes, keep its **lowest** power | stay (WHL-7.14) | You kept the lowest power of each common prime. |
| WHL-7.14/s4 | Multiply the kept powers | ROOT-multiplication-facts | You multiplied the kept powers to get the GCD. |

## I do
**Example A (plain): Find the GCD of 12 and 18.**
1. 12 = 2² × 3
2. 18 = 2 × 3²
3. Primes in both: 2 and 3
4. Lowest power of 2 is 2. Lowest power of 3 is 3.
5. GCD = 2 × 3 = **6**
6. Check: 12 ÷ 6 = 2 and 18 ÷ 6 = 3, both exact. Nothing bigger than 6 divides both.
7. ~~GCD = 2² × 3² = 36~~ (margin note: "36 is bigger than 12. A factor of 12 can never be bigger than 12. Keep the lowest powers, not the highest.")

**Example B (three numbers): Find the GCD of 60, 90 and 150.**
1. 60 = 2² × 3 × 5, 90 = 2 × 3² × 5, 150 = 2 × 3 × 5²
2. Primes in all three: 2, 3, 5. Lowest powers: 2, 3, 5.
3. GCD = 2 × 3 × 5 = **30**
4. Check: 60 ÷ 30 = 2, 90 ÷ 30 = 3, 150 ÷ 30 = 5.

## You do (check) — typed
**Find the GCD of 24 and 36.** Answer: **12** (24 = 2³ × 3, 36 = 2² × 3²; lowest powers 2² and 3). Accept "12" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. GCD of 8 and 12 (s3) → 8 = 2³, 12 = 2² × 3; only 2 is in both, lowest power 2² → **4**.
2. GCD of 20 and 45 (s2) → 20 = 2² × 5, 45 = 3² × 5; only 5 is in both → **5**. (2 and 3 are in one number each, so they are dropped.)
3. GCD of 18, 24 and 30 (s2, s4) → 18 = 2 × 3², 24 = 2³ × 3, 30 = 2 × 3 × 5; 2 and 3 are in all three, 5 is not. Lowest powers 2 and 3 → 2 × 3 = **6**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: GCD of 12 and 16 (4). Factorisations may be pre-filled.
- Standard: GCD of 84 and 126 (42).
- Exam-style: "(a) Express 84 and 90 as products of prime factors. [2 marks] (b) Hence find the GCD of 84 and 90. [1 mark] (c) Use your answer to (b) to write 84/90 in its simplest form. [1 mark]" (84 = 2² × 3 × 7, 90 = 2 × 3² × 5; 6; 14/15). [4 marks]

## Re-teach
- **Diagram (for "LCM" and "product" answers): two-circle prime diagram.** 24 = 2·2·2·3 and 36 = 2·2·3·3. Shared primes {2, 2, 3} sit in the overlap. GCD = the overlap multiplied = 2 × 2 × 3 = 12. (Everything in both circles is the LCM, 72, which is 7.15.) Template: `primeVenn`.
- **Analogy (for "dropped a prime" answers): floor tiles.** Imagine a 24 m by 36 m floor covered with square tiles, no cutting. The biggest tile is 12 m by 12 m. A bigger tile would not fit 24 m exactly.
- **Other method: list the factors** of each number and pick the biggest in both lists (1, 2, 3, 4, 6, 8, 12, 24 and 1, 2, 3, 4, 6, 9, 12, 18, 36). Fine for small numbers, slow for 84 and 126.

## Mistake map
| ID | Wrong answer (for 24 and 36) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.14/m1 | 72 | took the highest powers, which is for the LCM | s3 | WHL-7.14 | "72 is bigger than 24. Can a factor of 24 be bigger than 24?" |
| WHL-7.14/m2 | 864 | multiplied the numbers | s3 | WHL-7.14 | "A factor of 24 must be 24 or smaller. Which primes do they share?" |
| WHL-7.14/m3 | 6 | did not use the lowest power of each shared prime | s3 | WHL-7.14 | "24 and 36 both divide by 12. Is 6 the biggest? Compare 2³ and 2²." |
| WHL-7.14/m4 | 4 | kept only 2² and lost the shared 3 | s2 | WHL-7.13 | "3 is in both 24 and 36. Did it make your list?" |
| WHL-7.14/m5 | 2 | stopped after the first shared prime | s2 | WHL-7.13 | "List every prime that is in both numbers, then take the lowest power of each." |

## Wording variations
"Find the GCD", "Find the greatest common divisor", "Find the highest common factor (HCF)", "What is the largest number that divides both?", "Simplify using the common factor", "Express as a product of primes, then find ...".

## Contexts
Plain numbers dominate this node (word problems live in WHL-7.16). One short context line is fine: floor tiles, cutting ribbon or rope into equal pieces, packing identical baskets.

## Checked sums
```sums
2^2*3 = 12
2*3^2 = 18
2*3 = 6
gcd(12,18) = 6
12/6 = 2
18/6 = 3
2^2*3^2 = 36
gcd(12,18) != 36
2^2*3*5 = 60
2*3^2*5 = 90
2*3*5^2 = 150
2*3*5 = 30
gcd(gcd(60,90),150) = 30
60/30 = 2
90/30 = 3
150/30 = 5
2^3*3 = 24
2^2*3^2 = 36
2^2*3 = 12
gcd(24,36) = 12
lcm(24,36) = 72
24*36 = 864
gcd(24,36) != 72
gcd(24,36) != 864
2*3 = 6
gcd(24,36) != 6
2^2 = 4
gcd(24,36) != 4
gcd(24,36) != 2
gcd(8,12) = 4
gcd(20,45) = 5
gcd(gcd(18,24),30) = 6
gcd(12,16) = 4
gcd(84,126) = 42
2^2*3*7 = 84
2*3^2*5 = 90
gcd(84,90) = 6
84/6 = 14
90/6 = 15
```
