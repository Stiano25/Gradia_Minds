# WHL-7.06 · Even and odd numbers
Family: Whole numbers and factors (WHL) · Level 7.06 · Hard prerequisites: ROOT-skip-counting-in-2s (skip counting in 2s) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15
**Why this node:** the first rule-based node of the family: the ones digit alone decides even or odd, however big the number. The common wrong idea is that only numbers ending in 0 are "even", or that adding 2 to an odd number gives the next even one. It feeds the divisibility tests (WHL-7.08) and primes (WHL-7.07).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| WHL-7.06/s1 | Look at the ones digit only. Ignore every other digit. | ROOT-skip-counting-in-2s | You looked at the ones digit only. |
| WHL-7.06/s2 | Ones digit 0, 2, 4, 6 or 8 means even. Ones digit 1, 3, 5, 7 or 9 means odd. | ROOT-skip-counting-in-2s | You used the ones digit to decide even or odd. |
| WHL-7.06/s3 | For sums and products use the rules: even + even = even, odd + odd = even, odd + even = odd, odd × odd = odd, anything × even = even. | stay (WHL-7.06) | You used the sum or product rule. |
| WHL-7.06/s4 | To get the next even number: add 1 to an odd number, add 2 to an even number. Then check the ones digit of your answer. | stay (WHL-7.06) | You added 1 or 2 and checked the ones digit. |

## I do
**Example A (plain): Is 6 513 even or odd?**
1. Look at the ones digit only: 3.
2. 3 is one of 1, 3, 5, 7, 9, so 6 513 is **odd**.
3. Check: 6 512 is even, and 6 513 is one more than 6 512, so one is left over when we share in twos.
4. ~~6 513 has a 6 at the front, 6 is even, so 6 513 is even~~ (margin note: "Only the ones digit decides. The 6 is in the thousands place and tells you nothing about sharing in twos.")

**Example B (a word question): Imagine a school has 1 248 boys and 1 375 girls. Without adding first, say if the total is even or odd. Then add to check.**
1. 1 248 ends in 8, so it is even.
2. 1 375 ends in 5, so it is odd.
3. Even + odd = **odd**.
4. Check: 1 248 + 1 375 = 2 623. It ends in 3, so odd. The rule agrees.

## You do (check) — typed
**Write down the next even number after 4 837.** Answer: **4838**. Accept "4838" and "4 838".
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. (s3) Without adding, how many of these sums are even: 90 + 57, 48 + 26, 31 + 15? Type the number. → 90 + 57 is even + odd = odd. 48 + 26 is even + even = even. 31 + 15 is odd + odd = even. Answer: **2**.
2. (s3) Without multiplying, how many of these products are odd: 15 × 23, 14 × 7, 9 × 11? Type the number. → 15 × 23 is odd × odd = odd. 14 × 7 has an even number, so it is even. 9 × 11 is odd × odd = odd. Answer: **2**.
3. (s4) Write the next odd number after 2 998. → 2 998 is even, so add 1. Answer: **2999**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Is 58 odd or even? (even)
- Standard: Write the next even number after 1 099. (1100)
- Exam-style: "(a) Write down the largest even number that is smaller than 7 301. [1 mark] (b) Hence find the sum of that number and 7 301. [1 mark] (c) Write down the next even number after your answer to (b). [1 mark]" [3 marks] (a) 7 300 (b) 14 601 (c) 14 602

## Re-teach
- **Diagram (for "wrong next number" answers): pairs on a number line.** Dots 4 836, 4 837, 4 838 in a row; every second dot is shaded (even). Starting on an unshaded dot you step 1 to land on a shaded one. Template: `numberLineJumps`.
- **Analogy (for "only 0 is even" and "halved the number" answers): sharing sweets in twos.** An even number of sweets shares between two friends with none left. Count the last few sweets only: the ones digit tells you if one is left over.
- **Other method: divide by 2 and see if there is a half.** Works, but slower than looking at one digit.

## Mistake map
| ID | Wrong answer (for the check question) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.06/m1 | 4839 (4 837 + 2) | mixed up the two cases: added 2 to an odd number (or 1 to an even number) | s4 | WHL-7.06, ROOT-skip-counting-in-2s | "Adding 2 to an odd number gives another odd number. Check the ones digit of your answer: is it even?" |
| WHL-7.06/m2 | 4836 (4 837 − 1) | went to the even number below, not after | s4 | WHL-7.06 | "Your answer comes before the number in the question. 'After' means bigger. Which even number is bigger?" |
| WHL-7.06/m3 | 4840 | thought only numbers ending in 0 are even | s2 | WHL-7.06, ROOT-skip-counting-in-2s | "Even numbers end in 0, 2, 4, 6 or 8. Is there an even number sooner than yours?" |
| WHL-7.06/m4 | 2418.5 (4 837 ÷ 2) | halved the number instead of looking at the ones digit | s1 | WHL-7.06 | "You only need the ones digit. Which digit is in the ones place?" |
| WHL-7.06/m5 | 4837 (the number itself) | looked at the first digit, saw it was even, and kept the number | s1 | WHL-7.06 | "Only the ones digit decides, not the first digit. Which digit is in the ones place?" |
| WHL-7.06/m6 | none for this question: shows up in sum questions | used a wrong sum rule, for example odd + odd = odd | s3 | WHL-7.06 | "Two odd numbers make an even number: each has one left over, and the two left-overs pair up. Try 3 + 5." |
| WHL-7.06/m7 | none for this question: shows up in sum and product questions | mixed up the sum rules and the product rules | s3 | WHL-7.06 | "A sum is odd only when exactly one number is odd. A product is odd only when both are odd. Test with small numbers." |

## Wording variations
"Is the number even or odd?", "State whether ... is an even or an odd number", "Write down the next even number", "Write the odd number just before ...", "Which of these is not an even number?", "wanted vs unwanted": "Pick the even numbers" and "Pick the numbers that are not even".

## Contexts
- Kenya-ambitious: Imagine Wanjiru numbers 1 248 match tickets; tickets with even numbers go to the left gate, odd to the right gate.
- World: house numbers in a street, even on one side and odd on the other.
- Future/imagination: Imagine a robot that sorts crates on a space station by even and odd labels.

## Checked sums
```sums
6512 + 1 = 6513
mod(6512, 2) = 0
mod(6513, 2) = 1
mod(1248, 2) = 0
mod(1375, 2) = 1
1248 + 1375 = 2623
mod(2623, 2) = 1
mod(4837, 2) = 1
4837 + 1 = 4838
mod(4838, 2) = 0
90 + 57 = 147
mod(147, 2) = 1
48 + 26 = 74
mod(74, 2) = 0
31 + 15 = 46
mod(46, 2) = 0
15 * 23 = 345
mod(345, 2) = 1
14 * 7 = 98
mod(98, 2) = 0
9 * 11 = 99
mod(99, 2) = 1
2998 + 1 = 2999
mod(2999, 2) = 1
mod(58, 2) = 0
1099 + 1 = 1100
mod(1100, 2) = 0
mod(7300, 2) = 0
7300 + 1 = 7301
7300 + 7301 = 14601
mod(14601, 2) = 1
4837 + 2 = 4839
4839 != 4838
mod(4839, 2) = 1
4837 - 1 = 4836
4836 != 4838
4840 != 4838
mod(4840, 10) = 0
4837 / 2 = 2418.5
4837 != 4838
mod(4837, 2) = 1
7300 + 7301 = 14601
14601 + 1 = 14602
mod(14602, 2) = 0
2418.5 != 4838
```
