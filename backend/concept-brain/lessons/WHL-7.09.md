# WHL-7.09 · Divisibility tests for 3 and 9 (digit sum)
Family: Whole numbers and factors (WHL) · Level 7.09 · Hard prerequisites: ROOT-add-several-digits (add several digits) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15
**Why this node:** unlike 2, 5 and 10, the tests for 3 and 9 use all the digits: add them and look at the sum. The usual wrong answers look only at the last digit, or use the 3 test for 9. It feeds the test for 6, for 11 and prime factorisation.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| WHL-7.09/s1 | Add all the digits of the number (the digit sum). | ROOT-add-several-digits | You added all the digits to get the digit sum. |
| WHL-7.09/s2 | Divisible by 3 if the digit sum is in the 3 times table (3, 6, 9, 12, 15, 18 ...). | ROOT-multiplication-facts | You checked whether the digit sum is in the 3 times table. |
| WHL-7.09/s3 | Divisible by 9 only if the digit sum is in the 9 times table (9, 18, 27 ...). A number can pass 3 and fail 9. | stay (WHL-7.09) | You checked the digit sum against the 9 times table. |
| WHL-7.09/s4 | For a missing digit: work out the digit sum you need, then subtract the digits you can see. | stay (WHL-7.09) | You worked out the digit sum you needed, then subtracted. |

## I do
**Example A (plain): Is 2 358 divisible by 3? by 9?**
1. Add the digits: 2 + 3 + 5 + 8 = 18.
2. 18 is in the 3 table (3 × 6) so 2 358 is divisible by **3**.
3. 18 is in the 9 table (9 × 2) so 2 358 is divisible by **9**.
4. Check: 2 358 ÷ 3 = 786 and 2 358 ÷ 9 = 262.
5. ~~The last digit is 8, not 0 or 5, so 2 358 is not divisible by 3~~ (margin note: "Tests for 3 and 9 look at ALL the digits, not just the last one. 2 + 3 + 5 + 8 = 18, and 18 is in the 3 table.")

**Example B (three numbers): Sort 5 211, 4 155 and 7 405 into "divisible by 9", "divisible by 3 only" and "neither".**
1. 5 211: 5 + 2 + 1 + 1 = 9. In the 9 table. **Divisible by 9** (and 3).
2. 4 155: 4 + 1 + 5 + 5 = 15. In the 3 table, not in the 9 table. **By 3 only**.
3. 7 405: 7 + 4 + 0 + 5 = 16. Not in the 3 table. **Neither**.
4. Check: 4 155 ÷ 3 = 1 385, but 9 leaves a remainder of 6 in 4 155.

## You do (check) — typed
**The number 4 7 ■ is divisible by 9. Find the smallest digit that ■ can be.** Answer: **7**. Accept "7" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. (s2) Is 612 divisible by 3? 6 + 1 + 2 = 9, which is in the 3 table. Answer: **yes**.
2. (s3) Is 3 726 divisible by 9? 3 + 7 + 2 + 6 = 18, in the 9 table. Answer: **yes**.
3. (s4) The number 6 ■ 4 is divisible by 3. Find the smallest digit ■. 6 + 4 = 10, and the next number in the 3 table is 12, so ■ = 2. Answer: **2**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Is 45 divisible by 9? (yes)
- Standard: Find the digit ■ so that 5 ■ 3 is divisible by 9. (1)
- Exam-style: "(a) Find the sum of the digits of 3 462. [1 mark] (b) Hence say whether 3 462 is divisible by 3, and whether it is divisible by 9. [2 marks]" [3 marks] (a) 15 (b) divisible by 3, not by 9

## Re-teach
- **Diagram (for "3 test used for 9" answers): two number tracks.** A 3 table row (3, 6, 9, 12, 15, 18) and a 9 table row (9, 18, 27) with the 9 row lower inside the 3 row. A digit sum must land on the 9 row. Template: `numberLineJumps`.
- **Analogy (for "digit sum minus 9" and "typed the target" answers): filling a 9-litre jug.** Imagine you already have 11 litres in jugs. You need to reach the next full multiple of 9, which is 18. You add 18 − 11 litres, not 11 − 9.
- **Other method: divide by 9 and check for a remainder.** Works, but is slow for big numbers.

## Mistake map
| ID | Wrong answer (for the check question) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.09/m1 | 1 | used the test for three when the question was about nine | WHL-7.09/s3 | WHL-7.09, ROOT-multiplication-facts | "12 is in the 3 table but not the 9 table. For 9 you need 9, 18, 27 ..." |
| WHL-7.09/m2 | 9 | thought the missing digit must be 9 because the number is divisible by 9 | WHL-7.09/s4 | WHL-7.09 | "Add the digits of 479: is it in the 9 table? The digit sum is what matters." |
| WHL-7.09/m3 | 18 | typed the digit sum needed, not the missing digit | WHL-7.09/s4 | WHL-7.09, ROOT-add-several-digits | "18 is the target for all the digits together. What do you add to 4 + 7 to get 18?" |
| WHL-7.09/m4 | 2 | took the test number away from the digit sum instead of using the right multiple | WHL-7.09/s4 | WHL-7.09, ROOT-add-several-digits | "Add the digits of 472. Do you reach 18?" |

## Wording variations
"Is ... divisible by 3?", "Use the digit sum to test whether ... is a multiple of 9", "Find the missing digit so the number divides by 9", "State, with a reason, whether ...", "wanted vs unwanted": "Which is divisible by 3?" and "Which is not divisible by 3?"

## Contexts
- Kenya-ambitious: Imagine a school in Kisumu shares 1 746 exercise books equally among 9 classes and wants to know if any are left.
- World: some barcode and ID checks use the sum of digits.
- Future/imagination: Imagine a vault with a code that opens only if its digit sum is in the 9 table.

## Checked sums
```sums
2 + 3 + 5 + 8 = 18
digitsum(2358) = 18
3 * 6 = 18
9 * 2 = 18
2358 / 3 = 786
2358 / 9 = 262
mod(2358, 9) = 0
digitsum(5211) = 9
mod(5211, 9) = 0
digitsum(4155) = 15
mod(4155, 3) = 0
mod(4155, 9) = 6
4155 / 3 = 1385
digitsum(7405) = 16
mod(7405, 3) = 1
4 + 7 = 11
18 - 11 = 7
digitsum(477) = 18
mod(477, 9) = 0
477 / 9 = 53
digitsum(471) = 12
mod(471, 3) = 0
mod(471, 9) = 3
digitsum(479) = 20
mod(479, 9) = 2
7 != 1
7 != 9
7 != 18
11 - 9 = 2
digitsum(472) = 13
mod(472, 9) = 4
2 != 7
digitsum(612) = 9
mod(612, 3) = 0
digitsum(3726) = 18
mod(3726, 9) = 0
6 + 4 = 10
digitsum(624) = 12
mod(624, 3) = 0
digitsum(45) = 9
mod(45, 9) = 0
5 + 3 = 8
digitsum(513) = 9
513 / 9 = 57
digitsum(3462) = 15
mod(3462, 3) = 0
mod(3462, 9) = 6
```
