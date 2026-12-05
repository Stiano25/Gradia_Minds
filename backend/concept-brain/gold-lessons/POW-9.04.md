# POW-9.04 · Law: multiply same base, add indices

Family: Powers and roots (POW) · Level 9.04 · Hard prerequisite: POW-9.03 (write repeated multiplication as a power) · Bands 4/5/4 · KICD-checked · Status: gold draft

**Why this node:** the first index law, with the family's top mistake (a³ × a² = a⁶). It is the algebra-style template for the other laws (9.05, 9.06), and the jump from numbers to letters happens here.

## Step boxes
| ID | Step | If it fails, step down to | Why line (shown when right) |
|---|---|---|---|
| POW-9.04/s1 | Check the bases are the same | stay (POW-9.04) | You checked whether the bases were the same first. |
| POW-9.04/s2 | Add the indices (a letter on its own has index 1) | POW-9.03 | You added the indices instead of multiplying them. |
| POW-9.04/s3 | Keep the base. Multiply any numbers in front. | ROOT-multiplication-facts | You kept the base the same. |

## I do
**Example A: 2³ × 2⁴**
1. Write it out: (2 × 2 × 2) × (2 × 2 × 2 × 2)
2. Count the 2s: 3 + 4 = 7 → 2⁷ = **128**
3. Check: 8 × 16 = 128. ✓
4. ~~a³ × a² = a⁶~~ (margin note: "(a·a·a) × (a·a) has five a's, not six.")

**Example B (letters and numbers): 3a² × 4a⁵**
1. Numbers: 3 × 4 = 12
2. Letters: a² × a⁵ = a⁷ (2 + 5)
3. **12a⁷**

## You do (check) — typed
**p⁴ × p³** Answer: **p⁷**. The player gives a ^ key. Accept "p^7" and "p⁷" only. "p7" is not marked wrong: show a gentle nudge "Write the power with ^, like p^7" and let them retype (p7 reads as p × 7).
- Right → skip to rounds. Wrong → mistake map → We do.

## We do
1. a⁶ × a² → same base, add 6 + 2 → **a⁸**
2. 4x³ × 3x⁴ → 4 × 3 = 12; x³ × x⁴ = x⁷ → **12x⁷**
3. 2³ × 3² → bases differ, the law does not apply. Work out each: 8 × 9 = **72**.

## You do — rounds of 5 (illustration)
- Easy: 3⁴ × 3² (3⁶)
- Standard: 5a³ × 2a⁴ (10a⁷)
- Exam-style: "(a) Simplify 3y² × 2y³ × y. (b) Given that 2ⁿ × 2³ = 2⁸, find the value of n. [3 marks]" (6y⁶; 5). Multi-step: "Simplify 4x³ × 3x² × x, then find its value when x = 2. [3 marks]" (12x⁶ = 768)

## Re-teach
- **Main: count the factors.** A row of boxes: a a a | a a → five a's. Always shown first. Template: `powerChain`.
- **Test with small numbers.** 2² × 2³ = 4 × 8 = 32 = 2⁵, but 2⁶ = 64. A fast check for any law.
- No analogy: none maps exactly onto index laws, so the lesson uses the factor count only.

## Mistake map
| Wrong answer (for p⁴ × p³) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|
| p¹² | multiplied the indices | s2 | POW-9.03 (meaning of an index) | "p⁴ is p·p·p·p. How many p's in total?" Do not mention (a³)² yet. |
| p⁴³ | wrote the indices side by side | s2 | POW-9.03 | "Count the p's: 4 and 3 more." |
| 7p | added the indices and turned them into a coefficient | s3 | POW-9.03 | "The 7 counts how many p's, so it is a small number above p." |
| 4⁷ (for 2³ × 2⁴) | multiplied the bases | s3 | POW-9.04 | "The base is the thing being repeated. It stays 2." |
| 14 (for 2⁷ evaluated) | read 2⁷ as 2 × 7 | evaluate | POW-9.03 | "2⁷ means seven 2s multiplied." |
| 6⁵ (for 2³ × 3²) | combined different bases | s1 | POW-9.04 | "Bases differ, so work each out first." |

## Wording variations
"Simplify", "Write as a single power", "Express as one power of 2", "Find n", "Evaluate" (with a number base).

## Contexts
Mostly plain algebra and numbers. Exam-style questions may use a context line (growth of bacteria doubling, file sizes).

## For the generator
- **Copy to POW laws:** write-out expansion first, then the law as a conclusion, test-with-numbers fallback, a "bases differ" trap in We do.
- POW-9.05 (divide): the cancel-and-count picture; crossed-out mistake divides the indices.
- POW-9.06 (power of a power): this is where 3 × 2 = 6 is correct. Link back to the p¹² feedback.
- Typed superscripts: confirm the ^ key design with the lesson player.

## Stiano check
- Is "mention (a³)² later" the right way to handle p¹²?
- 2ⁿ × 2³ = 2⁸ as exam band here, or move to a later node?
