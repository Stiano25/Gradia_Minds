# INT-9.01 · Add and subtract integers without a number line
Family: Integers (INT) · Level 9.01 · Hard prerequisites: INT-8.03 (add integers on a number line), INT-8.04 (subtract integers on a number line) · Bands 4/5/4 · KICD-checked · Status: generated draft from INT-9.02-GOLD
**Why this node:** the number line is gone, so the learner needs a rule that works in the head. The famous wrong answers are treating −3 − 4 as 4 − 3, and reading "minus a negative" as plain minus. It feeds multiply and divide (9.02, 9.03), combined operations (9.04), graphs and motion.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| INT-9.01/s1 | Clear double signs: minus a negative becomes plus, minus a positive stays minus | INT-8.04 | You turned minus a negative into a plus sign. |
| INT-9.01/s2 | Same signs: add the sizes and keep that sign | INT-8.03 | You added the sizes and kept the same sign. |
| INT-9.01/s3 | Different signs: take the smaller size away from the bigger size | ROOT-whole-numbers-subtract | You took the smaller size away from the bigger size. |
| INT-9.01/s4 | Give the answer the sign of the bigger size | INT-8.03 | You gave the answer the sign of the bigger size. |

## I do
**Example A (plain): Work out −3 − 4.**
1. No double sign here. Read it as −3 + (−4).
2. Same signs (both negative): add the sizes, 3 + 4 = 7.
3. Keep the sign: **−7**
4. Check: start at −3 on a cold morning and go 4 colder. You must end below −3.
5. ~~−3 − 4 = 1~~ (margin note: "1 is above zero. Going colder from −3 can never end warmer than zero. Do not swap it to 4 − 3.")

**Example B (three numbers): Work out 6 − (−5) − 14.**
1. Clear the double sign: − (−5) becomes + 5. Now 6 + 5 − 14.
2. 6 + 5 = 11.
3. 11 − 14: different signs. Sizes 14 and 11, take away: 14 − 11 = 3.
4. The bigger size is 14 and it is negative, so **−3**
5. Check: −3 + 14 = 11. Yes.

## You do (check) — typed
**Work out 4 − 9 − (−3).** Answer: **−2** (4 − 9 + 3; 4 − 9 = −5; −5 + 3 = −2). Accept "−2" and "-2"; the player must accept both minus signs.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. −9 + 4 (s3, s4) → different signs; 9 − 4 = 5; the bigger size is 9, negative → **−5**.
2. 8 − (−7) (s1) → minus a negative becomes plus; 8 + 7 = **15**.
3. −2 − (−7) − 9 (s1, s3, s4) → −2 + 7 − 9; −2 + 7 = 5; 5 − 9: bigger size 9 is negative → **−4**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: −5 + 8 (3), 7 − (−2) (9).
- Standard: −14 − (−6) (−8).
- Exam-style: "Imagine the temperature in a town at midnight is −3 °C. (a) By 6 a.m. it has fallen by 4 °C. Find the temperature at 6 a.m. [1 mark] (b) By noon it has risen by 11 °C. Find the temperature at noon. [1 mark] (c) Find how many degrees warmer noon is than midnight. [2 marks]" (−7 °C; 4 °C; 4 − (−3) = 7 °C). [4 marks]

## Re-teach
- **Diagram (for "double sign" answers): sign-change ladder.** Show 7 − (−3) as "take away a debt of 3 = gain 3": the two minus signs turn into one plus. Template: `signChangeLadder`.
- **Analogy (for "lost the sign" answers): debts and money.** Imagine you have KSh 7 and owe KSh 3: you are worth 7 − 3. Imagine instead you owe 7 and have 3: you still owe, so the answer is negative. The bigger side decides the sign.
- **Other method:** go back to a quick number-line sketch for one question, then return to the rule.

## Mistake map
| ID | Wrong answer (for 4 − 9 − (−3)) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| INT-9.01/m1 | −8 | read taking away a negative as plain take away | s1 | INT-8.04 | "Taking away a negative makes the answer go up. Is −8 lower than where 4 − 9 already is?" |
| INT-9.01/m2 | 16 | added all the sizes and ignored the signs | s3 | INT-8.03 | "4 and 9 have different signs. Add only when the signs match." |
| INT-9.01/m3 | 2 | found the gap between the first two sizes and ignored their signs | s4 | INT-8.04 | "4 − 9: you owe more than you have. Is the result above zero?" |
| INT-9.01/m4 | 8 | found the gap between the first two sizes, ignored their signs, then carried on | s4 | INT-8.04 | "The bigger size in 4 − 9 is 9, and it is the minus one. What sign does the answer get?" |

## Wording variations
"Work out", "Find the value of", "Evaluate", "Simplify", "What is −7 add 3?", "Subtract −3 from 4", brackets and no brackets: 4 − (−3), 4 + 3.

## Contexts
Kenya-ambitious: Imagine a mobile-money balance after a bill (debt and balance). World: temperatures above and below zero, lifts to basement floors. Future: Imagine a diving robot going down and up in the sea.

## Checked sums
```sums
-3-4 = -7
-3+(-4) = -7
3+4 = 7
-3-4 != 1
4-3 = 1
6-(-5)-14 = -3
6+5 = 11
14-11 = 3
11-14 = -3
-3+14 = 11
4-9-(-3) = -2
4-9+3 = -2
4-9 = -5
-5+3 = -2
4-9-3 = -8
4+9+3 = 16
9-4 = 5
5-3 = 2
5+3 = 8
4-9-(-3) != -8
4-9-(-3) != 16
4-9-(-3) != 2
4-9-(-3) != 8
-9+4 = -5
8-(-7) = 15
-2-(-7)-9 = -4
-2+7 = 5
5-9 = -4
-5+8 = 3
7-(-2) = 9
-14-(-6) = -8
-3-4 = -7
-7+11 = 4
4-(-3) = 7
```
