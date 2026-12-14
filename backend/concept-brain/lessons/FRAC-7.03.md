# FRAC-7.03 · Subtract fractions and mixed numbers
Family: Fractions (FRAC) · Level 7.03 · Hard prerequisites: FRAC-7.02 (add fractions and mixed numbers) · Bands 4/5/4 · KICD-checked · Status: generated draft from FRAC-7.02-GOLD
**Why this node:** it is the twin of adding (7.02) with one step flipped: subtract the tops and keep the bottom. The new difficulty is borrowing a whole when the fraction part is too small. The famous wrong answer is subtracting the bottoms too. It feeds fraction sequences (7.12) and combined operations (8.02).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| FRAC-7.03/s1 | Find a common denominator (the LCM of the bottoms) | WHL-7.15 | You found a common denominator before subtracting, so the pieces matched. |
| FRAC-7.03/s2 | Rewrite each fraction with it (same number on top and bottom) | FRAC-7.01 | You rewrote both fractions in that bottom and kept their value the same. |
| FRAC-7.03/s3 | Subtract the tops. Keep the bottom. | stay (FRAC-7.03) | You subtracted the tops and kept the bottom as it was. |
| FRAC-7.03/s4 | Simplify. For mixed numbers: if the top fraction is too small, borrow one whole, then subtract wholes and fractions. | ROOT-mixed-numbers-to-improper-fractions | You borrowed one whole when needed, then simplified the answer. |

## I do
**Example A (plain): 3/4 − 1/3**
1. Quarters and thirds are different-sized pieces. Cut both into twelfths (LCM of 4 and 3 is 12).
2. 3/4 = 9/12 and 1/3 = 4/12.
3. 9/12 − 4/12 = **5/12**
4. ~~3/4 − 1/3 = 2/1~~ (margin note: "2/1 is 2 whole ones. You started with less than 1 and took something away, so the answer must be smaller than 3/4.")

**Example B (mixed numbers): 3 1/4 − 1 2/3**
1. LCM of 4 and 3 is 12. 1/4 = 3/12 and 2/3 = 8/12.
2. 3/12 is too small to take 8/12 from. Borrow one whole: 3 3/12 = 2 15/12.
3. Wholes: 2 − 1 = 1. Fractions: 15/12 − 8/12 = 7/12.
4. Answer: **1 7/12**
5. Check as improper fractions: 13/4 − 5/3 = 39/12 − 20/12 = 19/12 = 1 7/12.

## You do (check) — typed
**5/6 − 1/4** Answer: **7/12** (the code accepts any equal form, such as 14/24).
- Right with no help → skip to rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. 7/10 − 2/5 (s2) → bottom 10: 7/10 − 4/10 = **3/10**.
2. 5/6 − 3/8 (s1) → LCM 24: 20/24 − 9/24 = **11/24**.
3. 5 1/4 − 2 5/6 (s4) → bottom 12: 3/12 and 10/12. Borrow: 4 15/12 − 2 10/12 = **2 5/12**. Check: 21/4 − 17/6 = 63/12 − 34/12 = 29/12 = 2 5/12.

## You do — rounds of 5 (illustration)
- Easy: 5/7 − 2/7 (3/7), then 3/4 − 1/2 (1/4).
- Standard: 7/8 − 2/3 (5/24), 3 1/2 − 1 3/4 (1 3/4).
- Exam-style: "Imagine a tank has 6 1/4 litres of water. (a) Njeri uses 2 1/2 litres to water the plants. How much is left? [2 marks] (b) She then uses 1 2/3 litres to wash clothes. How much is left now? [2 marks]" (3 3/4 litres; 2 1/12 litres). [4 marks]

## Re-teach
- **Diagram (for "subtracted the bottoms" and "did not rescale" answers): fraction bars.** A bar cut in sixths, then in twelfths so it matches a bar cut in quarters. Shade 10/12, cross out 3/12, count what is left. Template: `fractionBars`.
- **Analogy (for answers that were bigger than the start): taking pieces away.** Imagine a chapati cut into 12 equal pieces. You have 10, and your brother takes 3. You can only take away pieces that are the same size as yours, and you cannot end up with more than you started with.
- **Other method (for learners who cannot spot the LCM): multiply the bottoms.** a/b − c/d = (a×d − c×b)/(b×d), then simplify. Works every time, bigger numbers.

## Mistake map
| ID | Wrong answer (for 5/6 − 1/4) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| FRAC-7.03/m1 | 4/2 | subtracted the tops and subtracted the bottoms | FRAC-7.03/s1 | FRAC-7.02 | "4/2 is 2. Is 2 smaller than 5/6? Taking away cannot make it bigger." |
| FRAC-7.03/m2 | 4/12 | found 12 but did not rescale the tops (5 − 1 = 4) | FRAC-7.03/s2 | FRAC-7.01 | "5/6 is not 5/12. What do you multiply top and bottom of 5/6 by to get twelfths?" |
| FRAC-7.03/m3 | 9/12 | rescaled 5/6 to 10/12 but left 1/4 as 1/12 | FRAC-7.03/s2 | FRAC-7.01 | "Both fractions need the same bottom. What is 1/4 in twelfths?" |
| FRAC-7.03/m4 | 13/12 | added the tops instead of subtracting | FRAC-7.03/s3 | FRAC-7.03 | "The sign is a minus. 13/12 is more than 5/6. Should taking away give more?" |

## Wording variations
"Subtract", "Find the difference between", "How much is left", "What is 1/4 less than 5/6", "Take away", "How much more is 5/6 than 1/4", "Give the answer as a mixed number". Wanted vs unwanted: "How much is left" (subtract) against "How much altogether" (add).

## Contexts
Kenya-ambitious (water left in a tank, cloth left after sewing, fraction of a plot not yet planted), world (pizza left over, fuel used on a trip), future/imagination (Imagine a rover battery at 5/6 that uses 1/4 on a climb).

## Word-question marks
| Phrase | Role |
|---|---|
| "a tank has 6 1/4 litres of water" | Total or whole |
| "uses 2 1/2 litres" | Given amount |
| "How much is left" | Asked |
| "then uses 1 2/3 litres" | Given amount |
| "now" | Connecting words |
| "Imagine" | Not useful |

## Checked sums
```sums
lcm(6,4) = 12
5/6 = 10/12
1/4 = 3/12
5/6 - 1/4 = 7/12
10/12 - 3/12 = 7/12
5/6 - 1/4 = 14/24
(5-1)/(6-4) = 2
5/6 - 1/4 != 2
4/12 != 7/12
10/12 - 1/12 = 9/12
9/12 != 7/12
5/6 + 1/4 = 13/12
13/12 != 7/12
lcm(4,3) = 12
3/4 = 9/12
1/3 = 4/12
9/12 - 4/12 = 5/12
3/4 - 1/3 = 5/12
(3-1)/(4-3) = 2
3/4 - 1/3 != 2
1/4 = 3/12
2/3 = 8/12
(3+1/4) = 13/4
(1+2/3) = 5/3
(3+1/4) - (1+2/3) = (1+7/12)
13/4 - 5/3 = 39/12 - 20/12
39/12 - 20/12 = 19/12
19/12 = (1+7/12)
7/10 - 2/5 = 3/10
7/10 - 4/10 = 3/10
5/6 - 3/8 = 11/24
20/24 - 9/24 = 11/24
(5+1/4) - (2+5/6) = (2+5/12)
(5+1/4) = 21/4
(2+5/6) = 17/6
21/4 - 17/6 = 63/12 - 34/12
63/12 - 34/12 = 29/12
29/12 = (2+5/12)
5/7 - 2/7 = 3/7
3/4 - 1/2 = 1/4
7/8 - 2/3 = 5/24
(3+1/2) - (1+3/4) = (1+3/4)
(6+1/4) - (2+1/2) = (3+3/4)
(3+3/4) - (1+2/3) = (2+1/12)
```
