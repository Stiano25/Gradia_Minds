# WHL-7.13 · Prime factorisation
Family: Whole numbers and factors (WHL) · Level 7.13 · Hard prerequisites: WHL-7.07 (prime and composite numbers) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15-GOLD
**Why this node:** it is the first step-by-step procedure in the family: split a number into primes only. The famous wrong answer is stopping early with a composite factor such as 4 or 6. It feeds GCD and LCM (7.14, 7.15), which both start from prime factors.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| WHL-7.13/s1 | Find the smallest prime that divides the number (try 2, 3, 5, 7, 11 ...) | WHL-7.08 | You found the smallest prime that divides the number. |
| WHL-7.13/s2 | Divide, write the answer, and repeat on it until you reach 1 | ROOT-whole-numbers-divide | You divided again and again until you reached 1. |
| WHL-7.13/s3 | Check every factor in your list is prime (no 4, 6, 9 ...) | WHL-7.07 | You checked that every factor in your list was prime. |
| WHL-7.13/s4 | Write in index form (2 × 2 × 3 = 2² × 3) and multiply back to check | ROOT-multiplication-facts | You wrote the factors in index form and multiplied back. |

## I do
**Example A (plain): Write 180 as a product of prime factors.**
1. 180 ÷ 2 = 90
2. 90 ÷ 2 = 45
3. 45 is odd, so try 3: 45 ÷ 3 = 15, then 15 ÷ 3 = 5
4. 5 is prime: 5 ÷ 5 = 1. Stop.
5. 180 = 2 × 2 × 3 × 3 × 5 = **2² × 3² × 5**
6. Check: 4 × 9 × 5 = 180 ✓
7. ~~180 = 18 × 10~~ (margin note: "18 and 10 can still be split. Keep going until every factor is a prime: 2, 3 or 5.")

**Example B (bigger number): Write 3,150 as a product of prime factors in index form.**
1. 3,150 ÷ 2 = 1,575. 1,575 is odd, so no more 2s.
2. Digit sum 1 + 5 + 7 + 5 = 18, so 3 divides it: 1,575 ÷ 3 = 525, then 525 ÷ 3 = 175.
3. 175 ends in 5: 175 ÷ 5 = 35, then 35 ÷ 5 = 7. 7 is prime. Stop.
4. 3,150 = 2 × 3² × 5² × 7. Check: 2 × 9 × 25 × 7 = 3,150 ✓

## You do (check) — typed
**Write 132 as a product of prime factors in index form.** Answer: **2^2 × 3 × 11** (132 ÷ 2 = 66, ÷ 2 = 33, ÷ 3 = 11). Accept factors in any order, with x or ×; the expanded form 2 × 2 × 3 × 11 is also accepted.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. Write 60 as a product of primes. (s1, s2) → 60 ÷ 2 = 30, ÷ 2 = 15, ÷ 3 = 5. **2² × 3 × 5**. Check 4 × 3 × 5 = 60.
2. Write 98 as a product of primes. (s3) → 98 ÷ 2 = 49. 49 is not prime: 49 = 7 × 7. **2 × 7²**. Check 2 × 49 = 98. (Is 49 prime? No, 7 × 7. Test every factor.)
3. Write 330 as a product of primes. (s4) → 330 ÷ 2 = 165, ÷ 3 = 55, ÷ 5 = 11. **2 × 3 × 5 × 11**. Every prime appears once, so there are no indices. Check 2 × 3 × 5 × 11 = 330.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Write 24 as a product of primes (2³ × 3). Factor tree may be pre-drawn.
- Standard: Write 252 in index form as a product of primes (2² × 3² × 7).
- Exam-style: "(a) Express 756 as a product of prime factors in index form. [2 marks] (b) Hence find the smallest whole number k so that 756 × k is a perfect square. [2 marks]" (756 = 2² × 3³ × 7; k = 3 × 7 = 21, since 756 × 21 = 15,876 = 2² × 3⁴ × 7² = 126²). [4 marks]

## Re-teach
- **Diagram (for "stopped early" answers): factor tree.** 132 splits into 2 and 66, 66 into 2 and 33, 33 into 3 and 11. Circle each prime as it falls out; only circled numbers are in the answer. Template: `factorTree`.
- **Analogy (for "dropped a prime" answers): breaking a wall into bricks.** You stop only when every piece is a single brick that cannot be broken again. Multiply the bricks back and you must get the wall (132).
- **Other method: division ladder.** Write the number, divide by 2, 3, 5 ... down a ladder until you reach 1. Neat for 3,150, the same steps in a column.

## Mistake map
| ID | Wrong answer (for 132) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.13/m1 | 2 × 66 | stopped after one split | s2 | WHL-7.13 | "Is 66 a prime? It is even, so it divides by 2 again." |
| WHL-7.13/m2 | 4 × 3 × 11 | left a factor that is not a prime | s3 | WHL-7.07 | "4 = 2 × 2. Every factor must be a prime." |
| WHL-7.13/m3 | 2^2 × 3 | dropped one of the primes | s2 | WHL-7.13 | "Multiply back: 12 is not 132. Where did the 11 go?" |
| WHL-7.13/m4 | 3 × 44 | started at three and stopped | s1 | WHL-7.08 | "Try the smallest prime first. 132 is even, so start with 2." |
| WHL-7.13/m5 | 2 + 2 + 3 + 11 | added the primes instead of multiplying | s4 | ROOT-multiplication-facts | "Factors are multiplied: 2 × 2 × 3 × 11. The sum is 18, not 132." |

## Wording variations
"Express as a product of prime factors", "Write in index form", "Prime factorisation of", "Break into primes", "Use a factor tree to find ...", "Write 756 as a product of its prime factors, giving your answer in index form".

## Contexts
Plain numbers dominate this node. One short context line is fine: Imagine a stall owner arranging 132 oranges into equal rows (the prime factors show every possible way). World: factor trees used in coding keys. Future: Imagine a game that hides a code as the product of two primes.

## Checked sums
```sums
180/2 = 90
90/2 = 45
45/3 = 15
15/3 = 5
2^2*3^2*5 = 180
4*9*5 = 180
18*10 = 180
3150/2 = 1575
digitsum(1575) = 18
1575/3 = 525
525/3 = 175
175/5 = 35
35/5 = 7
2*3^2*5^2*7 = 3150
2*9*25*7 = 3150
132/2 = 66
66/2 = 33
33/3 = 11
2^2*3*11 = 132
2*66 = 132
4*3*11 = 132
2^2*3 = 12
2^2*3 != 132
3*44 = 132
2+2+3+11 = 18
2+2+3+11 != 132
2^2*3*5 = 60
98/2 = 49
7*7 = 49
2*7^2 = 98
2*3*5*11 = 330
2^3*3 = 24
2^2*3^2*7 = 252
2^2*3^3*7 = 756
3*7 = 21
756*21 = 15876
2^2*3^4*7^2 = 15876
sqrt(15876) = 126
```
