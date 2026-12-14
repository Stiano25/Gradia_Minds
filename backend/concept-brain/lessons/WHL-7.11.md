# WHL-7.11 · Divisibility test for 6
Family: Whole numbers and factors (WHL) · Level 7.11 · Hard prerequisites: WHL-7.08 (tests for 2, 5 and 10), WHL-7.09 (tests for 3 and 9) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15-GOLD
**Why this node:** nothing new to learn, it joins two tests you already know: a number is divisible by 6 when it passes the test for 2 AND the test for 3. The famous wrong answer is to pass only one of them. It feeds prime factorisation (7.13).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| WHL-7.11/s1 | Look at the last digit: is it even (0, 2, 4, 6, 8)? | WHL-7.08 | You checked that the last digit was even. |
| WHL-7.11/s2 | Add all the digits to get the digit sum | ROOT-add-several-digits | You added all the digits to get the digit sum. |
| WHL-7.11/s3 | Is the digit sum in the 3 times table? | WHL-7.09 | You checked the digit sum against the 3 times table. |
| WHL-7.11/s4 | Divisible by 6 only if both tests pass. State the verdict. | stay (WHL-7.11) | You said yes only when both tests passed. |

## I do
**Example A (plain): Is 462 divisible by 6?**
1. Last digit is 2. It is even, so 462 passes the test for 2.
2. Digit sum: 4 + 6 + 2 = 12
3. 12 is in the 3 times table (12 = 3 × 4), so 462 passes the test for 3.
4. Both pass, so **yes, 462 is divisible by 6**.
5. Check: 462 ÷ 6 = 77, exact.
6. ~~The last digit is not 6, so 462 is not divisible by 6~~ (margin note: "The last digit does not need to be 6. A number is in the 6 times table when it is even and its digits add to a multiple of 3. 462 ÷ 6 = 77.")

**Example B (three numbers, one trap): Which of 534, 2,718 and 3,915 are divisible by 6?**
1. 534: even, and 5 + 3 + 4 = 12. Both pass. **Yes** (534 ÷ 6 = 89).
2. 2,718: even, and 2 + 7 + 1 + 8 = 18. Both pass. **Yes** (2,718 ÷ 6 = 453).
3. 3,915: digit sum 3 + 9 + 1 + 5 = 18 passes the test for 3, but the last digit 5 is odd, so it fails the test for 2. **No** (3,915 ÷ 6 = 652.5).
4. Answer: **534 and 2,718**.

## You do (check) — typed
**Find the digit d so that the number 74d is divisible by 6.** Answer: **4** (744: even, 7 + 4 + 4 = 15, and 744 ÷ 6 = 124). Accept "4" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. Is 618 divisible by 6? (s1, s2) → ends in 8, even. 6 + 1 + 8 = 15, in the 3 times table. Both pass, so **yes** (618 ÷ 6 = 103).
2. Is 735 divisible by 6? (s1, s4) → digit sum 7 + 3 + 5 = 15 passes, but 735 ends in 5, which is odd. One test fails, so **no**.
3. Find the smallest digit d so that 82d is divisible by 6. (s3) → d must be even: 0, 2, 4, 6 or 8. Digit sum 8 + 2 + d = 10 + d must be in the 3 times table: d = 2 gives 12. The digit is **2** (822 ÷ 6 = 137).

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Is 54 divisible by 6? (yes, 54 ÷ 6 = 9)
- Standard: Which of 1,236, 2,451 and 3,078 are divisible by 6? (1,236 and 3,078)
- Exam-style: "(a) Find the digit sum of 3,642. [1 mark] (b) Use your answer to (a) and the last digit to decide whether 3,642 is divisible by 6. Give a reason. [2 marks] (c) Find the largest digit d so that 3,64d is divisible by 6. [2 marks]" (15; yes, 15 is in the 3 times table and 2 is even; d = 8, since 3,648 ÷ 6 = 608). [5 marks]

## Re-teach
- **Diagram (for "only one test" answers): two-gate diagram.** A number must walk through the "even" gate and then the "digit sum in the 3 times table" gate. 747 passes the digit sum gate only and is stopped at the even gate. Template: `testGates`.
- **Analogy (for "last digit must be 6" answers): the 6 times table.** 6, 12, 18, 24, 30, 36 end in 6, 2, 8, 4, 0, 6. Every one is even, and its digits add to 6, 3, 9, 6, 3, 9, all in the 3 times table. The last digit alone tells you only about 2.
- **Other method: halve then test for 3.** Divide the number by 2; if the answer is in the 3 times table by digit sum, 6 works. Slower, but never wrong.

## Mistake map
| ID | Wrong answer (for 74d) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.11/m1 | 7 | used only the digit sum test (7 + 4 + 7 = 18) and skipped the even check | s1 | WHL-7.08 | "747 ends in 7. Is it even? 6 is in the 2 times table, so the number must be even." |
| WHL-7.11/m2 | 8 | picked the biggest even digit and never added the digits | s3 | WHL-7.09 | "748: add the digits, 7 + 4 + 8 = 19. Is 19 in the 3 times table?" |
| WHL-7.11/m3 | 6 | thought the last digit must be 6 | s4 | WHL-7.11 | "The 6 times table ends in 6, 2, 8, 4, 0. Test for 2 and for 3 instead." |
| WHL-7.11/m4 | 1 | found the digit for the 3 test and forgot the even check | s1 | WHL-7.08 | "741 is odd. Is an odd number ever in the 6 times table?" |
| WHL-7.11/m5 | 0 | took 0 as even and 'divisible by everything' without adding digits | s2 | ROOT-add-several-digits | "740: 7 + 4 + 0 = 11. Is 11 in the 3 times table?" |

## Wording variations
"Is it divisible by 6?", "Is it a multiple of 6?", "Test whether 6 divides the number exactly", "Find the digit that makes it divisible by 6", "Which of these are divisible by 6? ... which are not?", "Without dividing, show that ...".

## Contexts
Kenya-ambitious: Imagine a shop packs mandazi in boxes of 6 and wants to know if 1,236 mandazi fill boxes exactly. World: eggs in half-dozen trays. Future: Imagine robots stacking crates in rows of 6.

## Checked sums
```sums
digitsum(462) = 12
462/6 = 77
digitsum(534) = 12
534/6 = 89
digitsum(2718) = 18
2718/6 = 453
digitsum(3915) = 18
3915/6 = 652.5
mod(3915,6) = 3
digitsum(744) = 15
744/6 = 124
mod(744,6) = 0
mod(747,6) != 0
mod(748,6) != 0
mod(746,6) != 0
mod(741,6) != 0
mod(740,6) != 0
digitsum(747) = 18
digitsum(748) = 19
digitsum(740) = 11
digitsum(618) = 15
618/6 = 103
digitsum(735) = 15
mod(735,6) != 0
digitsum(822) = 12
822/6 = 137
54/6 = 9
mod(1236,6) = 0
mod(2451,6) != 0
mod(3078,6) = 0
digitsum(3642) = 15
3642/6 = 607
3648/6 = 608
digitsum(3648) = 21
```
