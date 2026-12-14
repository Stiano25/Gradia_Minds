# FRAC-7.01 · Compare fractions (unlike denominators)
Family: Fractions (FRAC) · Level 7.01 · Hard prerequisites: ROOT-equivalent-fractions (equivalent fractions) · Bands 4/5/4 · KICD-checked · Status: generated draft from FRAC-7.02-GOLD
**Why this node:** it is the first time two fractions with different bottoms must be put side by side, so the learner needs a common denominator. The famous wrong answer is "the bigger numbers make the bigger fraction". It feeds adding (7.02), ratios and decimals.

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| FRAC-7.01/s1 | Find a common denominator (the LCM of the bottoms) | WHL-7.15 | You found a common denominator for both fractions: the LCM of the bottoms. |
| FRAC-7.01/s2 | Rewrite each fraction with it (same number on top and bottom) | ROOT-equivalent-fractions | You rewrote each fraction with the new bottom, multiplying top and bottom alike. |
| FRAC-7.01/s3 | Compare the tops: the bigger top is the bigger fraction | stay (FRAC-7.01) | You compared the tops, because the pieces were now the same size. |
| FRAC-7.01/s4 | Give the answer as the original fraction, not the rewritten one | stay (FRAC-7.01) | You gave the answer as the original fraction, not the rewritten one. |

## I do
**Example A (plain): Which is bigger, 2/3 or 5/8?**
1. Thirds and eighths are different-sized pieces. Cut both into 24ths (LCM of 3 and 8 is 24).
2. 2/3 = 16/24 and 5/8 = 15/24.
3. 16 is more than 15, so 2/3 is the bigger fraction. Answer: **2/3**.
4. ~~5/8 is bigger because 5 is more than 2 and 8 is more than 3~~ (margin note: "Eighths are smaller pieces than thirds, so 5 eighths can lose to 2 thirds. Never compare tops and bottoms of different fractions. Rewrite with the same bottom first.")

**Example B (three fractions): Put 3/4, 5/6 and 7/10 in order, smallest first.**
1. LCM of 4, 6 and 10 is 60.
2. 3/4 = 45/60, 5/6 = 50/60, 7/10 = 42/60.
3. Order of the tops: 42, 45, 50.
4. So the order is **7/10, 3/4, 5/6**. Write the original fractions in the answer.

## You do (check) — typed
**Which is bigger, 2/3 or 3/5? Type the bigger fraction.** Answer: **2/3** (the code accepts any equal form, such as 10/15 or 4/6).
- Right with no help → skip to rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. Which is bigger, 3/8 or 1/3? (s2) → bottom 24: 9/24 and 8/24 → **3/8**.
2. Which is bigger, 5/6 or 7/9? (s3) → bottom 18: 15/18 and 14/18 → **5/6**.
3. Order 1/2, 3/5 and 4/9, smallest first. (s1) → LCM of 2, 5 and 9 is 90: 45/90, 54/90, 40/90 → **4/9, 1/2, 3/5**.

## You do — rounds of 5 (illustration)
- Easy: 1/2 or 3/8? (4/8 against 3/8, so 1/2). Then 2/5 or 7/10? (4/10 against 7/10, so 7/10).
- Standard: Which is bigger, 5/6 or 7/8? (20/24 against 21/24, so 7/8). Order 2/3, 3/4, 5/8, smallest first (5/8, 2/3, 3/4).
- Exam-style: "Imagine Wanjiru ate 3/5 of a loaf and Otieno ate 5/8 of an identical loaf. (a) Write both fractions with denominator 40. [1 mark] (b) Hence say who ate more bread. [1 mark] (c) What fraction of a loaf more did that person eat? [1 mark]" (24/40 and 25/40; Otieno; 1/40). [3 marks]

## Re-teach
- **Diagram (for "bigger top wins" answers): fraction bars.** Two bars the same length, one cut in thirds and one in fifths. Cut both into 15ths so the pieces match, then shade and compare. Template: `fractionBars`.
- **Analogy (for answers that give the rewritten fraction): same-sized slices.** Imagine two chapatis of the same size, one cut in 3 and one in 5. You can only say who has more after you cut both into the same size of slice.
- **Other method (for learners who cannot spot the LCM): cross-multiply.** For a/b and c/d, work out a × d and c × b. The bigger product belongs to the bigger fraction. Works every time, but it does not show why.

## Mistake map
| ID | Wrong answer (for 2/3 and 3/5) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| FRAC-7.01/m1 | 3/5 | compared the tops and the bottoms (3 is more than 2, 5 is more than 3) without a common bottom | FRAC-7.01/s1 | ROOT-equivalent-fractions | "Fifths and thirds are different-sized pieces. Cut both into the same size first. What do 3 and 5 both go into?" |
| FRAC-7.01/m2 | 9/15 | rewrote both correctly but picked the smaller top | FRAC-7.01/s3 | FRAC-7.01 | "10/15 and 9/15: which has more pieces of the same size?" |
| FRAC-7.01/m3 | 1/15 | worked out how much bigger instead of which is bigger | FRAC-7.01/s4 | FRAC-7.01 | "1/15 is the gap between them. The question asks for the bigger fraction itself." |
| FRAC-7.01/m4 | 10 | cross-multiplied (2 × 5) and typed the product | FRAC-7.01/s4 | FRAC-7.01 | "10 is a whole number. Which fraction does the 10 belong to? Type that fraction." |

## Wording variations
"Which is bigger", "Which is smaller", "Arrange in ascending order", "Arrange in descending order", "Put in order, smallest first", "Compare using <, > or =", "Who has more", "Which is greater, 2/3 or 3/5?" (wanted: the bigger one, unwanted: the gap or the rewritten form).

## Contexts
Kenya-ambitious (shares of a chapati or a loaf, portions of a farm plot, who ran more of a race), world (pizza slices, fractions of a battery charge), future/imagination (Imagine two rovers: one has used 2/3 of its battery and one has used 3/5; which needs charging first?).

## Word-question marks
| Phrase | Role |
|---|---|
| "Wanjiru ate 3/5 of a loaf" | Given amount |
| "Otieno ate 5/8 of an identical loaf" | Given amount |
| "identical" | Condition |
| "who ate more bread" | Asked |
| "Hence" | Connecting words |
| "What fraction of a loaf more" | Asked |

## Checked sums
```sums
lcm(3,5) = 15
2*5 = 10
3*3 = 9
2/3 = 10/15
3/5 = 9/15
2/3 != 3/5
10/15 - 9/15 = 1/15
3/5 != 2/3
9/15 != 2/3
1/15 != 2/3
10 != 2/3
lcm(3,8) = 24
2/3 = 16/24
5/8 = 15/24
2/3 != 5/8
lcm(lcm(4,6),10) = 60
3/4 = 45/60
5/6 = 50/60
7/10 = 42/60
lcm(8,3) = 24
3/8 = 9/24
1/3 = 8/24
3/8 != 1/3
lcm(6,9) = 18
5/6 = 15/18
7/9 = 14/18
5/6 != 7/9
lcm(lcm(2,5),9) = 90
1/2 = 45/90
3/5 = 54/90
4/9 = 40/90
1/2 = 4/8
1/2 != 3/8
2/5 = 4/10
2/5 != 7/10
lcm(6,8) = 24
5/6 = 20/24
7/8 = 21/24
5/6 != 7/8
lcm(lcm(3,4),8) = 24
2/3 = 16/24
3/4 = 18/24
5/8 = 15/24
lcm(5,8) = 40
3/5 = 24/40
5/8 = 25/40
25/40 - 24/40 = 1/40
3/5 != 5/8
```
