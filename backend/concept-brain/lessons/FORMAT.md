# Generated lesson format (28 Nov 2026)

Every generated lesson is `backend/concept-brain/lessons/<NODE-ID>.md` and follows the six gold lessons in `../gold-lessons/` (read the gold lesson of the same family first, and its "For the generator" section). This file lists what is fixed so a script can check it. Sections are `##` headings, in this order, with these exact names.

## Header (before the first ##)
```
# NODE-ID · Node name
Family: <family name> (<CODE>) · Level <grade.order> · Hard prerequisites: <ids with a few words> · Bands 4/5/4 · <KICD-checked | Innodems-unchecked> · Status: generated draft from NODE-GOLD
**Why this node:** one or two sentences: what is new here, the famous wrong answer, what it feeds.
```
Prerequisites and band numbers come from `concept-brain/edges.json` and `nodes.json`, not from memory.

## Sections
1. `## Step boxes`: table `| ID | Step the learner types | If this step fails, step down to | Why line (shown when right) |`. IDs are `NODE-ID/s1`, `s2`, ... (3 to 5 steps, consecutive). Step-down is a real node ID from `nodes.json` (a prerequisite, a sibling or a `ROOT-...` stub) or `stay (NODE-ID)`. The Why line is one plain sentence, past tense ("You added the indices"), 14 words or fewer, saying what the learner did (not what to do). It may use `{n1}`..`{n4}` (the prompt's numbers in order) or `{answer}` (the right answer); use a numbered placeholder only when that position means the same in every template, otherwise use `{answer}` or no placeholder.
2. `## I do`: **Example A** (plain, clear) and **Example B** (one layer harder: mixed numbers, letters, three numbers, a word question). Numbered lines, one reveal each. Example A contains one crossed-out common mistake as `~~wrong working~~ (margin note: "one line, plain")`. The note must let the learner sense-check, not just say "wrong".
3. `## You do (check) — typed`: one question, `Answer: **x**` and what the code accepts. The wrong answers in the mistake map must come from this question's numbers.
4. `## We do`: 2 or 3 guided questions, each aimed at a step (say which), with answers.
5. `## You do — rounds of 5 (illustration)`: lines `- Easy:`, `- Standard:`, `- Exam-style:`. The exam-style item is KJSEA-like: structured, several parts (a)(b)(c) or several steps, marks in square brackets such as `[3 marks]`, plain words, one multi-step chain where part (b) uses part (a). Give the answer.
6. `## Re-teach`: 2 or 3 options (diagram with a template name, analogy, other method), each saying which mistake picks it. Diagram templates are named only; they need not exist yet.
7. `## Mistake map`: table `| ID | Wrong answer (for the check question) | What they did | Failing step | Reveals | Feedback |`. IDs are `NODE-ID/m1`, `m2`, ... (4 to 7 rows). Failing step is one step ID. Reveals are real node IDs (or `ROOT-` stubs), each one this node, a prerequisite, a sibling, or a Grade 1-6 root. Prefer mistakes that are real learner errors (see the family seeds in `mistake-seeds.json` and the gold mistake map), not made-up slips. Every wrong answer is a number or expression that code can produce from the check question.
8. `## Wording variations`: how exams phrase it (include "wanted vs unwanted" style pairs where the node allows).
9. `## Contexts`: Kenya-ambitious, world, future/imagination, one line each. Prices and measures are written as "Imagine ..." unless from a checked fact table. English names (Grace, David, Mary, Peter, Ruth, Daniel, Sarah, James, Esther, John, Faith, Joseph, Anna, Samuel), KSh for money.
10. `## Word-question marks` (only when words carry the maths, otherwise leave this section out): role per phrase using the seven roles in `word-roles.json` (Asked, Given amount, Rate, Total or whole, Connecting words, Condition, Not useful).
11. `## Checked sums`: a fenced block, language tag `sums`, one claim per line, `expression = value` or `expression != value`. Every number the lesson states as a result must appear here: all of Example A and B, the check answer, every We do answer, the easy/standard/exam answers, and every wrong answer in the mistake map (as `!=` against the right answer, or `=` for what the mistake computes). Allowed in expressions: + - * / ^ ( ), decimals, fractions as `a/b`, mixed numbers written as `(2+3/4)`, and the functions gcd(a,b), lcm(a,b), mod(a,b), sqrt(x), cbrt(x), round(x,dp), sf(x,n), digitsum(n), abs(x). All arithmetic is exact (no floating point). A script evaluates this block; a line that fails fails the validator. Minimum 8 lines.
12. `## For the generator`: what to copy to the neighbours and what to change (only on nodes that other nodes copy from; optional otherwise).

## Rules
- Plain language, short lines, teen reader (Grades 7 to 9). No mascots, no Vibe, Kai or Remy. No "Claude" anywhere.
- The typed answers use `^` for powers and `a/b` for fractions.
- Do not invent real-world prices or facts; use "Imagine" or no number.
- Vary instruction wording across the examples and band items.
- Sense-check lines teach estimation ("answer must be bigger or smaller than ...").
- Nothing in a lesson may contradict `handover/decision-g9-11-node-generation.md`.
