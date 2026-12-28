# FRAC-7.06 · Multiply mixed numbers
Family: Fractions (FRAC) · Level 7.06 · Hard prerequisites: FRAC-7.05 (multiply a fraction by a fraction), ROOT-mixed-numbers-to-improper-fractions (mixed numbers to improper fractions) · Bands 4/5/4 · KICD-checked · Status: generated draft from FRAC-7.02-GOLD
**Why this node:** mixed numbers must be turned into improper fractions before multiplying. The famous wrong answer multiplies the wholes and the fractions separately, which works for adding but not for multiplying. It feeds dividing mixed numbers (7.11) and reciprocals of mixed numbers (8.01).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| FRAC-7.06/s1 | Change each mixed number to an improper fraction (whole × bottom + top, over the bottom) | ROOT-mixed-numbers-to-improper-fractions | You changed each mixed number to an improper fraction before multiplying. |
| FRAC-7.06/s2 | Multiply the tops and multiply the bottoms (cancel first if you can) | FRAC-7.05 | You multiplied the tops together and the bottoms together. |
| FRAC-7.06/s3 | Simplify | ROOT-fractions-simplify-fractions | You simplified the answer by cancelling common factors. |
| FRAC-7.06/s4 | Write the answer as a mixed number and sense-check it | ROOT-mixed-numbers-to-improper-fractions | You wrote the answer as a mixed number and sense-checked its size. |

## I do
**Example A (plain): 1 1/2 × 2 1/3**
1. 1 1/2 = 3/2 and 2 1/3 = 7/3.
2. 3/2 × 7/3: cancel the 3s, leaving 1/2 × 7/1 = 7/2. (Without cancelling: 21/6 = 7/2.)
3. 7/2 = **3 1/2**
4. ~~1 1/2 × 2 1/3 = 2 1/6~~ (margin note: "You have more than 1 lot of 2 1/3, so the answer must be bigger than 2 1/3. 2 1/6 is smaller. Multiplying wholes and fractions separately misses the cross parts.")

**Example B (word question): Imagine a plot is 2 1/4 m long and 1 2/3 m wide. What is its area?**
1. Area = length × width = 2 1/4 × 1 2/3.
2. 2 1/4 = 9/4 and 1 2/3 = 5/3.
3. 9/4 × 5/3: cancel 9 and 3 to get 3/4 × 5/1 = 15/4.
4. 15/4 = 3 3/4. Answer: **3 3/4 m²**.
5. Sense-check: about 2 × 2 = 4, a little less. 3 3/4 fits.

## You do (check) — typed
**2 1/2 × 1 1/3** Answer: **10/3 or 3 1/3** (the code accepts any equal form, such as 20/6).
- Right with no help → skip to rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. 3 1/3 × 1 1/5 (s1, s2) → 10/3 × 6/5 = 60/15 = **4**.
2. 1 3/4 × 2 1/2 (s4) → 7/4 × 5/2 = 35/8 = **4 3/8**.
3. 4 × 2 1/2 (s1) → write 4 as 4/1: 4/1 × 5/2 = 20/2 = **10**.

## You do — rounds of 5 (illustration)
- Easy: 1 1/2 × 2 (3), then 1 1/2 × 1 1/2 (2 1/4).
- Standard: 2 1/3 × 1 1/4 (2 11/12), 3 1/2 × 2 2/7 (8).
- Exam-style: "Imagine a rectangular garden is 3 1/3 m long and 2 1/4 m wide. (a) Work out its area. [2 marks] (b) Each square metre needs 1 1/2 kg of fertiliser. How many kilograms are needed for the whole garden? [2 marks]" (7 1/2 m²; 11 1/4 kg). [4 marks]

## Re-teach
- **Diagram (for the "separate parts" answers): area model with four boxes.** Split 2 1/2 and 1 1/3 each into whole plus fraction. A rectangle has four parts: 2 × 1, 2 × 1/3, 1/2 × 1 and 1/2 × 1/3. Add all four and compare with the improper-fraction answer. Template: `areaModelMixed`.
- **Analogy (for the wrong conversions): count in pieces.** Imagine 2 1/2 chapatis cut into halves: that is 5 halves, not 3. Turn everything into the same-sized pieces first, then multiply.
- **Other method: distribute.** 2 1/2 × 1 1/3 = 2 1/2 × 1 + 2 1/2 × 1/3 = 2 1/2 + 5/6 = 3 1/3. Slower, but it shows why the "separate parts" shortcut is missing two boxes.

## Mistake map
| ID | Wrong answer (for 2 1/2 × 1 1/3) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| FRAC-7.06/m1 | 2 1/6 | multiplied the whole parts on their own, not together with the fractions | FRAC-7.06/s1 | FRAC-7.06 | "2 1/2 lots of 1 1/3 must be more than 2 1/2. Is 2 1/6 bigger than 2 1/2? Change both to improper fractions first." |
| FRAC-7.06/m2 | 1 | changed 2 1/2 to 3/2 and 1 1/3 to 2/3 (added the whole to the top) | FRAC-7.06/s1 | ROOT-mixed-numbers-to-improper-fractions | "2 1/2 is 5 halves, not 3. How many halves in 2 wholes?" |
| FRAC-7.06/m3 | 5/6 | changed 2 1/2 to 5/2 but dropped the whole of the second number (used only 1/3) | FRAC-7.06/s1 | FRAC-7.06 | "1 1/3 is more than 1, so the answer must be bigger than 2 1/2. How many thirds are in 1 1/3?" |
| FRAC-7.06/m4 | 10 | changed both correctly (5/2 and 4/3) but kept one bottom when multiplying (20/2) | FRAC-7.06/s2 | FRAC-7.05 | "10 is far too big: 2 1/2 × 1 1/3 is about 3. Multiply the bottoms as well as the tops." |

## Wording variations
"Multiply", "Find the product of", "Work out", "Find the area of a rectangle 2 1/2 m by 1 1/3 m", "Calculate, giving your answer as a mixed number", "Find 1 1/3 of 2 1/2". Wanted vs unwanted: "1 1/3 of 2 1/2" (multiply) against "1 1/3 more than 2 1/2" (add).

## Contexts
Kenya-ambitious (area of a garden or plot, cloth for several uniforms, kilograms of fertiliser for a field), world (cups of flour in a scaled-up recipe), future/imagination (Imagine a solar panel 2 1/2 m by 1 1/3 m on a rover).

## Word-question marks
| Phrase | Role |
|---|---|
| "a rectangular garden is 3 1/3 m long and 2 1/4 m wide" | Given amount |
| "Work out its area" | Asked |
| "Each square metre needs 1 1/2 kg" | Rate |
| "the whole garden" | Total or whole |
| "How many kilograms are needed" | Asked |
| "Imagine" | Not useful |

## Checked sums
```sums
(1+1/2) = 3/2
(2+1/3) = 7/3
3/2*7/3 = 7/2
3/2*7/3 = 21/6
21/6 = 7/2
7/2 = (3+1/2)
(1+1/2)*(2+1/3) = (3+1/2)
(2+1/6) != (3+1/2)
1*2 = 2
1/2*1/3 = 1/6
(2+1/4) = 9/4
(1+2/3) = 5/3
9/4*5/3 = 15/4
15/4 = (3+3/4)
(2+1/4)*(1+2/3) = (3+3/4)
(2+1/2) = 5/2
(1+1/3) = 4/3
5/2*4/3 = 20/6
20/6 = 10/3
10/3 = (3+1/3)
(2+1/2)*(1+1/3) = (3+1/3)
(2+1/6) != (3+1/3)
3/2*2/3 = 1
1 != (3+1/3)
5/2*1/3 = 5/6
5/6 != (3+1/3)
20/2 = 10
10 != (3+1/3)
(2+1/2)*1 + (2+1/2)*1/3 = (3+1/3)
(2+1/2)*1/3 = 5/6
(3+1/3) = 10/3
(1+1/5) = 6/5
10/3*6/5 = 60/15
60/15 = 4
(3+1/3)*(1+1/5) = 4
(1+3/4) = 7/4
7/4*5/2 = 35/8
35/8 = (4+3/8)
(1+3/4)*(2+1/2) = (4+3/8)
4*(2+1/2) = 10
(1+1/2)*2 = 3
(1+1/2)*(1+1/2) = (2+1/4)
(2+1/3)*(1+1/4) = (2+11/12)
(3+1/2)*(2+2/7) = 8
(3+1/3)*(2+1/4) = (7+1/2)
(7+1/2)*(1+1/2) = (11+1/4)
```
