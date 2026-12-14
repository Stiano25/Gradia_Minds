# POW-9.07 · Zero index (a⁰ = 1)
Family: Powers and roots (POW) · Level 9.07 · Hard prerequisites: POW-9.05 (divide same base, subtract indices) · Bands 4/5/4 · Innodems-unchecked · Status: generated draft from POW-9.04-GOLD
**Why this node:** any number or letter (not 0) to the power 0 is 1. It comes straight from the divide law: aⁿ ÷ aⁿ = a^(n−n) = a⁰, and anything divided by itself is 1. The famous wrong answers are 0 (zero copies means nothing) and the number itself (the 0 ignored). It feeds negative indices (9.08). Not checked against the KICD design; flagged as Innodems-unchecked.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-9.07/s1 | Find what the 0 belongs to: only the one thing directly before it (a bracket counts as one thing) | stay (POW-9.07) | You found exactly what the zero index belonged to. |
| POW-9.07/s2 | Replace that part by 1 (a number or letter to the power 0 is 1) | POW-9.05 | You replaced the zero power with 1, not with 0. |
| POW-9.07/s3 | Finish the rest of the sum with the 1 in place (multiply, add) | ROOT-multiplication-facts | You finished the sum with your 1 in place. |

## I do
**Example A (plain): 7⁰**
1. Start with something divided by itself: 7³ ÷ 7³ = 343 ÷ 343 = 1
2. Now use the divide law on the same sum: 7³ ÷ 7³ = 7^(3 − 3) = 7⁰
3. Both are the same sum, so 7⁰ = **1**
4. Check: this works for any base, for example 12⁴ ÷ 12⁴ = 1 = 12⁰. ✓
5. ~~7⁰ = 0~~ (margin note: "Zero copies of 7 sounds like nothing, but 7³ ÷ 7³ = 1, not 0. The divide law gives 7⁰, so it must be 1.")

**Example B (the bracket decides): 4x⁰ + (4x)⁰**
1. 4x⁰: the 0 belongs only to the x, so x⁰ = 1 and this is 4 × 1 = 4
2. (4x)⁰: the bracket is one thing, so (4x)⁰ = 1
3. 4 + 1 = **5**

## You do (check) — typed
**Work out 3 × 2⁰ + 4⁰.** Answer: **4** (3 × 1 + 1). Accept "4" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. 2⁰ + 3⁰ (s2, s3) → each is 1, so 1 + 1 = **2**
2. 5a⁰ (s1) → the 0 belongs to a only: 5 × 1 = **5**
3. (5a)⁰ (s1) → the bracket is one thing: **1**

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 12⁰ (1)
- Standard: 5 × 4⁰ + 2 × 3⁰ (7)
- Exam-style: "(a) Write 6³ ÷ 6³ as a single power of 6, using the law of indices. [1 mark] (b) State the value of 6³ ÷ 6³. [1 mark] (c) Hence state the value of 6⁰, and work out 4 × 6⁰ + (4 × 6)⁰. [2 marks]" (6⁰; 1; 1, and 4 + 1 = 5). [4 marks]

## Re-teach
- **Diagram (for the "0" answers): the shrinking row.** 2³ = 8, 2² = 4, 2¹ = 2, 2⁰ = ? Each step down divides by 2, so 2⁰ = 2 ÷ 2 = 1. The row never reaches 0. Template: `indexStaircase`.
- **Other method (for the "number itself" answers): divide a number by itself.** x⁵ ÷ x⁵ is 1 by plain division, and x^(5−5) is x⁰ by the law. Same sum, so x⁰ = 1.
- **Bracket drill (for the "everything is 1" answers).** Colour the thing the 0 touches. In 3 × 2⁰ only the 2 is coloured, so the 3 stays. Template: `indexTarget`.

## Mistake map
| ID | Wrong answer (for 3 × 2⁰ + 4⁰) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| POW-9.07/m1 | 0 | took a number to the power 0 as 0 | s2 | POW-9.05 | "Try 2³ ÷ 2³. What do you get with plain division? The law gives 2⁰." |
| POW-9.07/m2 | 10 | ignored the 0 index and kept the base (3 × 2 + 4) | s2 | POW-9.05 | "2⁰ is not 2. Divide 2 by 2, then write that as a power." |
| POW-9.07/m3 | 2 | spread the 0 over 3 × 2, giving (3 × 2)⁰ = 1, and then added 1 | s1 | POW-9.07 | "The 0 touches only the 2. Is there a bracket round 3 × 2?" |
| POW-9.07/m4 | 3 | found 3 × 2⁰ = 3 and dropped the + 4⁰ | s3 | POW-9.07 | "There are two parts to add. What is 4⁰?" |

## Wording variations
"Evaluate", "Simplify", "Work out", "Write down the value of", "State the value of", "Find the value of x⁰", "Show that a⁰ = 1" (with the divide law).

## Contexts
Mostly plain algebra and numbers. One short line is fine: a pattern of doubling (1, 2, 4, 8 ...) running backwards. Use "Imagine".

## Checked sums
```sums
7^3 = 343
343/343 = 1
3-3 = 0
7^3/7^3 = 7^0
7^0 = 1
7^0 != 0
12^4/12^4 = 1
12^0 = 1
4*1+1 = 5
2^0 = 1
4^0 = 1
3*2^0+4^0 = 4
3*2^0+4^0 != 0
3*2+4 = 10
3*2+4 != 4
(3*2)^0 = 1
(3*2)^0+1 = 2
3*2^0+4^0 != 2
3*2^0 = 3
3*2^0+4^0 != 3
2^0+3^0 = 2
5*1 = 5
(5*3)^0 = 1
5*4^0+2*3^0 = 7
6^3/6^3 = 6^0
6^0 = 1
4*6^0+(4*6)^0 = 5
2^3 = 8
2^2 = 4
8/2 = 4
2/2 = 1
```
