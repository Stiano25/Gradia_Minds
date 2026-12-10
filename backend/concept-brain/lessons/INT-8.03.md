# INT-8.03 · Add integers on a number line
Family: Integers (INT) · Level 8.03 · Hard prerequisites: INT-8.02 (represent and order integers on a number line) · Bands 4/5/4 · KICD-checked · Status: generated draft from INT-9.02-GOLD
**Why this node:** adding becomes a walk on the line: positive moves right, negative moves left. The famous wrong answers are adding the sizes and ignoring the minus (−5 + 3 = 8), and losing the sign of the answer. It feeds subtracting on the line (8.04), adding without a line (9.1) and equations.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| INT-8.03/s1 | Put a dot at the first number, on its own side of 0 | INT-8.02 | You started on the first number's own side of zero. |
| INT-8.03/s2 | Look at the sign of the number you add: plus moves right, minus moves left | stay (INT-8.03) | A plus moved you right and a minus moved you left. |
| INT-8.03/s3 | Move that many steps (count the jumps, not the dots) | ROOT-whole-number-line | You counted jumps, not the dots they land on. |
| INT-8.03/s4 | Read the number you land on, with its sign | INT-8.02 | You read the landing point with the sign it had. |

## I do
**Example A (plain): Work out 2 + (−5).**
1. Dot at 2.
2. Adding −5, a negative, so move left 5 steps.
3. 2 → 1 → 0 → −1 → −2 → −3
4. 2 + (−5) = **−3**
5. Check: you moved left, so the answer must be less than 2. −3 is less than 2. ✓
6. ~~2 + (−5) = 3~~ (margin note: "3 is bigger than 2, but you moved left. The 5 steps carry you past 0 to the negative side.")

**Example B (a word question, two moves): Imagine the temperature at night is −6 °C. By midday it rises by 9 degrees, then in the evening it falls by 5 degrees. What is the evening temperature?**
1. Rises by 9 is + 9. Falls by 5 is + (−5). Write: (−6) + 9 + (−5).
2. Dot at −6. Move right 9: the first jump to 0 is 6, then 3 more past 0. Land on 3.
3. From 3, move left 5: 3 → 2 → 1 → 0 → −1 → −2. Land on −2.
4. Evening temperature = **−2 °C**
5. Check: the total change is 9 + (−5) = 4, and −6 + 4 = −2. ✓

## You do (check) — typed
**Work out (−5) + 3.** Answer: **−2**. The code accepts "-2" and "−2".
- Right with no help → skip to You do rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. 4 + (−6) (s2) → dot at 4, adding a negative so move left 6: 3, 2, 1, 0, −1, **−2**.
2. (−7) + 4 (s3) → dot at −7, move right 4. Count the jumps: −6, −5, −4, −3. Land on **−3**. (Four jumps, so do not count the dot you started on.)
3. (−3) + (−2) (s1) → dot at −3, on the left of 0. Move left 2: −4, −5. Land on **−5**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: (−2) + 5 (3). A number line is shown.
- Standard: 6 + (−9) (−3), and (−4) + (−3) (−7).
- Exam-style: "Imagine Wekesa's lift starts on floor −3, a basement. (a) It goes up 5 floors. Write the sum and find the floor. [2 marks] (b) From there it goes down 6 floors. Write a sum starting from your answer to (a) and find the floor. [2 marks]" ((−3) + 5 = 2; 2 + (−6) = −4). [4 marks]

## Re-teach
- **Diagram (for answers that ignore the minus): number line with a jump arrow.** Start dot at the first number, arrow right for +, arrow left for −. Learner drags the arrow, then reads the landing. Template: `numberLineJumps`.
- **Analogy (for sign-dropped or wrong-direction answers): money and debts.** Imagine you owe KSh 5 (−5) and someone gives you KSh 3 (+3). You still owe KSh 2: −2.
- **Other method: temperature.** Start at −5 °C. A rise of 3 degrees takes you to −2 °C.

## Mistake map
| ID | Wrong answer (for (−5) + 3) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| INT-8.03/m1 | 8 | ignored the minus and started at +5 | INT-8.03/s1 | INT-8.02 | "Where is −5 on the line, left or right of 0?" |
| INT-8.03/m2 | −8 | moved left for the 3, so both moves went left | INT-8.03/s2 | INT-8.03 | "You are adding +3. Which way does a plus move you?" |
| INT-8.03/m3 | 2 | found the gap 5 − 3 = 2 and wrote it without the sign | INT-8.03/s4 | INT-8.02 | "Did you finish left or right of 0? Check your landing point." |
| INT-8.03/m4 | −3 | counted the starting dot as step 1, so moved only 2 steps | INT-8.03/s3 | ROOT-whole-number-line | "Count jumps, not dots. 3 jumps from −5 is where?" |

## Wording variations
"Work out", "Find the sum of −5 and 3", "Use the number line to add", "Add −5 and 3", "What is −5 plus 3?", brackets and no brackets: −5 + 3, (−5) + 3, 2 + (−5), "rises by", "gains", "goes up".

## Contexts
- Kenya-ambitious: temperature changes from night to midday; lift in a tall building in Nairobi; Imagine a trader's profit and loss over a week.
- World: a submarine going up and down; a diver rising 8 m from −20 m.
- Future/imagination: Imagine a lift on a space station going between decks below and above the dock.

## Checked sums
```sums
2+(-5) = -3
-6+9 = 3
3+(-5) = -2
-6+9+(-5) = -2
9+(-5) = 4
-6+4 = -2
-5+3 = -2
5+3 = 8
-5-3 = -8
5-3 = 2
-5+2 = -3
-5 != 8
-2 != 8
-2 != -8
-2 != 2
-2 != -3
4+(-6) = -2
-7+4 = -3
-3+(-2) = -5
-2+5 = 3
6+(-9) = -3
-4+(-3) = -7
-3+5 = 2
2+(-6) = -4
```
