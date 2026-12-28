# WHL-7.08 · Divisibility tests for 2, 5 and 10
Family: Whole numbers and factors (WHL) · Level 7.08 · Hard prerequisites: WHL-7.06 (even and odd numbers) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15
**Why this node:** the ones digit tells you if a number divides by 2, 5 or 10 with nothing left over. The usual wrong answers mix up the three tests (a number ending in 5 is "divisible by 10", an even number is "divisible by 5"). It feeds the tests for 4, 8 and 6 and then factorisation.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| WHL-7.08/s1 | Look at the ones digit only. | WHL-7.06 | You looked at the ones digit only. |
| WHL-7.08/s2 | Divisible by 2: the ones digit is 0, 2, 4, 6 or 8. | WHL-7.06 | You checked the ones digit against 0, 2, 4, 6 and 8. |
| WHL-7.08/s3 | Divisible by 5: the ones digit is 0 or 5. Divisible by 10: the ones digit is 0. | stay (WHL-7.08) | You checked for 0 or 5 to test 5 and 10. |
| WHL-7.08/s4 | For "smallest number bigger than n" start at n + 1 and move up (for "largest smaller than" start at n - 1 and move down), and stop at the first number that passes the test. | stay (WHL-7.08) | You moved up or down to the first number that passed. |

## I do
**Example A (plain): Is 4 725 divisible by 2? by 5? by 10?**
1. The ones digit is 5.
2. By 2: 5 is not even, so **no**. By 5: the ones digit is 5, so **yes**.
3. By 10: the ones digit must be 0, so **no**.
4. Check: 4 725 ÷ 10 = 472.5, not a whole number.
5. ~~4 725 ends in 5, so it is divisible by 10~~ (margin note: "Ending in 5 gives 5 only. 10 needs a 0 at the end. 4 725 ÷ 10 = 472.5.")

**Example B (a word question): Imagine 2 580 pencils are packed into boxes of 2, of 5 or of 10, with none left over. Which box sizes work, and how many boxes of 10 are needed?**
1. The ones digit is 0.
2. Ones digit 0 passes the test for 2, for 5 and for 10. All three box sizes work.
3. Boxes of 10: 2 580 ÷ 10 = **258**.
4. Check: 258 × 10 = 2 580.

## You do (check) — typed
**Find the smallest number bigger than 3 862 that is divisible by 5.** Answer: **3865**. Accept "3865" and "3 865".
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. (s3) Is 1 056 divisible by 5? It ends in 6, not 0 or 5. Answer: **no**.
2. (s2) Is 8 905 divisible by 2? It ends in 5, which is odd. Answer: **no**.
3. (s3) Is 6 130 divisible by 10? It ends in 0. 6 130 ÷ 10 = 613. Answer: **yes**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Is 85 divisible by 5? (yes)
- Standard: Write the largest 4-digit number that is divisible by 5. (9995)
- Exam-style: "(a) The 4-digit number 7 2 6 ■ is divisible by 5. Write the two digits ■ could be. [1 mark] (b) Hence choose the one that makes the number divisible by 2 as well, and say if it is divisible by 10. [2 marks]" [3 marks] (a) 0 or 5 (b) 7 260, and yes it is divisible by 10

## Re-teach
- **Diagram (for 5 and 10 mix-ups): three skip-count strips.** Count by 2s, 5s and 10s along a number line and mark the ones digits you land on: 2s hit 0, 2, 4, 6, 8; 5s hit 0, 5; 10s hit 0 only. Template: `numberLineJumps`.
- **Analogy (for "added 5" answers): bundles of 5 shillings.** Imagine a coin tray in bundles of 5 coins. The next full bundle is the next number ending in 0 or 5, not the number plus 5.
- **Other method: divide and look for a remainder.** Works for any number, but slower than looking at the last digit.

## Mistake map
| ID | Wrong answer (for the check question) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.08/m1 | 3870 | mixed up the test for five with the test for ten | WHL-7.08/s3 | WHL-7.08 | "3 865 ends in 5 and 5 passes the test for 5. Is there a smaller one that works?" |
| WHL-7.08/m2 | 3864 | used the test for two when the question asked about five or ten | WHL-7.08/s2 | WHL-7.08, WHL-7.06 | "3 864 ends in 4. Does 5 go into it exactly? Check 3 864 ÷ 5." |
| WHL-7.08/m3 | 3867 (3 862 + 5) | added to or took from the number instead of finding the next one that passes | WHL-7.08/s3 | WHL-7.08 | "Adding 5 does not keep you on the 5 table. Look for a 0 or 5 at the end." |
| WHL-7.08/m4 | 3860 | went down to a number ending in 0 | WHL-7.08/s4 | WHL-7.08 | "3 860 is smaller than 3 862. The question asks for bigger." |

## Wording variations
"Is ... divisible by 2?", "Which of these numbers can be divided by 5 exactly?", "Without dividing, state whether ...", "Write the smallest number bigger than ... divisible by 10", "wanted vs unwanted": "Pick the numbers divisible by 5" and "Pick the numbers that are not divisible by 5".

## Contexts
- Kenya-ambitious: Imagine a farmer in Nakuru packs eggs in trays of 10 and wants to know if 2 580 eggs fill whole trays.
- World: a coin sorting machine groups coins in fives and tens.
- Future/imagination: Imagine a drone that delivers parcels in groups of 5 and 10.

## Checked sums
```sums
mod(4725, 2) = 1
mod(4725, 5) = 0
mod(4725, 10) = 5
4725 / 10 = 472.5
mod(2580, 2) = 0
mod(2580, 5) = 0
mod(2580, 10) = 0
2580 / 10 = 258
258 * 10 = 2580
mod(3865, 5) = 0
3862 + 3 = 3865
mod(3862, 5) = 2
mod(3870, 5) = 0
3870 != 3865
mod(3864, 5) = 4
3864 != 3865
3862 + 5 = 3867
mod(3867, 5) = 2
3867 != 3865
3860 != 3865
mod(3860, 5) = 0
mod(1056, 5) = 1
mod(8905, 2) = 1
mod(6130, 10) = 0
6130 / 10 = 613
mod(85, 5) = 0
mod(9995, 5) = 0
9995 + 5 = 10000
mod(7260, 5) = 0
mod(7265, 5) = 0
mod(7260, 2) = 0
mod(7265, 2) = 1
mod(7260, 10) = 0
```
