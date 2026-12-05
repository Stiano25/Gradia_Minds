# WHL-7.15 · LCM by the factor method

Family: Whole numbers and factors (WHL) · Level 7.15 · Hard prerequisite: WHL-7.13 (prime factorisation) · Bands 4/5/4 · KICD-checked · Status: gold draft

**Why this node for the family:** it is a step-by-step procedure on top of a prerequisite (prime factorisation), has a famous wrong answer (the product), and its twin WHL-7.14 (GCD) can be generated from it by flipping one step. Most WHL nodes are either "rule + test" (divisibility) or "procedure" (this one).

## Step boxes
| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |
|---|---|---|---|
| WHL-7.15/s1 | Write each number as a product of primes (index form) | WHL-7.13 | You wrote the number as a product of primes. |
| WHL-7.15/s2 | List every prime that appears in any number | WHL-7.13 | You listed every prime that appears in the numbers. |
| WHL-7.15/s3 | For each prime, keep its **highest** power | stay (WHL-7.15) | You kept the highest power of each prime. |
| WHL-7.15/s4 | Multiply the kept powers | ROOT-multiplication-facts | You multiplied the kept powers to get the LCM. |

## I do
**Example A (plain): Find the LCM of 12 and 18.**
1. 12 = 2² × 3
2. 18 = 2 × 3²
3. Primes used: 2 and 3
4. Highest power of 2 is 2². Highest power of 3 is 3².
5. LCM = 2² × 3² = 4 × 9 = **36**
6. Check: 36 ÷ 12 = 3 and 36 ÷ 18 = 2, both exact.
7. ~~12 × 18 = 216~~ (crossed out, margin note: "216 is a common multiple, but not the lowest. 36 fits both and is smaller.")

**Example B (three numbers): Find the LCM of 20, 30 and 45.**
1. 20 = 2² × 5, 30 = 2 × 3 × 5, 45 = 3² × 5
2. Highest powers: 2², 3², 5
3. LCM = 4 × 9 × 5 = **180**
4. Check: 180 ÷ 20 = 9, 180 ÷ 30 = 6, 180 ÷ 45 = 4.

## You do (check) — typed
**Find the LCM of 24 and 36.** Answer: **72** (24 = 2³ × 3, 36 = 2² × 3²). Accept "72" only.
- Right with no help → skip to You do rounds.
- Wrong → show the step table above, highlight the failing step from the mistake map, go to We do.

## We do (step boxes laid out, aimed at the failed step)
1. LCM of 8 and 12 → 8 = 2³, 12 = 2² × 3; highest 2³ and 3 → 24.
2. LCM of 10 and 25 → 10 = 2 × 5, 25 = 5²; highest 2 and 5² → 2 × 25 = 50. (The prime 5 is in both with different powers. Keep the bigger.)
3. LCM of 4, 6 and 10 → 4 = 2², 6 = 2 × 3, 10 = 2 × 5; highest 2², 3, 5 → 60.

## You do — rounds of 5 (what the bands look like; not the pool)
Round 1 is all on this node. From round 2: 3 node + 1 review + 1 probe.
- Easy: LCM of 6 and 8 (24). Factorisations may be pre-filled.
- Standard: LCM of 36 and 60 (180).
- Exam-style: "(a) Express 84 and 90 as products of prime factors. (b) Hence find the LCM of 84 and 90. [3 marks]" (84 = 2² × 3 × 7, 90 = 2 × 3² × 5; 1260). Also "Write the LCM of 2² × 3 and 2 × 3² × 5 in index form" (2² × 3² × 5).
Pool size, templates and answer checking belong to the question step.

## Re-teach (picked by the mistake)
- **Diagram (for "product" answers): two-circle prime diagram.** 12 = 2·2·3 and 18 = 2·3·3. Shared primes {2, 3} sit in the overlap and are counted once. LCM = everything in both circles multiplied = 2 × 3 × 2 × 3 = 36. (The overlap alone is the GCD, 6, which previews WHL-7.14.) Template: `primeVenn`.
- **Analogy (for "GCD" answers): two buses.** One bus leaves every 12 minutes, the other every 18, both at 8:00. When do they leave together again? 36 minutes. "Together again" is never sooner than the slower bus's gap, so the LCM is never smaller than the bigger number.
- **Other method: list multiples** (12, 24, 36 … and 18, 36 …). Fine for small numbers, slow for 84 and 90, which is why the factor method exists.

## Mistake map (node level; code detects each wrong answer from the numbers)
| Wrong answer | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|
| 864 (24 × 36) | multiplied the numbers | s3 | WHL-7.15 | "Shared primes are counted once. Is there a smaller number both divide into?" |
| 12 (GCD) | took lowest powers or only common primes | s3 | WHL-7.14 (mix-up) | "Is 12 a multiple of 36? An LCM must be a multiple of both." |
| smaller than the larger number | lost a prime | s2 | WHL-7.13 | sense-check: LCM ≥ biggest number |
| a prime not fully split (4 × 6) | stopped factorising early | s1 | WHL-7.13, WHL-7.07 | step down to prime factorisation |
| multiplication slip | arithmetic | s4 | ROOT-multiplication-facts | "Recheck 8 × 9" |

## Wording variations (rule: vary how the instruction is worded)
"Find the LCM", "Find the lowest common multiple", "Find the smallest number divisible by both", "Express as a product of primes", "Write in index form".

## Contexts
Plain numbers dominate this node (word problems live in WHL-7.16). One short context line is fine: buses/matatus on a timetable, lights flashing, drum beats.

## For the generator
- **Copy to other WHL procedure nodes (7.13, 7.14):** step table, I do A plain + B harder, a typed check, a "crossed-out margin note", two re-teach methods, mistake table with a "reveals" column.
- **Change per node:** the step list, the numbers, the mistake rows.
- WHL-7.14 reuses this lesson with s3 = keep the **lowest** power of common primes.
- Rule/test nodes (7.8 to 7.12): replace the steps with "apply the test, state the verdict", and always include a number that looks like it passes but fails.

## Stiano check
- Is 20, 30, 45 too heavy for I do B? Swap for two numbers if so.
- Is "primeVenn" simple enough for Grade 7?
