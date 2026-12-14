# WHL-7.03 · Round whole numbers to a given place
Family: Whole numbers and factors (WHL) · Level 7.03 · Hard prerequisites: WHL-7.01 (place value) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15
**Why this node:** the new part is rounding to any named place in big numbers, with a carry when a 9 rounds up. The famous wrong answer is rounding to the wrong place or rounding down every time (cutting the number off). It feeds estimating in 7.04 and in later decimals.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| WHL-7.03/s1 | Underline the digit in the place you are rounding to | WHL-7.01 | You underlined the digit in the rounding place. |
| WHL-7.03/s2 | Look at the digit just to its right | WHL-7.01 | You looked at the digit just to its right. |
| WHL-7.03/s3 | 5 or more: add 1 to the underlined digit. 4 or less: leave it | stay (WHL-7.03) | You added 1 or left the digit, using the next digit. |
| WHL-7.03/s4 | Change every digit to the right of it into 0 | WHL-7.01 | You changed every digit to the right into 0. |

## I do
**Example A (plain): Round 4,350 to the nearest hundred.**
1. The hundreds digit is 3. Underline it: 4,<u>3</u>50.
2. The digit to its right is 5.
3. 5 or more, so the 3 goes up to 4.
4. Everything to the right becomes 0: **4,400**
5. Check: 4,350 is 50 away from 4,400 and 50 away from 4,300. It is exactly halfway, and the rule sends halfway numbers up.
6. ~~4,350 → 4,000~~ (margin note: "4,000 is the nearest thousand, not the nearest hundred. It is 350 away. 4,400 is only 50 away.")

**Example B (word question, two places): Imagine a stadium crowd of 74,596 people. Round the crowd to the nearest thousand, then to the nearest ten thousand.**
1. Nearest thousand: the thousands digit is 4 and the digit to its right is 5, so 4 goes up to 5. Result: **75,000**
2. Nearest ten thousand: the ten thousands digit is 7 and the digit to its right is 4, so 7 stays. Result: **70,000**
3. Always round from the original number. If you rounded 75,000 you would get 80,000, which is wrong.

## You do (check) — typed
**Round 6,485,372 to the nearest hundred thousand.** Answer: **6500000** (the 4 is in the hundred thousands place and the digit to its right is 8, so 4 goes up). Accept "6500000" or "6,500,000".
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. (aimed at s1) Round 5,248,900 to the nearest million. → underline the 5 (millions); the next digit is 2, so it stays; **5,000,000**.
2. (aimed at s3) Round 36,950 to the nearest hundred. → underline the 9; the next digit is 5, so 9 goes up to 10, carry: **37,000**.
3. (aimed at s4) Round 999,500 to the nearest thousand. → underline the last 9 in the thousands; the next digit is 5, so up with a carry: **1,000,000**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: Round 7,382 to the nearest hundred. (7,400)
- Standard: Round 482,615 to the nearest ten thousand. (480,000)
- Exam-style: "Imagine a county has 3,486,720 people. (a) Round the number of people to the nearest hundred thousand. [1 mark] (b) Hence estimate how many groups of 50 people there are in the county. [1 mark] (c) Find how much the rounded number is above the real number. [1 mark]" (a) 3,500,000 (b) 70,000 (c) 13,280.

## Re-teach
- **Diagram (for answers rounded down or to the wrong place): number line with halfway mark.** A line from 6,400,000 to 6,500,000 with 6,450,000 marked. 6,485,372 is dotted to the right of halfway, so it rounds up. Template: `roundingLine`.
- **Analogy (for "keep cutting off" answers): the shop that rounds your bill.** Imagine a shop that rounds your bill to the nearest KSh 100. If your bill is 485, it is nearer 500 than 400.
- **Other method: the two neighbours.** Write the two numbers either side (6,400,000 and 6,500,000), then pick the closer one.

## Mistake map
| ID | Wrong answer (for 6,485,372 to the nearest hundred thousand) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.03/m1 | 6400000 | cut the number off and never rounded up | s3 | WHL-7.03 | "The next digit is 8. Is 6,485,372 nearer 6,400,000 or 6,500,000?" |
| WHL-7.03/m2 | 6000000 | rounded to the nearest million, the wrong place | s1 | WHL-7.01 | "The question asks for hundred thousands. Underline that digit first." |
| WHL-7.03/m3 | 6490000 | rounded to the nearest ten thousand, the wrong place | s1 | WHL-7.01 | "Count the places again: ones, tens, hundreds, thousands, ten thousands, hundred thousands." |
| WHL-7.03/m4 | 6485000 | rounded to the nearest thousand, the wrong place | s1 | WHL-7.01 | "How many zeros should a number rounded to hundred thousands end with?" |

## Wording variations
"Round off to the nearest", "Give the answer correct to the nearest", "Approximate to the nearest", "Write ... to the nearest ten thousand", "Estimate by rounding each number first".

## Contexts
Kenya-ambitious: Imagine the number of people at a national football match or a county's population in the news. World: Imagine how many visitors a museum has in a year. Future/imagination: Imagine a rover's distance counter rounded to the nearest hundred kilometres.

## Checked sums
```sums
4350 - mod(4350,100) + 100 = 4400
4350 - 4000 = 350
4400 - 4350 = 50
74596 - mod(74596,1000) + 1000 = 75000
74596 - mod(74596,10000) = 70000
80000 != 70000
5248900 - mod(5248900,1000000) = 5000000
36950 - mod(36950,100) + 100 = 37000
999500 - mod(999500,1000) + 1000 = 1000000
6485372 - mod(6485372,100000) + 100000 = 6500000
7382 - mod(7382,100) + 100 = 7400
482615 - mod(482615,10000) = 480000
3486720 - mod(3486720,100000) + 100000 = 3500000
3500000/50 = 70000
3500000 - 3486720 = 13280
6485372 - mod(6485372,100000) = 6400000
6485372 - mod(6485372,1000000) = 6000000
6485372 - mod(6485372,10000) + 10000 = 6490000
6485372 - mod(6485372,1000) = 6485000
6400000 != 6500000
6000000 != 6500000
6490000 != 6500000
6485000 != 6500000
```
