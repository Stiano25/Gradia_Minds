# FRAC-7.02 · Add fractions and mixed numbers

Family: Fractions (FRAC) · Level 7.02 · Hard prerequisites: FRAC-7.01 (compare fractions, equivalent fractions), WHL-7.15 (LCM) · Bands 4/5/4 · KICD-checked · Status: gold draft

**Why this node:** it is the first place fractions need a common denominator, the root of the most famous wrong answer in the family (adding tops and bottoms), and the template for subtract (7.03) and the later combined-operations nodes (8.02, 8.03).

## Step boxes
| ID | Step | If it fails, step down to | Why line (shown when right) |
|---|---|---|---|
| FRAC-7.02/s1 | Find a common denominator (LCM of the denominators) | WHL-7.15 | You found a common denominator for the fractions. |
| FRAC-7.02/s2 | Rewrite each fraction with it (same number on top and bottom) | FRAC-7.01 | You rewrote each fraction with the common denominator. |
| FRAC-7.02/s3 | Add the tops. Keep the bottom. | stay (FRAC-7.02) | You added the tops and kept the bottom. |
| FRAC-7.02/s4 | Simplify; turn improper into mixed. For mixed numbers: add wholes and fractions separately, then carry. | ROOT-mixed-numbers-to-improper-fractions | You simplified the answer into its simplest form. |

## I do
**Example A: 1/2 + 1/3**
1. Halves and thirds are different-sized pieces. Cut both into sixths (LCM of 2 and 3 is 6).
2. 1/2 = 3/6 and 1/3 = 2/6
3. 3/6 + 2/6 = **5/6**
4. ~~1/2 + 1/3 = 2/5~~ (margin note: "2/5 is smaller than 1/2. Adding a positive number can never make it smaller.")

**Example B: 2 3/4 + 1 5/6**
1. LCM of 4 and 6 is 12. 3/4 = 9/12 and 5/6 = 10/12.
2. Wholes: 2 + 1 = 3. Fractions: 9/12 + 10/12 = 19/12 = 1 7/12.
3. 3 + 1 7/12 = **4 7/12**
4. Check as improper fractions: 11/4 + 11/6 = 33/12 + 22/12 = 55/12 = 4 7/12.

## You do (check) — typed
**3/4 + 2/3** Answer: **17/12 or 1 5/12** (code accepts any equal form).
- Right → skip to rounds. Wrong → mistake map shows the failed step → We do.

## We do
1. 2/5 + 1/10 → common bottom 10: 4/10 + 1/10 = 5/10 = **1/2** (the simplify step).
2. 5/6 + 3/8 → bottom 24: 20/24 + 9/24 = 29/24 = **1 5/24** (the improper step).
3. 1 2/3 + 2 3/4 → bottom 12: 8/12 + 9/12 = 17/12 = 1 5/12; wholes 3; total **4 5/12**.

## You do — rounds of 5 (illustration)
- Easy: 1/4 + 2/4, then 1/2 + 1/4 (one denominator is a multiple of the other).
- Standard: 2/3 + 1/5, 1 1/2 + 2 1/3.
- Exam-style: "Work out 2 1/2 + 1 1/3 + 3/4, giving your answer as a mixed number. [3 marks]" (4 7/12). Word: "Grace walks 3/4 km to school, then 2/3 km to the shop. How far does she walk altogether? [2 marks]" (1 5/12 km). Also 3 5/8 + 2 3/4 (6 3/8).

## Re-teach
- **Diagram: fraction bars.** Two bars the same length; cut into halves and thirds, then both into sixths so pieces match, then count. Template: `fractionBars`.
- **Analogy: you can only count pieces that are the same size.** A chapati cut into halves and a chapati cut into thirds: cut both into sixths, then count the sixths.
- **Other method (for learners who can't spot the LCM): multiply the bottoms.** a/b + c/d = (a×d + c×b)/(b×d), then simplify. Works every time, bigger numbers.

## Mistake map
| Wrong answer (for 3/4 + 2/3) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|
| 5/7 | added tops and added bottoms | s1 | FRAC-7.02 | "Is 5/7 more than 3/4? Check on the bar." |
| 5/12 | found 12 but did not rescale the tops | s2 | FRAC-7.01 (equivalent fractions) | "3/4 is not 3/12. What do you multiply top and bottom by?" |
| 11/12 | rescaled 3/4 to 9/12 but left 2/3 as 2/12 | s2 | FRAC-7.01 | "Both fractions need the same bottom. What is 2/3 in twelfths?" |
| 3 19/12 (for 2 3/4 + 1 5/6) | added wholes and fractions but did not carry | s4 | ROOT-mixed-numbers-to-improper-fractions | "19/12 is more than one whole. Move the extra whole across." |

## Wording variations
"Add", "Find the sum of", "How much altogether", "What is 3/4 more than 2/3", "Give the answer as a mixed number" / "as an improper fraction".

## Contexts
Kenya-ambitious (shared chapati, distance walked, tank of fuel), world (pizza slices, bus route), future (a rover battery used 1/4 then 1/3).

## For the generator
- **Copy to FRAC nodes:** the "sense-check crossed out" (answer must be bigger or smaller than X), two worked examples where B adds a layer (mixed numbers), bars as the diagram, "multiply bottoms" fallback.
- **Change per node:** step list, numbers, mistake rows.
- FRAC-7.03 (subtract): reuse with "subtract tops", crossed-out mistake subtracts the bottoms too.
- FRAC-7.04 to 7.11 (multiply, divide): the diagram changes to area models and "how many fit".

## Stiano check
- Is the "multiply bottoms" method wanted, or do we teach LCM only?
- The 5/12 row: is it too easy to guess from the numbers? Fine for a typed answer.
