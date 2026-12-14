# WHL-7.07 · Prime and composite numbers
Family: Whole numbers and factors (WHL) · Level 7.07 · Hard prerequisites: ROOT-factors-of-a-number (factors of a number) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15
**Why this node:** a prime has exactly two factors, 1 and itself. The famous wrong answers are "9 is prime" and "1 is prime", and "any odd number is prime". It feeds prime factorisation (WHL-7.13) and so GCD and LCM.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| WHL-7.07/s1 | Rule out the easy ones: an even number bigger than 2 is composite. | WHL-7.06 | You ruled out an even number bigger than 2 as composite. |
| WHL-7.07/s2 | Test the number with the primes 2, 3, 5, 7 ... one at a time. Stop when the prime times itself is bigger than the number. If one divides exactly, the number is composite. | ROOT-factors-of-a-number | You tested small primes and stopped when one divided exactly. |
| WHL-7.07/s3 | If none divides, it is prime. Remember: 1 is neither prime nor composite, and 2 is the only even prime. | stay (WHL-7.07) | You said prime when no prime divided it. |
| WHL-7.07/s4 | For "smallest prime bigger than n": start at n + 1, move up one number at a time, test each with the steps above, and stop at the first prime. | stay (WHL-7.07) | You moved up one number at a time to the first prime. |

## I do
**Example A (plain): Is 29 prime or composite?**
1. 29 is odd, so it is not ruled out by 2.
2. Test 3: 29 ÷ 3 leaves 2. Test 5: 29 ÷ 5 leaves 4.
3. Next prime is 7, but 7 × 7 = 49 is bigger than 29, so we can stop.
4. No prime divides 29, so 29 is **prime**.
5. ~~9 is prime because it is odd~~ (margin note: "9 = 3 × 3, so 9 has three factors: 1, 3 and 9. A prime has only two. Odd does not mean prime.")

**Example B (a word question): Imagine Wanjiru has 91 beads and wants to put them in equal rows, with more than 1 bead in a row and more than 1 row. Is that possible?**
1. She can do it only if 91 is composite. Test the primes.
2. 2: 91 is odd, no. 3: 9 + 1 = 10, not in the 3 table, no. 5: ends in 1, no.
3. 7: 7 × 13 = 91. It divides exactly.
4. 91 is **composite**: 7 rows of 13 beads. Yes, it is possible.

## You do (check) — typed
**Write down the smallest prime number that is bigger than 90.** Answer: **97**. Accept "97" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. (s2) Is 57 prime? Digits add to 12, which is in the 3 table, so 3 divides 57: 3 × 19 = 57. Answer: **composite**.
2. (s3) Is 2 prime? Its only factors are 1 and 2. Answer: **prime**, the only even prime.
3. (s2) Is 101 prime? Test 2, 3, 5, 7. All leave a remainder, and 11 × 11 = 121 is bigger than 101, so stop. Answer: **prime**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Is 17 prime or composite? (prime)
- Standard: Write the smallest prime number bigger than 50. (53)
- Exam-style: "(a) List all the factors of 45. [1 mark] (b) Hence write down the prime numbers in your list. [2 marks]" [3 marks] (a) 1, 3, 5, 9, 15, 45 (b) 3 and 5

## Re-teach
- **Diagram (for "odd means prime" answers): factor rainbow.** Write 91 and draw arcs joining factor pairs: 1 and 91, 7 and 13. Any number with an arc besides 1 and itself is composite. Template: `factorRainbow`.
- **Analogy (for "went below 90" answers): a ladder.** Start on the rung 90 and climb up. The first prime you meet going up is the answer.
- **Other method: write the 3, 7 and 11 tables.** Spot multiples of small primes quickly. Fine for numbers below 100.

## Mistake map
| ID | Wrong answer (for the check question) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.07/m1 | 91 | thought 91 looks prime because it is odd and not in the 2, 3 or 5 tables | WHL-7.07/s2 | WHL-7.07, ROOT-factors-of-a-number | "Try 7 × 13. Did you test 7?" |
| WHL-7.07/m2 | 93 | took the next odd number as prime | WHL-7.07/s2 | WHL-7.07, WHL-7.06 | "Add the digits of 93: 12. Is that in the 3 table? Odd does not mean prime." |
| WHL-7.07/m3 | 95 | ruled out 2 and 3 but forgot 5 | WHL-7.07/s2 | WHL-7.07, ROOT-factors-of-a-number | "95 ends in 5. What does that tell you about dividing by 5?" |
| WHL-7.07/m4 | 89 | gave a prime below 90 | WHL-7.07/s4 | WHL-7.07 | "89 is prime, but is it bigger than 90? Read the question again." |

## Wording variations
"Is ... prime or composite?", "Write down the smallest prime bigger than ...", "State whether the number has exactly two factors", "List the prime numbers between ... and ...", "wanted vs unwanted": "Which number is prime?" and "Which number is not prime?"

## Contexts
- Kenya-ambitious: Imagine a marathon organiser in Eldoret gives runners numbers, and prize numbers are the primes.
- World: prime numbers are used to keep online messages secret.
- Future/imagination: Imagine a lock on a spaceship that opens with the 5th prime number.

## Checked sums
```sums
3 * 3 = 9
mod(9, 3) = 0
mod(29, 2) = 1
mod(29, 3) = 2
mod(29, 5) = 4
7 * 7 = 49
digitsum(91) = 10
mod(91, 3) = 1
mod(91, 5) = 1
7 * 13 = 91
mod(97, 2) = 1
mod(97, 3) = 1
mod(97, 5) = 2
mod(97, 7) = 6
10 * 10 = 100
97 != 91
91 != 97
93 = 3 * 31
digitsum(93) = 12
93 != 97
95 = 5 * 19
95 != 97
89 != 97
mod(89, 2) = 1
mod(89, 3) = 2
mod(89, 5) = 4
mod(89, 7) = 5
digitsum(57) = 12
3 * 19 = 57
mod(101, 2) = 1
mod(101, 3) = 2
mod(101, 5) = 1
mod(101, 7) = 3
11 * 11 = 121
mod(17, 2) = 1
mod(17, 3) = 2
mod(53, 2) = 1
mod(53, 3) = 2
mod(53, 5) = 3
mod(53, 7) = 4
3 * 17 = 51
2 * 26 = 52
1 * 45 = 45
3 * 15 = 45
5 * 9 = 45
mod(45, 2) = 1
mod(45, 4) = 1
mod(45, 6) = 3
mod(45, 7) = 3
mod(45, 8) = 5
```
