# Question generation per node (proving set, 28 Nov 2026)

Pools of 13 questions per node (bands 4 easy / 5 standard / 4 exam, the targets in `concept-brain/nodes.json`), built from code templates. Every answer is computed, then re-computed by an independent route. The AI writes no answers. Nothing in the app reads these files yet, and no database table is involved: output is files only.

Proving set: the six gold-lesson nodes WHL-7.15, FRAC-7.02, DEC-7.03, INT-9.02, POW-9.04, RATIO-8.05.

## Run (from `backend/`)

    npm run questions:build                 # templates/*.js -> pools/*.json (deterministic, seeded by node id)
    npm run questions:validate              # exit 1 on any error; add -- --json for machine output
    node --test test/questionGeneration.test.js

## Files

| Path | What |
|---|---|
| `templates/<NODE>.js` | One module per node: `steps`, `mistakes` (node-level mistake map), `templates` (each has `sample(rng)` giving params and `build(params)` giving the question). Edit these. |
| `pools/<NODE>.json` | Generated pool. Do not edit by hand. |
| `lib/answers.js` | Typed answers (`rat`, `mono`, `primes`, `list`, `text`), parsing of what a learner types, `mark()`, accepted forms. |
| `lib/engine.js`, `lib/rng.js` | Builds a pool; seeded random numbers. |
| `build.js`, `validate.js` | Build script and validator. |

## A question record

`{ id, nodeId, band, templateId, kind (plain|word), wording, context, params, stem, parts[], marksTotal? }`.
Each part: `{ label, prompt, marks?, answer {value, display, display_sup}, accepted[], distractors[ {value, display, mistakeId, reveals[node ids], failingStep} ] }`.
`params` is everything the template needs to rebuild the question exactly. Prompts use plain `^` for powers and `a/b` for fractions; the player renders them.
Pool file top level: `{ nodeId, seed, bands, steps, mistakes[ {id, did, step, reveals, feedback} ], questions[] }`.

## What the validator checks
1. Node exists and has bands; pool is 12-15 questions and matches the band counts exactly.
2. Every question is rebuilt from `templateId` + `params`: the whole stored record must be identical (so every answer, display, accepted form and distractor is recomputed by code). Each part's answer must equal its independent `check` (also done at build time).
3. Every accepted form reads back to the answer; the answer marks correct; typing each distractor is recognised as its mistake (`mark()` round trip).
4. Every mistake ID, step ID and `reveals` node ID exists (nodes in `nodes.json`; steps in the node's gold lesson text). Warning if a reveal is neither the node nor one of its prerequisites.
5. No repeated question, no repeated context, at least 3 instruction wordings, exam parts carry marks and totals add up, no distractor equals the answer or another distractor.

Known limit: the "independent check" is a second formula written by the same author. It catches slips, not a misreading of the maths. Stiano's sample review stays the second line.

## Decisions (one line each, with why)
1. Files only, in `backend/question-generation/`. Why: no DB tables or migrations (critical area); the concept brain is also files.
2. Answers have types the code can compare (rational, monomial, prime product, list, text), stored as plain JSON. Why: "code-checked answers" needs exact comparison, and the player needs to know what to accept.
3. Typed forms: any equal rational is accepted (17/12, 1 5/12, 1.4166 is not equal and is wrong); `p^7` and `p⁷` accepted; `p7` returns a nudge, not a wrong; minus accepts `-` and `−`. Why: matches the gold lessons.
4. Prompts are stored with `^` and plain fractions. Why: the player decides how to draw superscripts and fractions; the strict `^` notation is what learners type.
5. Distractors only when the mistake gives a different value. Why: a mistake that lands on the right value (e.g. 3 19/12) cannot be detected from a typed value; it needs the step boxes instead.
6. The mistake map is per node and generated in the template module with every row tied to a step in the gold lesson. Why: the feedback and step-down point to a step.
7. Word stories use English names, and "Imagine" opens a story only where it has a job: a made-up population, budget, price or measure that could be taken for a real fact, or a scene that needs imagining (space probe, Mars, bacteria). Personal and everyday stories just start. Why: Stiano's call; "Imagine" on every question adds nothing, but a made-up fact must not read as real.
8. Pool size is 13 for every node (4/5/4). Why: that is the band target in the concept brain; it sits inside the 12-15 rule.
9. Seeded by node ID, so a rebuild is byte-identical. Why: reviewable diffs.

## Result: proving set (6 nodes, 78 questions)
Validator: 0 errors, 6 warnings (all five reveal warnings come straight from the gold mistake maps: the revealed node is a sibling or a Grade 1-6 root with no path in the graph; one mistake, FRAC-7.02/m4 "did not carry", cannot be expressed as a different value, so no question uses it).

Extra decisions (one line each, with why)
10. Per-node `displayStyle` (`decimal` for DEC, `mixed` for FRAC): answers and distractors display the way the learner types them. Why: a decimal answer shown as 6/25 looks wrong in a decimal lesson.
11. Exam slots that mirror a gold example (WHL, FRAC, DEC) use fixed numbers. Why: the gold examples must appear; the other exam slots are randomised.
12. Where a gold row said "s1/s2" or "s2/s3" the first step is used. Why: a distractor needs one failing step.
13. List answers (RATIO shares) only get distractors that are lists of the same length. Why: the typed-box marking compares like with like. So "stopped at one part" is used on single-number parts only.
14. Branch is feat/question-generation. Why: the project rule forbids the word "claude" in branch names (the session default branch name was not used).

Open questions
- A question asking "as an improper fraction" shows the answer as a mixed number in `display`; any equal form is accepted when typed. Player may want to show the form that was asked.
- Prompts show 12.5 where a price may read better as 12.50; a player-side currency format would fix it.
- Reveals that point to a sibling (WHL-7.14) or a G1-6 root: keep as in the gold lessons?
- Pool is 13 per node; round 1 uses 5 of the node's 13, so a learner sees each question at most once across about 2 rounds. Is 13 enough for BKT re-attempts?

## Coordinator decisions applied (28 Nov 2026)
15. Fresh instances: `freshQuestions(mod, node, band, count, salt)` in `lib/engine.js` gives new numbers from the same templates and band, seeded by node and salt (ids `NODE/f<salt>-NN`, not stored). They pass the same answer/check, distractor and marking rules, and `rebuild()` recreates one from its params. Fixed-number templates (gold examples) are skipped. The 13 stored questions stay the reviewed core pool. Why: 13 is too few for re-attempts.
16. Sibling and root reveals are kept. Why: matches the gold lessons.
17. Any equal form is accepted unless the prompt names one ("as a mixed number", "as an improper fraction"): then a correct value in another form returns `nudge` (like the `^` rule), and `display` shows the asked form. Part records carry `form`. Why: coordinator decision.
18. Money in prompts is written `KSh 12.50`. Why: coordinator decision.
