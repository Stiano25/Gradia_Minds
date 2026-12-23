# INT-8.04 · Subtract integers on a number line
Family: Integers (INT) · Level 8.04 · Hard prerequisites: INT-8.03 (add integers on a number line) · Bands 4/5/4 · KICD-checked · Status: generated draft from INT-9.02-GOLD
**Why this node:** subtracting moves the opposite way to adding: take away a positive and go left, take away a negative and go right. The famous wrong answer is −3 − 4 = 1 (treated as 4 − 3). It feeds adding and subtracting without a line (9.1) and solving equations.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| INT-8.04/s1 | Put a dot at the first number, on its own side of 0 | INT-8.02 | You started the dot on the first number, minus sign and all. |
| INT-8.04/s2 | Look at the sign of the number you take away: take away a positive, move left; take away a negative, move right | INT-8.03 | Taking away a positive moved left; taking away a negative moved right. |
| INT-8.04/s3 | Move that many steps (count the jumps, not the dots) | ROOT-whole-number-line | You counted jumps, not the dots they land on. |
| INT-8.04/s4 | Read the number you land on, with its sign | INT-8.02 | You read the landing point with the sign it had. |

## I do
**Example A (plain): Work out 2 − 6.**
1. Dot at 2.
2. Taking away 6, a positive, so move left 6 steps.
3. 2 → 1 → 0 → −1 → −2 → −3 → −4
4. 2 − 6 = **−4**
5. Check: you moved left from 2, so the answer must be less than 2. −4 is less than 2. ✓
6. ~~2 − 6 = 4~~ (margin note: "That is 6 − 2 the wrong way round. Moving left from 2 can never land on a number bigger than 2.")

**Example B (a negative taken away, in words): Imagine Nairobi is 3 °C and the top of Mt Kenya is −4 °C. How many degrees warmer is Nairobi? Work out 3 − (−4).**
1. Dot at 3.
2. Taking away −4, a negative, so move **right** 4 steps. (Take away a cold, and you are warmer.)
3. 3 → 4 → 5 → 6 → 7
4. 3 − (−4) = **7**. Nairobi is 7 degrees warmer.
5. Check: taking away a negative makes the answer bigger than 3. 7 is bigger than 3. ✓

## You do (check) — typed
**Work out (−3) − 4.** Answer: **−7**. The code accepts "-7" and "−7".
- Right with no help → skip to You do rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. 5 − 8 (s2) → dot at 5, take away a positive so move left 8: 4, 3, 2, 1, 0, −1, −2, **−3**.
2. 2 − (−3) (s2) → dot at 2, take away a negative so move right 3: 3, 4, **5**.
3. (−1) − (−4) (s1) → dot at −1 on the left of 0. Take away a negative so move right 4: 0, 1, 2, **3**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 1 − 4 (−3). A number line is shown.
- Standard: (−2) − (−5) (3), and (−6) − 3 (−9).
- Exam-style: "Imagine the temperature at 6 a.m. in Nyahururu is −2 °C. (a) It falls by 5 degrees by 7 a.m. Write this as a subtraction and find the temperature. [2 marks] (b) At noon it is 7 °C. Write a subtraction to find how many degrees higher noon is than 7 a.m. Use your answer to (a). [2 marks]" ((−2) − 5 = −7; 7 − (−7) = 14). [4 marks]

## Re-teach
- **Diagram (for answers that moved the wrong way): number line with a flip arrow.** Draw the add arrow, then flip it for subtract. Take away a positive: arrow left. Take away a negative: arrow right. Template: `numberLineJumps`.
- **Analogy (for the "negative taken away" confusion): taking away debts.** Imagine you owe KSh 4, and a friend takes that debt away from you. You are KSh 4 richer. Take away a negative, go up.
- **Other method: turn subtract into add the opposite.** 3 − (−4) is the same as 3 + 4. Fine once the line makes sense, and it leads to 9.1.

## Mistake map
| ID | Wrong answer (for (−3) − 4) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| INT-8.04/m1 | 1 | moved the wrong way for the number you take away | INT-8.04/s2 | INT-8.03 | "You take away 4, a positive. Which way does that move you?" |
| INT-8.04/m2 | −1 | ignored the minus sign on the first number | INT-8.04/s1 | INT-8.02 | "Where does the dot start? Is −3 left or right of 0?" |
| INT-8.04/m3 | 7 | added the two sizes and lost the sign | INT-8.04/s4 | INT-8.02 | "Which side of 0 did you finish? Is your answer less than −3?" |
| INT-8.04/m4 | −6 | counted the starting dot as a step, so moved one step too few | INT-8.04/s3 | ROOT-whole-number-line | "Count jumps, not dots. 4 jumps left from −3 lands where?" |

## Wording variations
"Work out", "Subtract 4 from −3", "Find −3 minus 4", "Use the number line to subtract", "Take away", "How many degrees warmer?", "difference between 3 °C and −4 °C", brackets and no brackets: −3 − 4, (−3) − 4, 3 − (−4).

## Contexts
- Kenya-ambitious: temperature gaps between Nairobi and Mt Kenya; Imagine a shopkeeper's debt being cancelled.
- World: height difference between a mountain top and the sea floor.
- Future/imagination: Imagine a space station temperature chart where day and night differ by many degrees.

## Checked sums
```sums
2-6 = -4
6-2 = 4
3-(-4) = 7
3+4 = 7
-3-4 = -7
-3+4 = 1
4-3 = 1
3-4 = -1
3+4 = 7
-3-3 = -6
-7 != 1
-7 != -1
-7 != 7
-7 != -6
5-8 = -3
2-(-3) = 5
-1-(-4) = 3
1-4 = -3
-2-(-5) = 3
-6-3 = -9
-2-5 = -7
7-(-7) = 14
```
