# WHL-7.12 · Divisibility test for 11 (alternating sum)
Family: Whole numbers and factors (WHL) · Level 7.12 · Hard prerequisites: ROOT-add-and-subtract-whole-numbers (add and subtract whole numbers) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15-GOLD
**Why this node:** the test for 11 is new: the digits take turns being added and subtracted. The famous wrong answer is to add all the digits (the test for 3 and 9). It feeds prime factorisation (7.13), where 11 appears as a prime.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| WHL-7.12/s1 | Mark the digits as plus, minus, plus, minus ... from the left | stay (WHL-7.12) | You marked the digits plus, minus, plus, minus from the left. |
| WHL-7.12/s2 | Add the plus digits. Add the minus digits. | ROOT-add-several-digits | You added the plus digits and the minus digits. |
| WHL-7.12/s3 | Subtract the two totals | ROOT-add-and-subtract-whole-numbers | You subtracted the two totals. |
| WHL-7.12/s4 | Is the result 0 or a multiple of 11 (11, 22, -11 ...)? State the verdict. | WHL-7.09 | You checked whether the result was 0 or a multiple of 11. |

## I do
**Example A (plain): Is 2,717 divisible by 11?**
1. Mark the digits: 2 (plus), 7 (minus), 1 (plus), 7 (minus)
2. Plus digits: 2 + 1 = 3. Minus digits: 7 + 7 = 14.
3. Subtract: 3 − 14 = −11
4. −11 is a multiple of 11, so **yes, 2,717 is divisible by 11**.
5. Check: 2,717 ÷ 11 = 247, exact.
6. ~~2 + 7 + 1 + 7 = 17, not in the 11 times table, so no~~ (margin note: "Adding every digit is the test for 3 and 9. For 11 the digits take turns: add one, take away the next. 2,717 ÷ 11 = 247.")

**Example B (five digits, and a trap): Which of 80,729 and 52,614 is divisible by 11?**
1. 80,729: plus digits 8 + 7 + 9 = 24, minus digits 0 + 2 = 2. 24 − 2 = 22. 22 is 2 × 11, so **yes** (80,729 ÷ 11 = 7,339).
2. 52,614: plus digits 5 + 6 + 4 = 15, minus digits 2 + 1 = 3. 15 − 3 = 12. 12 is not 0 or a multiple of 11, so **no** (remainder 1).
3. Answer: **80,729 only**.

## You do (check) — typed
**Find the digit d so that the number 7d25 is divisible by 11.** Answer: **4** (plus digits 7 + 2 = 9, minus digits d + 5, so 9 − (d + 5) = 4 − d, which is 0 when d = 4; 7,425 ÷ 11 = 675). Accept "4" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. Is 1,452 divisible by 11? (s1, s2) → plus 1 + 5 = 6, minus 4 + 2 = 6. 6 − 6 = 0, so **yes** (1,452 ÷ 11 = 132).
2. Is 3,425 divisible by 11? (s3, s4) → plus 3 + 2 = 5, minus 4 + 5 = 9. 5 − 9 = −4. −4 is not 0 or a multiple of 11, so **no**.
3. Is 6,193 divisible by 11? (s3) → plus 6 + 9 = 15, minus 1 + 3 = 4. 15 − 4 = 11, a multiple of 11, so **yes** (6,193 ÷ 11 = 563).

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Is 121 divisible by 11? (yes: 1 + 1 = 2, 2, difference 0)
- Standard: Is 8,052 divisible by 11? (yes: 8 + 5 = 13, 0 + 2 = 2, difference 11)
- Exam-style: "(a) Find the alternating sum of 7,326 (plus, minus, plus, minus from the left). [1 mark] (b) Use (a) to decide whether 7,326 is divisible by 11. [2 marks] (c) Find the digit d so that 51d9 is divisible by 11. [2 marks]" (0; yes, since the sum is 0, and 7,326 ÷ 11 = 666; d = 5, since 5 + d − 10 = d − 5 = 0 and 5,159 ÷ 11 = 469). [5 marks]

## Re-teach
- **Diagram (for "added all the digits" answers): plus/minus digit strip.** The digits sit in boxes coloured green, red, green, red. Greens are added, reds are added, then the two totals are subtracted. Template: `altSumStrip`.
- **Analogy (for "stopped at one total" answers): the tug of war.** Plus digits pull one way, minus digits pull the other. You only know who wins, or if it is a draw, after comparing both sides.
- **Other method: subtract multiples of 11.** Take 11, 22, 33 ... away from the number and see if you land on 0. Fine for 3-digit numbers (121 − 110 = 11), slow for 80,729.

## Mistake map
| ID | Wrong answer (for 7d25) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.12/m1 | 8 | added all the digits and looked for 22 (7 + 8 + 2 + 5 = 22) | s1 | WHL-7.09 | "That is the digit sum test. For 11 the digits take turns: 7 − d + 2 − 5." |
| WHL-7.12/m2 | 0 | paired the digits as 7 + d = 2 + 5 | s1 | WHL-7.12 | "Alternate: the first and third digits go together, the second and fourth go together." |
| WHL-7.12/m3 | 1 | used the test for 3 (7 + 1 + 2 + 5 = 15) | s4 | WHL-7.09 | "15 is for the 3 times table. For 11, subtract the two totals." |
| WHL-7.12/m4 | 9 | stopped after adding the plus digits (7 + 2 = 9) | s3 | ROOT-add-and-subtract-whole-numbers | "9 is only one total. Subtract the minus digits, d + 5." |

## Wording variations
"Is it divisible by 11?", "Is it a multiple of 11?", "Use the alternating sum to test ...", "Find the missing digit so that ... is divisible by 11", "Show that 2,717 is a multiple of 11", "Write down the alternating sum".

## Contexts
Kenya-ambitious: Imagine a bank clerk checks whether KSh 2,717 notes split exactly among 11 savings group members. World: some barcodes use alternating digit sums as a check. Future: Imagine a drone counts parcels in 11 equal stacks.

## Checked sums
```sums
2+1 = 3
7+7 = 14
3-14 = -11
2717/11 = 247
mod(2717,11) = 0
8+7+9 = 24
0+2 = 2
24-2 = 22
80729/11 = 7339
5+6+4 = 15
2+1 = 3
15-3 = 12
mod(52614,11) = 1
7+2 = 9
9-(4+5) = 0
7425/11 = 675
mod(7425,11) = 0
mod(7825,11) != 0
7+8+2+5 = 22
mod(7025,11) != 0
mod(7125,11) != 0
7+1+2+5 = 15
mod(7925,11) != 0
1+5 = 6
4+2 = 6
1452/11 = 132
3+2 = 5
4+5 = 9
5-9 = -4
mod(3425,11) != 0
6+9 = 15
1+3 = 4
15-4 = 11
6193/11 = 563
8+5 = 13
8052/11 = 732
7326/11 = 666
5159/11 = 469
mod(121,11) = 0
```
