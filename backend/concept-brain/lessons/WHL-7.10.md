# WHL-7.10 · Divisibility tests for 4 and 8
Family: Whole numbers and factors (WHL) · Level 7.10 · Hard prerequisites: WHL-7.08 (tests for 2, 5, 10), WHL-7.01 (place value) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15
**Why this node:** for 4 look at the last two digits, for 8 look at the last three. The famous wrong answer is "124 is divisible by 8 because it is divisible by 4". Passing the test for 4 does not mean passing the test for 8. It feeds the test for 6 and prime factorisation.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| WHL-7.10/s1 | Cut off the end of the number: the last two digits for 4, the last three digits for 8. | WHL-7.01 | You cut off the last two or three digits. |
| WHL-7.10/s2 | Test for 4: is the number from the last two digits in the 4 table? (halve it twice) | WHL-7.08 | You halved twice to test the last two digits for 4. |
| WHL-7.10/s3 | Test for 8: is the number from the last three digits in the 8 table? (halve it three times) | stay (WHL-7.10) | You halved three times to test the last three digits for 8. |
| WHL-7.10/s4 | Give the verdict for each. Divisible by 8 means divisible by 4, but divisible by 4 does not mean divisible by 8. | stay (WHL-7.10) | You gave the verdict for 4 and for 8. |

## I do
**Example A (plain): Is 3 124 divisible by 4? by 8?**
1. For 4, the last two digits are 24. 24 ÷ 4 = 6, so **yes** for 4.
2. For 8, the last three digits are 124. 8 × 15 = 120, and 4 are left over, so **no** for 8.
3. Check: 3 124 ÷ 8 = 390.5, not a whole number.
4. ~~3 124 is divisible by 4, so it is divisible by 8~~ (margin note: "Everything divisible by 8 is divisible by 4, but not the other way round. 124 ÷ 8 leaves 4.")

**Example B (a word question): Imagine a school buys 2 016 exercise books. Can they be packed in boxes of 8 with none left over? How many boxes?**
1. Last three digits: 016, which is 16.
2. 16 ÷ 8 = 2, so 2 016 is divisible by 8.
3. Boxes of 8: 2 016 ÷ 8 = **252**.
4. It is also divisible by 4: 16 ÷ 4 = 4, and 2 016 ÷ 4 = 504.

## You do (check) — typed
**The number 5 ■ 1 2 is divisible by 8. Find the smallest digit that ■ can be.** Answer: **1**. Accept "1" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. (s2) Is 7 316 divisible by 4? The last two digits are 16, and 16 ÷ 4 = 4. Answer: **yes**.
2. (s2) Is 5 250 divisible by 4? The last two digits are 50, and 50 ÷ 4 = 12.5. Answer: **no**, even though it ends in 0.
3. (s3) Is 9 104 divisible by 8? The last three digits are 104, and 104 ÷ 8 = 13. Answer: **yes**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Is 48 divisible by 4? (yes)
- Standard: Is 5 328 divisible by 8? (yes, 328 ÷ 8 = 41)
- Exam-style: "(a) Write the number made by the last three digits of 7 436. [1 mark] (b) Hence say whether 7 436 is divisible by 8, and whether it is divisible by 4. [2 marks]" [3 marks] (a) 436 (b) not divisible by 8 (436 ÷ 8 = 54.5), divisible by 4 (36 ÷ 4 = 9)

## Re-teach
- **Diagram (for "passes 4 so passes 8" answers): nested boxes.** A box labelled "divisible by 8" sits fully inside a bigger box labelled "divisible by 4". 5 012 is in the big box but not the small one. Template: `nestedSets`.
- **Analogy (for "digit equals the test number" answers): halving a rope.** Imagine a rope that must be cut in half three times to give equal pieces. Check the last three digits can be halved three times with no part left.
- **Other method: halve repeatedly.** Halve the number twice for 4 or three times for 8, all whole numbers.

## Mistake map
| ID | Wrong answer (for the check question) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.10/m1 | 0 | saw 12 is divisible by 4 and stopped, so called 5 012 divisible by 8 | WHL-7.10/s3 | WHL-7.10 | "5 012 passes the test for 4. Does 8 go into 5 012? Look at the last three digits, 012." |
| WHL-7.10/m2 | 2 | wanted an even number, using the test for 2 | WHL-7.10/s2 | WHL-7.10, WHL-7.08 | "Even is only the start. For 8, test the last three digits: is 212 in the 8 table?" |
| WHL-7.10/m3 | 4 | put the digit 4 because the number is tested for 4 | WHL-7.10/s3 | WHL-7.10 | "The digit goes in the hundreds place of the last three digits. Is 412 in the 8 table?" |
| WHL-7.10/m4 | 8 | put the digit 8 because the test is for 8 | WHL-7.10/s3 | WHL-7.10, WHL-7.01 | "812 ÷ 8 leaves a remainder. Try each digit and halve 3 times." |

## Wording variations
"Is ... divisible by 4?", "Use a test to show that ... is a multiple of 8", "Find the digit that makes the number divisible by 4", "Write the smallest number bigger than ... that 8 divides exactly", "wanted vs unwanted": "Which is divisible by 4?" and "Which is not divisible by 8?"

## Contexts
- Kenya-ambitious: Imagine a bakery in Mombasa packs 2 016 buns in boxes of 8 and checks for leftovers.
- World: leap years are tested using divisibility by 4.
- Future/imagination: Imagine a robot that stacks crates in lots of 8 and 4.

## Checked sums
```sums
mod(24, 4) = 0
24 / 4 = 6
8 * 15 = 120
mod(124, 8) = 4
mod(124, 4) = 0
mod(3124, 4) = 0
mod(3124, 8) = 4
3124 / 8 = 390.5
mod(16, 8) = 0
2016 / 8 = 252
mod(2016, 8) = 0
mod(2016, 4) = 0
2016 / 4 = 504
mod(5112, 8) = 0
5112 / 8 = 639
mod(5012, 4) = 0
mod(5012, 8) = 4
mod(5212, 8) = 4
mod(5412, 8) = 4
mod(5812, 8) = 4
mod(112, 8) = 0
mod(7316, 4) = 0
mod(5250, 4) = 2
50 / 4 = 12.5
mod(9104, 8) = 0
104 / 8 = 13
mod(48, 4) = 0
mod(5328, 8) = 0
328 / 8 = 41
mod(7436, 8) = 4
436 / 8 = 54.5
mod(7436, 4) = 0
36 / 4 = 9
```
