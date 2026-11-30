# Sample sheet: batch 2, Fractions (14 lessons)

Three lessons to read: FRAC-7.10 (divide, the famous flip mistakes), FRAC-8.02 (combined operations), FRAC-7.05 (multiply). All 14 are in backend/concept-brain/lessons/. Sums checked by script, validator 0 errors. Two warnings: FRAC-7.05 reveals siblings 7.02 and 7.10 on purpose (the real confusions).

Please look at: the flip mistakes and feedback wording, the exam item difficulty, and whether the divide lessons explain WHY we flip enough.

---

# FRAC-7.10 · Divide a fraction by a fraction
Family: Fractions (FRAC) · Level 7.10 · Hard prerequisites: FRAC-7.05 (multiply a fraction by a fraction), FRAC-7.07 (reciprocal of a fraction) · Bands 4/5/4 · KICD-checked · Status: generated draft from FRAC-7.02-GOLD
**Why this node:** this is the full "keep, flip, multiply" rule. The famous wrong answers are "did not flip" (2/3 ÷ 1/4 = 1/6), "flipped the wrong fraction" and "flipped both". It feeds mixed numbers (7.11) and combined operations (8.2).

## Step boxes
| ID | Step the learner types | If this step fails, step down to |
|---|---|---|
| FRAC-7.10/s1 | Keep the first fraction exactly as it is | stay (FRAC-7.10) |
| FRAC-7.10/s2 | Flip the second fraction and change ÷ to × | FRAC-7.07 |
| FRAC-7.10/s3 | Multiply the tops and the bottoms (cancel first if you can) | FRAC-7.05 |
| FRAC-7.10/s4 | Simplify; turn an improper fraction into a mixed number | FRAC-7.01 |

## I do
**Example A (plain): 2/3 ÷ 1/4**
1. Ask: how many quarters fit into 2/3? Quarters are small, so many fit. The answer should be more than 1.
2. Keep 2/3. Flip 1/4 to 4/1. Change ÷ to ×: 2/3 × 4 = 8/3.
3. 8/3 = **2 2/3**.
4. ~~2/3 ÷ 1/4 = 2/3 × 1/4 = 2/12 = 1/6~~ (margin note: "1/6 is smaller than 2/3, but quarters are small pieces, so lots of them fit into 2/3. The answer must be bigger than 1. Flip the second fraction.")

**Example B (cancel first): 5/6 ÷ 10/21**
1. Keep 5/6. Flip 10/21 to 21/10. Multiply: 5/6 × 21/10.
2. Cancel before multiplying: 5 and 10 share 5 (1 and 2). 21 and 6 share 3 (7 and 2).
3. 1/2 × 7/2 = 7/4 = **1 3/4**.
4. Check: 7/4 × 10/21 = 5/6. It matches the start.

## You do (check) — typed
**3/4 ÷ 2/5** Answer: **15/8 or 1 7/8** (code accepts any equal form). Fractions are typed as a/b, mixed numbers like 1 7/8.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. 1/2 ÷ 1/4 (s2) → keep 1/2, flip 1/4 to 4: 1/2 × 4 = **2**.
2. 4/5 ÷ 2/3 (s3, s4) → 4/5 × 3/2 = 12/10 = 6/5 = **1 1/5**.
3. 7/8 ÷ 7/16 (s3) → 7/8 × 16/7, cancel the 7s and 8 into 16: 1 × 2 = **2**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 1/2 ÷ 1/4 (2), 3/4 ÷ 1/4 (3).
- Standard: 2/3 ÷ 4/9 (1 1/2), 5/8 ÷ 3/4 (5/6).
- Exam-style: "Imagine Wafula has 5/6 kg of sugar. (a) He packs it into small bags that each hold 1/12 kg. How many bags does he fill? [2 marks] (b) Imagine he sells each bag for KSh 15. How much does he get for all the bags in (a)? [1 mark] (c) He gives 3 of the bags to a neighbour. What fraction of his sugar is that? [2 marks]" (10 bags; KSh 150; 3 bags = 1/4 kg, and 1/4 ÷ 5/6 = 3/10). [5 marks]

## Re-teach
- **Diagram (for "did not flip" answers): area model with "how many fit".** Draw a bar for 3/4, mark off pieces of 2/5 on a bar cut into twentieths (3/4 = 15/20, 2/5 = 8/20). Count how many 8s fit into 15. Template: `areaModelHowManyFit`.
- **Analogy (for "flipped the first" and "flipped both" answers): common pieces.** Imagine both fractions in the same size pieces. 3/4 = 15/20 and 2/5 = 8/20. The question is just 15 ÷ 8, because the piece size cancels.
- **Other method: common denominator.** Write both over the same bottom, then divide the tops: 15/20 ÷ 8/20 = 15/8. Always works, but the flip rule is quicker.

## Mistake map
| ID | Wrong answer (for 3/4 ÷ 2/5) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| FRAC-7.10/m1 | 3/10 | did not flip: 3/4 × 2/5 = 6/20 = 3/10 | s2 | FRAC-7.10 | "2/5 fits into 3/4 more than once, so the answer is bigger than 1. Flip the second fraction." |
| FRAC-7.10/m2 | 8/15 | flipped the wrong fraction: 4/3 × 2/5 | s1 | FRAC-7.07 | "Keep the first fraction. Only the fraction you divide by is flipped." |
| FRAC-7.10/m3 | 10/3 | flipped both: 4/3 × 5/2 = 20/6 = 10/3 | s1 | FRAC-7.07 | "Flip only one fraction. Keep 3/4 as it is, then flip 2/5." |
| FRAC-7.10/m4 | 5/2 | multiplied the tops but added the bottoms: 15/(4 + 2) | s3 | FRAC-7.05 | "When you multiply fractions, multiply the bottoms too. What is 4 × 2?" |

## Wording variations
"Divide", "Work out", "How many 2/5 are in 3/4?", "Share 3/4 into portions of 2/5", "Find the number of ... of size 2/5 that can be taken from 3/4", "Simplify", "Give your answer as a mixed number".

## Contexts
Kenya-ambitious (small bags from a sack of sugar or rice, cups from a jug), world (portions from a leftover cake), future/imagination (a rover that uses 2/5 of a charge for each task, starting with 3/4 of a charge).


---

# FRAC-8.02 · Combined operations on fractions without brackets (order of operations)
Family: Fractions (FRAC) · Level 8.02 · Hard prerequisites: FRAC-7.02 (add), FRAC-7.03 (subtract), FRAC-7.05 (multiply), FRAC-7.10 (divide) · Bands 4/5/4 · KICD-checked · Status: generated draft from FRAC-7.02-GOLD
**Why this node:** every single operation is already known; the new skill is the order. The famous wrong answer is working left to right and adding before multiplying or dividing. It feeds combined operations with brackets (8.03) and with decimals (DEC-8.07).

## Step boxes
| ID | Step the learner types | If this step fails, step down to |
|---|---|---|
| FRAC-8.02/s1 | Spot the × and ÷ parts and do them before any + or - | stay (FRAC-8.02) |
| FRAC-8.02/s2 | Work each × or ÷ part: multiply across, or flip the second fraction to divide | FRAC-7.10 |
| FRAC-8.02/s3 | Then add and subtract left to right, using a common denominator | FRAC-7.02 |
| FRAC-8.02/s4 | Simplify; turn improper into mixed | ROOT-mixed-numbers-to-improper-fractions |

## I do
**Example A (plain): Work out 1/2 + 1/3 × 3.**
1. The order is: multiply and divide first, then add and subtract. Underline 1/3 × 3.
2. 1/3 × 3 = 3/3 = 1.
3. Now the sum is 1/2 + 1 = **1 1/2**.
4. ~~1/2 + 1/3 = 5/6, then 5/6 × 3 = 5/2~~ (margin note: "1/3 × 3 is already 1 whole, so the answer is about 1/2 + 1. 2 1/2 is far too big. Multiply before you add.")

**Example B (mixed number, three operations): Work out 3 1/2 - 3/4 ÷ 3/8 + 1/4.**
1. Do the ÷ first: 3/4 ÷ 3/8 = 3/4 × 8/3 = 24/12 = 2.
2. The sum is now 3 1/2 - 2 + 1/4. Go left to right.
3. 3 1/2 - 2 = 1 1/2. Then 1 1/2 + 1/4 = 1 2/4 + 1/4 = **1 3/4**.
4. Sense-check: 3/4 ÷ 3/8 is 2, so 3 1/2 - 2 is about 1 1/2, and adding a little gives a bit more. 1 3/4 fits.

## You do (check) — typed
**Work out 2/3 + 1/2 × 3/4.** Answer: **25/24 or 1 1/24** (1/2 × 3/4 = 3/8; 2/3 + 3/8 = 16/24 + 9/24). The code accepts any equal form.
- Right with no help → skip to You do rounds.
- Wrong → show the step table, highlight the failing step from the mistake map, go to We do.

## We do
1. 3/4 - 1/2 × 1/2 (s1) → multiply first: 1/2 × 1/2 = 1/4. Then 3/4 - 1/4 = 2/4 = **1/2**.
2. 2/5 + 3/5 ÷ 3/10 (s2) → 3/5 ÷ 3/10 = 3/5 × 10/3 = 2. Then 2/5 + 2 = **2 2/5**.
3. 1 1/2 × 2/3 - 1/4 (s3) → 3/2 × 2/3 = 1. Then 1 - 1/4 = **3/4**.

## You do — rounds of 5 (illustration)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: 1/4 + 1/2 × 1/2 (1/2), then 2/3 + 1/3 × 2 (1 1/3).
- Standard: 1/2 + 3/4 × 2/3 (1), then 3 1/4 - 1/2 ÷ 1/4 (1 1/4).
- Exam-style: "(a) Work out 3/4 ÷ 3/8. [2 marks] (b) Hence work out 2 1/4 - 3/4 ÷ 3/8 + 1/2. [3 marks]" (2; 3/4). [5 marks]

## Re-teach
- **Diagram (for "added first" answers): order-of-operations ladder.** Rungs from top: multiply and divide (do these first), add and subtract (do these last). Each rung is crossed off as it is done. Template: `operationLadder`.
- **Analogy (for "stopped after multiplying" answers): shopping then paying.** Imagine you first work out what each item costs (multiply), and only then add up the bill. Stopping after the first step leaves you with one item's cost, not the bill.
- **Other method: rewrite with brackets around the × and ÷ part.** 2/3 + (1/2 × 3/4). The brackets show what goes first, and later they become real brackets in 8.03.

## Mistake map
| ID | Wrong answer (for 2/3 + 1/2 × 3/4) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| FRAC-8.02/m1 | 7/8 | worked left to right: (2/3 + 1/2) × 3/4 | s1 | FRAC-8.02 | "Multiply goes before add. Which part of the sum is the multiplication?" |
| FRAC-8.02/m2 | 5/11 | worked 1/2 × 3/4 correctly, then added 2/3 + 3/8 by adding tops and adding bottoms | s3 | FRAC-7.02 | "Is 5/11 more than 2/3? Adding can't make a number smaller. Use a common bottom." |
| FRAC-8.02/m3 | 13/6 | flipped the wrong way: did 3/4 ÷ 1/2 instead of 1/2 × 3/4 | s2 | FRAC-7.05 | "The sign is ×, so there is nothing to flip. Just multiply the tops and the bottoms." |
| FRAC-8.02/m4 | 3/8 | multiplied 1/2 × 3/4 and stopped, forgetting to add 2/3 | s3 | FRAC-8.02 | "You did the first step. What is still left in the sum?" |

## Wording variations
"Work out", "Evaluate", "Simplify", "Calculate, giving your answer as a mixed number", "Find the value of", "Hence, or otherwise, work out ...".

## Contexts
Kenya-ambitious (Imagine a trader selling 1/2 kg of sugar three times after already selling 2/3 kg), world (a bus filling up in stages, a recipe with extra portions), future (Imagine a drone battery that loses a fraction of charge each flight, after a first drop).


---

# FRAC-7.05 · Multiply a fraction by a fraction
Family: Fractions (FRAC) · Level 7.05 · Hard prerequisites: FRAC-7.04 (multiply a fraction by a whole number) · Bands 4/5/4 · KICD-checked · Status: generated draft from FRAC-7.02-GOLD
**Why this node:** it is "a fraction of a fraction": multiply the tops and multiply the bottoms, with no common denominator. The famous wrong answers copy the adding rules (find a common bottom, or add the bottoms). It feeds mixed numbers (7.06), dividing fractions and probability.

## Step boxes
| ID | Step the learner types | If this step fails, step down to |
|---|---|---|
| FRAC-7.05/s1 | Multiply the tops together | FRAC-7.04 |
| FRAC-7.05/s2 | Multiply the bottoms together (do not add them, do not keep one) | stay (FRAC-7.05) |
| FRAC-7.05/s3 | Simplify (cancel common factors, before or after multiplying) | ROOT-fractions-simplify-fractions |
| FRAC-7.05/s4 | Sense-check: the answer is smaller than each fraction | stay (FRAC-7.05) |

## I do
**Example A (plain): 1/2 × 3/4**
1. Read it as "half of 3/4". Draw a square cut into 4 columns, shade 3. Cut the square into 2 rows and keep one row.
2. Tops: 1 × 3 = 3. Bottoms: 2 × 4 = 8.
3. **3/8**
4. ~~1/2 × 3/4 = 3/6~~ (margin note: "3/6 is 1/2. Half of a number less than 1 must be less than 1/2. The bottoms are multiplied, not added.")

**Example B (word question): Imagine 3/5 of a class are girls and 2/3 of the girls walk to school. What fraction of the whole class is girls who walk?**
1. "2/3 of 3/5" means 3/5 × 2/3.
2. Cancel first: the 3 on the bottom of 2/3 and the 3 on the top of 3/5. That leaves 1/5 × 2/1.
3. Tops: 1 × 2 = 2. Bottoms: 5 × 1 = 5.
4. Answer: **2/5**. Check without cancelling: 6/15 = 2/5.

## You do (check) — typed
**3/4 × 2/5** Answer: **3/10** (the code accepts any equal form, such as 6/20).
- Right with no help → skip to rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do
1. 2/5 × 5/6 (s3) → 10/30 = **1/3**. (Or cancel the 5s first.)
2. 3/8 × 4/9 (s1, s2) → 12/72 = **1/6**.
3. "2/3 of 3/4 of a field. What fraction of the field is that?" (s4) → 2/3 × 3/4 = 6/12 = **1/2**. Sense-check: the answer is smaller than 3/4.

## You do — rounds of 5 (illustration)
- Easy: 1/2 × 1/5 (1/10), then 2/3 × 1/4 (1/6).
- Standard: 5/6 × 3/10 (1/4), 4/9 × 3/10 (2/15).
- Exam-style: "Imagine 3/4 of Kamau's farm is planted with maize. By Friday, 2/3 of the maize part is harvested. (a) What fraction of the whole farm is harvested? [2 marks] (b) 4/5 of the harvested maize is sold. What fraction of the whole farm is that? [2 marks]" (1/2; 2/5). [4 marks]

## Re-teach
- **Diagram (for answers that add or keep a bottom): area model.** Draw a square. Cut it into 4 columns and shade 3, then into 5 rows and shade 2. The double-shaded part is 6 small boxes out of 20. Template: `areaModelFractions`.
- **Analogy (for "answer got bigger"): a part of a part.** Imagine you own 3/4 of a plot and give away 2/5 of your share. You gave away part of a part, so it must be less than your 3/4 and less than 2/5 of the whole plot.
- **Other method: cancel first.** Look for a top and a bottom with a common factor across the two fractions and divide both. The numbers stay small and you do not need to simplify at the end.

## Mistake map
| ID | Wrong answer (for 3/4 × 2/5) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| FRAC-7.05/m1 | 23/20 | made a common bottom of 20 and added (15/20 + 8/20) | FRAC-7.05/s1 | FRAC-7.02 | "23/20 is more than 1. A part of a fraction must be smaller than the fraction. Multiplying does not need a common bottom." |
| FRAC-7.05/m2 | 3/2 | multiplied the tops and kept one bottom (6/4) | FRAC-7.05/s2 | FRAC-7.05 | "6/4 is more than 1. Quarters and fifths together make smaller pieces. What do you do with both bottoms?" |
| FRAC-7.05/m3 | 2/3 | multiplied the tops but added the bottoms (6/9) | FRAC-7.05/s2 | FRAC-7.05 | "Look at the grid: 4 columns and 5 rows make how many boxes?" |
| FRAC-7.05/m4 | 15/8 | flipped the second fraction and multiplied (3/4 × 5/2) | FRAC-7.05/s1 | FRAC-7.10 | "Flipping is for dividing. Here the sign is times, so keep 2/5 as it is." |

## Wording variations
"Multiply", "Work out", "Find the product of", "Find 2/5 of 3/4", "What fraction of the plot is ...", "Calculate 3/4 × 2/5, giving your answer in its simplest form", "Evaluate". Wanted vs unwanted: "2/5 of 3/4" (multiply) against "2/5 more than 3/4" (add).

## Contexts
Kenya-ambitious (part of a maize field harvested, a fraction of a class that walks to school, a share of a family plot), world (a fraction of a pizza that is vegetarian, a fraction of a playlist), future/imagination (Imagine 2/5 of a space station is lab space and 3/4 of the labs are in use).

## Word-question marks
| Phrase | Role |
|---|---|
| "3/4 of Kamau's farm" | Total or whole |
| "2/3 of the maize part" | Rate |
| "What fraction of the whole farm" | Asked |
| "By Friday" | Not useful |
| "of the harvested maize" | Connecting words |
| "4/5 ... is sold" | Given amount |

