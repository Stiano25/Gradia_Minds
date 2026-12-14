# INT-8.02 · Represent and order integers on a number line
Family: Integers (INT) · Level 8.02 · Hard prerequisites: INT-8.01 (identify integers in real situations) · Bands 4/5/4 · KICD-checked · Status: generated draft from INT-9.02-GOLD
**Why this node:** the number line makes negatives into places you can see. The famous wrong answer is thinking −8 is bigger than −2 because 8 is bigger than 2. It feeds adding and subtracting on the line (8.03, 8.04) and the axes of graphs.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| INT-8.02/s1 | Draw the line: mark 0, positives to the right, negatives to the left, equal gaps | ROOT-whole-number-line | You drew the line with zero in the middle and negatives left. |
| INT-8.02/s2 | Place each number by its distance from 0, on its own side | INT-8.01 | You placed each number its own distance from zero. |
| INT-8.02/s3 | Read left to right: further left means smaller | stay (INT-8.02) | You read left to right, so further left was smaller. |
| INT-8.02/s4 | Write the answer in the order asked (smallest first, or largest first, or with < and >) | stay (INT-8.02) | You wrote the numbers in the order the question asked. |

## I do
**Example A (plain): Put −3, 2, −1, 0 in order, smallest first.**
1. Draw the line with 0 in the middle. Put 2 to the right. Put −1 and −3 to the left.
2. −3 is 3 steps left of 0. −1 is 1 step left of 0.
3. Read from the left: −3, −1, 0, 2.
4. Answer: **−3, −1, 0, 2**
5. Check: −1 is 2 steps to the right of −3, so −1 is bigger.
6. ~~−1, −3, 0, 2~~ (margin note: "3 is bigger than 1, but −3 is further left than −1. Think of cold: −3 °C is colder than −1 °C, so it is smaller.")

**Example B (reverse order, five numbers): Put −7, 4, −2, 0, −10 in order, largest first.**
1. Largest means furthest right, so read the line from the right.
2. Positives first: 4. Then 0. Then the negatives, closest to 0 first: −2, then −7, then −10.
3. Answer: **4, 0, −2, −7, −10**
4. Check: −10 is 10 steps left of 0, so it is the furthest left and the smallest.

## You do (check) — typed
**Which is the smallest of 3, −5, 0, −2, 4?** Answer: **−5**. The code accepts "-5" and "−5".
- Right with no help → skip to You do rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. Which number is 3 steps to the left of 1? (s2) → start at 1, move left 3: 0, −1, **−2**.
2. Which is greater, −9 or −6? (s3) → −6 is 3 steps to the right of −9, so **−6** is greater.
3. List −8, 3, −1, −4 from smallest to largest (s4) → read from the left: **−8, −4, −1, 3**. Check: −4 is 4 steps right of −8, and −1 is 3 steps right of −4.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: "Which is greater, −3 or −8?" (−3)
- Standard: "Write −6, 5, −1, 0, −9 in order, smallest first." (−9, −6, −1, 0, 5)
- Exam-style: "Imagine at 5 a.m. the temperatures were: Nyahururu −3 °C, Kericho 4 °C, Mt Kenya −11 °C, Mombasa 22 °C. (a) Write the places in order, coldest first. [2 marks] (b) How many steps on the number line are there from the coldest place to the next one on your list? [1 mark] (c) How many steps from the coldest place to the warmest? Use your answer to (b) if it helps. [1 mark]" (Mt Kenya, Nyahururu, Kericho, Mombasa; 8; 33). [4 marks]

## Re-teach
- **Diagram (for "bigger digit means bigger number" answers): horizontal number line with the cold-to-hot colour band.** Left is cold and small, right is warm and large. Drag each number to its place. Template: `numberLineDrag`.
- **Analogy (for "dropped the sign" answers): floors of a building.** Imagine floors −5 to 4. Floor −5 is the deepest basement, far below the roof level of floor 4. Lower floor = smaller number.
- **Other method: compare by sign first.** Negatives are always less than 0, positives are always more than 0. Only compare sizes when both have the same sign, and flip the result for negatives.

## Mistake map
| ID | Wrong answer (for 3, −5, 0, −2, 4) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| INT-8.02/m1 | −2 | thought −5 is bigger than −2 because 5 is bigger than 2 | INT-8.02/s3 | INT-8.02 | "Which is further left, −5 or −2? Which is colder?" |
| INT-8.02/m2 | 0 | picked the number with the smallest size, ignoring signs | INT-8.02/s3 | INT-8.02 | "Is any number on your line to the left of 0?" |
| INT-8.02/m3 | 4 | read the line from the right and chose the largest | INT-8.02/s3 | INT-8.02 | "Smallest is on the left. Which end did you read from?" |
| INT-8.02/m4 | 5 | dropped the minus sign on −5 and wrote it as 5 | INT-8.02/s2 | INT-8.01 | "Is −5 above zero or below zero? Which side does it go?" |
| INT-8.02/m5 | (for "how many steps" questions: 14 for −11 to −3) | combined the sizes the wrong way: added them when both numbers are on the same side of 0, or gave only one of the sizes | INT-8.02/s2 | INT-8.02 | "Count the steps from the first number to the second, not from 0. Are they on the same side of 0?" |

## Wording variations
"Arrange in ascending order", "Arrange in descending order", "Write in order of size, smallest first", "Which is greater, −3 or −8?", "Use < or > to compare", "Mark −4 on the number line", "Which number is 3 to the left of 1?".

## Contexts
- Kenya-ambitious: night temperatures from Mt Kenya to Mombasa; Imagine debts of different shopkeepers.
- World: sea level, depths of the ocean and heights of mountains; Antarctica is far below zero.
- Future/imagination: Imagine floors of a space tower, with basements below the ground.

## Checked sums
```sums
-1-(-3) = 2
-3 != -1
-4-(-10) = 6
0-(-10) = 10
1-3 = -2
-6-(-9) = 3
-4-(-8) = 4
-1-(-4) = 3
-3 != -8
-5 != -2
-5 != 0
-5 != 4
-5 != 5
11+3 = 14
-3-(-11) = 8
-3-(-11) = 8
22-(-11) = 33
-2-(-5) = 3
-9-(-6) = -3
```
