# DEC-8.07 · Combined operations on decimals
Family: Decimals (DEC) · Level 8.07 · Hard prerequisites: DEC-7.03 (multiply decimals), DEC-7.05 (divide by a decimal), DEC-8.04 (round to decimal places) · Bands 4/5/4 · KICD-checked · Status: generated draft from DEC-7.03-GOLD
**Why this node:** several operations in one line, with decimals in every step. The famous wrong answer is working left to right (8.4 - 0.6 x 2.5 = 19.5), and the next most common is a misplaced point in the product. It brings real-life word questions with money, and feeds interest and bills nodes.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| DEC-8.07/s1 | Do the brackets first | stay (DEC-8.07) | You worked out the brackets before anything else. |
| DEC-8.07/s2 | Then multiply and divide, left to right, using the decimal rules | DEC-7.03 | You multiplied and divided next, working left to right. |
| DEC-8.07/s3 | Then add and subtract, left to right | DEC-7.01 | You added and subtracted last, working left to right. |
| DEC-8.07/s4 | Round only at the end, as asked, and sense-check by rounding | DEC-8.04 | You rounded only at the end, as the question asked. |

## I do
**Example A (plain): Work out 3.6 + 2.4 ÷ 0.4**
1. No brackets. Division comes before adding, so do 2.4 ÷ 0.4 first.
2. Multiply both by 10: 24 ÷ 4 = 6
3. Now add: 3.6 + 6 = **9.6**
4. Sense check: 2.4 ÷ 0.4 is about 2 ÷ 0.5 = 4, or a bit more, so 3.6 + 6 is about 9 or 10. 9.6 fits.
5. ~~(3.6 + 2.4) ÷ 0.4 = 6 ÷ 0.4 = 15~~ (margin note: "That adds first. 15 is much too big: the sum is about 4 + 4 = 8, not 15. Divide before you add.")

**Example B (word, colour marks): "Imagine a pencil costs KSh 12.50 and an eraser costs KSh 8.75. Grace buys 4 pencils and 2 erasers and pays with KSh 100. Find her change."**
- Marks, one at a time: "change" circled (Asked), "KSh 12.50" and "KSh 8.75" double underline (Rate, price for one), "4 pencils", "2 erasers" and "KSh 100" solid underline (Given amount), "pays with" wavy underline (Connecting words), "Grace" greyed (Not useful).
- Equation: 100 − (4 × 12.5 + 2 × 8.75)
- Brackets: 4 × 12.5 = 50 and 2 × 8.75 = 17.5, so the bracket is 50 + 17.5 = 67.5
- Subtract: 100 − 67.5 = **KSh 32.50**
- Sense check: 4 × 12 and 2 × 9 is about 48 + 18 = 66, so change is about 34. ✓

## You do (check) — typed
**8.4 − 0.6 × 2.5** Answer: **6.9** (multiply first: 0.6 × 2.5 = 1.5, then 8.4 − 1.5). The code accepts 6.9 (and 6.90).
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. Calculate 2.5 × (4.2 − 1.7) (s1) → bracket first: 4.2 − 1.7 = 2.5, then 2.5 × 2.5 = **6.25**.
2. Find the value of 9.6 ÷ 0.3 − 0.8 × 5 (s2) → 9.6 ÷ 0.3 = 32 and 0.8 × 5 = 4, then 32 − 4 = **28**.
3. Work out 3.14 × 2.6 − 1.2, correct to 3 significant figures (s4) → 3.14 × 2.6 = 8.164, then 8.164 − 1.2 = 6.964. Round only now → **6.96**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 4.5 + 2.5 × 0.4 (5.5).
- Standard: Find 6.4 ÷ 0.8 − 0.3 × 1.5 (7.55).
- Exam-style: "Imagine rice costs KSh 18.60 per kg. Amani buys 2.5 kg. (a) Find the cost of the rice. [2 marks] (b) She pays with a KSh 100 note. Use your answer to (a) to find her change. [1 mark] (c) Write the change to 1 significant figure. [1 mark]" [4 marks] (KSh 46.50; KSh 53.50; KSh 50)

## Re-teach
- **Diagram (for the left-to-right answer): the order ladder.** Show 8.4 − 0.6 × 2.5 as a ladder: rung 1 brackets, rung 2 × and ÷, rung 3 + and −. Circle 0.6 × 2.5 and climb that rung first. Template: `orderLadder`.
- **Analogy (for misplaced points): the shopping bill.** Imagine you have KSh 8.40 and buy 2.5 items at KSh 0.60 each: first work out what the items cost (multiply), then take that from your money (subtract).
- **Other method: write each part on its own line.** Work 0.6 × 2.5 on a line of its own (6 × 25 = 150, two places, 1.50), then put 1.5 back in the sum. This uses DEC-7.03.

## Mistake map
| ID | Wrong answer (for 8.4 − 0.6 × 2.5) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| DEC-8.07/m1 | 19.5 | worked left to right: (8.4 − 0.6) × 2.5 | s2 | DEC-8.07 | "Multiply comes before subtract. Is 0.6 x 2.5 bigger or smaller than 8.4?" |
| DEC-8.07/m2 | -6.6 | forgot the point in the product: 0.6 × 2.5 = 15 | s2 | DEC-7.03 | "0.6 of 2.5 is less than 2.5. Is 15 reasonable?" |
| DEC-8.07/m3 | 8.25 | counted only 2 places in the product: 0.6 × 2.5 = 0.15 | s2 | DEC-7.03 | "Count the places in both numbers: 1 + 1 = 2. 6 × 25 = 150, so 1.50." |
| DEC-8.07/m4 | -6.9 | subtracted the wrong way round: 1.5 − 8.4 | s3 | DEC-8.07 | "You start with 8.4 and take 1.5 away. Is the answer bigger or smaller than 8.4?" |
| DEC-8.07/m5 | 9.9 | added the product instead of subtracting it | s3 | DEC-8.07 | "Read the sign between 8.4 and 0.6 x 2.5. Is it + or −?" |

## Wording variations
"Work out", "Calculate", "Find the value of", "Evaluate", "Simplify and give your answer to 2 decimal places", "Find the change". Wanted and unwanted pair: "how much did she spend" (the total cost) and "how much change did she get" (what is left).

## Contexts
Kenya-ambitious: Imagine a school shop sells exercise books at KSh 35.50 and pens at KSh 12.25; work out the bill and the change. World: Imagine a recipe uses 0.75 kg of flour for 6 people, scaled to 9 people. Future: Imagine a delivery drone uses 0.35 units of charge per km and 0.12 per minute of hovering.

## Word-question marks
| Phrase | Role |
|---|---|
| "a pencil costs KSh 12.50" | Rate |
| "an eraser costs KSh 8.75" | Rate |
| "4 pencils" | Given amount |
| "2 erasers" | Given amount |
| "KSh 100" | Given amount |
| "pays with" | Connecting words |
| "Find her change" | Asked |
| "Grace" | Not useful |

## Checked sums
```sums
2.4/0.4 = 6
24/4 = 6
3.6+2.4/0.4 = 9.6
(3.6+2.4)/0.4 = 15
3.6+2.4/0.4 != 15
4*12.5 = 50
2*8.75 = 17.5
4*12.5+2*8.75 = 67.5
100-(4*12.5+2*8.75) = 32.5
4*12+2*9 = 66
8.4-0.6*2.5 = 6.9
0.6*2.5 = 1.5
(8.4-0.6)*2.5 = 19.5
8.4-0.6*2.5 != 19.5
8.4-15 = -6.6
8.4-0.6*2.5 != -6.6
8.4-0.15 = 8.25
8.4-0.6*2.5 != 8.25
1.5-8.4 = -6.9
8.4-0.6*2.5 != -6.9
8.4+0.6*2.5 = 9.9
8.4-0.6*2.5 != 9.9
2.5*(4.2-1.7) = 6.25
9.6/0.3-0.8*5 = 28
3.14*2.6-1.2 = 6.964
sf(3.14*2.6-1.2,3) = 6.96
4.5+2.5*0.4 = 5.5
6.4/0.8-0.3*1.5 = 7.55
18.6*2.5 = 46.5
100-18.6*2.5 = 53.5
sf(100-18.6*2.5,1) = 50
```
