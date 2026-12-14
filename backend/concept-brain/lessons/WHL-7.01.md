# WHL-7.01 · Place value and total value up to hundreds of millions
Family: Whole numbers and factors (WHL) · Level 7.01 · Hard prerequisites: ROOT-place-value-of-4-6-digit-numbers (place value of 4 to 6 digit numbers) · Bands 4/5/4 · KICD-checked · Status: generated draft from WHL-7.15
**Why this node:** it is the first node of the family. The new part is going past six digits and telling the place of a digit (its name) from its total value (digit × place). The famous wrong answer is giving the digit itself as its value. It feeds reading, rounding and big-number sums (7.02, 7.03, 7.04, 7.10).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| WHL-7.01/s1 | Split the number into groups of three from the right and name the groups (ones, thousands, millions) | ROOT-place-value-of-4-6-digit-numbers | You split the digits into groups of three from the right. |
| WHL-7.01/s2 | Find the place of the digit: count from the right (ones, tens, hundreds, then the next group) | ROOT-place-value-of-4-6-digit-numbers | You counted the places from the right to find the digit. |
| WHL-7.01/s3 | Total value = the digit × the place value (write the digit, then the zeros) | ROOT-multiplication-facts | You multiplied the digit by its place value. |

## I do
**Example A (plain): In 3,274,189, find the total value of the digit 7.**
1. Groups from the right: 189 (ones), 274 (thousands), 3 (millions).
2. Inside the thousands group 274, read from the right: 4 is thousands, 7 is **ten thousands**, 2 is hundred thousands.
3. Place value of the 7 is 10,000.
4. Total value = 7 × 10,000 = **70,000**
5. Check: 3,274,189 has 3 millions and 2 hundred thousands before the 7, so 7 sits in the ten thousands place.
6. ~~Total value of 7 = 7~~ (margin note: "7 is only the digit. In this number it stands for seven ten thousands, which is far more than 7.")

**Example B (two digits, then compare): In 25,306,418, find the difference between the total value of 5 and the total value of 3.**
1. Places from the right: 8 ones, 1 ten, 4 hundreds, 6 thousands, 0 ten thousands, 3 hundred thousands, 5 millions, 2 ten millions.
2. Total value of 5 = 5 × 1,000,000 = 5,000,000
3. Total value of 3 = 3 × 100,000 = 300,000
4. Difference = 5,000,000 − 300,000 = **4,700,000**
5. Check: the 5 is in the millions and the 3 is just below it, so the gap must be a bit less than 5,000,000. 4,700,000 fits.

## You do (check) — typed
**In 8,452,630, write the total value of the digit 5.** Answer: **50000** (5 is in the ten thousands place). Accept "50000". The keypad has no comma, so "50,000" is not marked wrong: show a gentle nudge "Type the number without commas, like 50000" and let them retype.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. (aimed at s3) What is the total value of the 9 in 9,162,045? → 9 is in the millions place: 9 × 1,000,000 = 9,000,000, typed **9000000**.
2. (aimed at s2) Find the total value of the 6 in 9,162,045. → count from the right: 5 ones, 4 tens, 0 hundreds, 2 thousands, 6 ten thousands. 6 × 10,000 = 60,000, typed **60000**.
3. (aimed at s1) Find the total value of the 4 in 90,042,500. → groups: 90 million, 042 thousand, 500. The 4 is the middle digit of the thousands group, so it is ten thousands. 4 × 10,000 = 40,000, typed **40000**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: What is the total value of the digit 7 in 4,758? (700)
- Standard: Give the total value of the 3 in 6,305,218. (300,000)
- Exam-style: "The number is 38,064,250. (a) Write the total value of the digit 8. [1 mark] (b) Write the total value of the digit 6. [1 mark] (c) Hence find the difference between your answers to (a) and (b). [2 marks]" (a) 8,000,000, (b) 60,000, (c) 7,940,000.

## Re-teach
- **Diagram (for "5" and "50" answers): place value chart.** Columns for ten millions to ones, with commas between groups. The number is dropped in one digit per column, then the 5 is read off with its column heading. Template: `placeValueChart`.
- **Analogy (for answers one group out, like 500,000): counting stairs.** Start on the ground floor (ones) and climb. The 5 is on the fifth step, not the sixth. Count the steps, then say the name.
- **Other method: expanded form.** Write 8,452,630 as 8,000,000 + 400,000 + 50,000 + 2,000 + 600 + 30. Each part is one total value.

## Mistake map
| ID | Wrong answer (for 8,452,630, digit 5) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| WHL-7.01/m1 | 5 | gave the digit itself as its value | s3 | ROOT-place-value-of-4-6-digit-numbers | "The digit alone is not its value. The question asks what it is worth here. Which column is it in?" |
| WHL-7.01/m2 | 50 | counted the 5 as the tens place, ignoring the commas | s2 | WHL-7.01 | "Is that big enough for a number with so many digits? Count the places from the right again." |
| WHL-7.01/m3 | 5000 | stopped at the thousands group and took the 5 as thousands | s1 | WHL-7.01 | "The digit is in that group, but not in its first place. Which place inside the group is it?" |
| WHL-7.01/m4 | 500000 | counted one place too far and named hundred thousands | s2 | WHL-7.01 | "Count the places from the right: ones, tens, hundreds, then the next group. Which one is the digit?" |

## Wording variations
"Write the total value of", "What is the value of the digit ... in the number", "Find the place value of", "Write the digit 5 in expanded form", "Find the difference between the total values of the two 4s in ...".

## Contexts
Kenya-ambitious: Imagine a county budget or a stadium crowd written with commas. World: Imagine the population of a city or the distance from Earth to the Moon in kilometres. Future/imagination: Imagine a space probe's counter reading a ten-digit number of kilometres.

## Checked sums
```sums
8*1000000 + 4*100000 + 5*10000 + 2*1000 + 6*100 + 3*10 + 0 = 8452630
7*10000 = 70000
mod(3274189,100000) - mod(3274189,10000) = 70000
5*1000000 = 5000000
3*100000 = 300000
5000000 - 300000 = 4700000
5*10000 = 50000
mod(8452630,100000) - mod(8452630,10000) = 50000
9*1000000 = 9000000
6*10000 = 60000
4*10000 = 40000
mod(90042500,100000) - mod(90042500,10000) = 40000
7*100 = 700
3*100000 = 300000
8*1000000 = 8000000
6*10000 = 60000
8000000 - 60000 = 7940000
5*1 = 5
5*10 = 50
5*1000 = 5000
5*100000 = 500000
5 != 50000
50 != 50000
5000 != 50000
500000 != 50000
```
