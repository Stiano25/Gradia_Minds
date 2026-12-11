# Task: question pools for the nine pending WHL nodes (WHL-7.07 to 7.14 and WHL-7.16)

WHL is the family "Whole numbers and factors": primes, divisibility tests, prime factorisation, GCD and LCM. The nodes to do are exactly the ones whose `templates/WHL-<id>.js` still has `"pending": true`: **WHL-7.07, 7.08, 7.09, 7.10, 7.11, 7.12, 7.13, 7.14 and 7.16**. The other WHL nodes are finished: use `WHL-7.03.js` as your main example (it is hand-written), plus `WHL-7.15.js` and `WHL-7.05.js`. Do not change any finished node. Also study `DEC-8.04.js` for the `dp`, `round` and `exact` pattern.

You are working in `E:\EduVibe Ke`. Branch: `feat/feedback-data-gaps`. Stiano reviews first.

## Why
These nodes have a lesson but no questions: their `backend/question-generation/templates/<NODE>.js` is a generated stub (`"pending": true`, `templates: []`), so the player has nothing to ask. Write real question templates for them, with a number-filled "why" line on every part, the same way WHL-7.03 was done.

## Study first
- Finished examples (copy their structure): `WHL-7.03.js` and the files named above. Each has node-level `steps` and `mistakes`, 13 templates (4 easy, 5 standard, 4 exam), `sample(rng)` for parameters, `build(params)` for the question, each part with `answer`, an independent `check`, and `distractors`. Hand-written files have no `pending` flag, so `build-modules.js` skips them.
- `backend/question-generation/README.md` (validator rules and decisions, including rule 17 on asked forms: "as a mixed number" / "as an improper fraction") and `backend/concept-brain/lessons/FORMAT.md`.
- Each node's lesson `backend/concept-brain/lessons/<NODE>.md`: step boxes, named mistakes, contexts, gold examples. Questions must follow its steps and mistake ids. Also read `handover/decision-g9-11-node-generation.md`.
- Number-filled why lines: the instructions in `handover/deepseek-why-numbers-prompt.md` and the `why` helpers in the finished WHL-7.03 and FRAC files. Same hard rules: arithmetic by code, provably true, skip rather than guess, plain lines 14 words or fewer.

## Scope (touch ONLY these)
For each node: `templates/<NODE>.js` (replace the generated stub with a hand-written file, remove the `pending` flag and the "generated ... do not edit by hand" header), and the regenerated `pools/<NODE>.json` and `frontend/public/player-data/<NODE>.json`. If a rebuild of the lesson modules would overwrite a hand-written template, stop and report; do not change `build-modules.js`.

## Rules for the questions
- Every answer is typed, computed in code and re-computed by an independent route (`check`). No answer written by hand.
- Answers use the answer types in `lib/answers.js` (`rat`, `mono`, `primes`, `list`, `text`); look at how WHL-7.03 and WHL-7.15 type whole numbers, lists (for example the factors of 12, or a list of primes) and prime factorisations (the `primes` type). Yes/no answers (is 342 divisible by 9?) must use an answer type the marker can compare; if none fits, report instead of inventing one. If an answer type the marker can compare does not exist for a question, report instead of inventing one.
- Distractors are named mistakes from the lesson, each tied to its step. Only add a distractor when the mistake gives a different value.
- **Word stories use a named person with an English first name.** Decision by Stiano: **English first names only, no local names** (no Wanjiru, Otieno, Njeri, Chebet, Kamau, Amina, Achieng, Akinyi and the like), and no "you" stories. Use only these names, spread evenly: Grace, David, Mary, Peter, Ruth, Daniel, Sarah, James, Esther, John, Faith, Joseph, Anna, Samuel. Example: "Grace has 6 1/2 m of ribbon. She uses 1 3/4 m for one gift."
- **"Imagine" only where it has a job.** Start a story with "Imagine" only when (a) it contains a made-up price or fact (a price, a speed, a population, a record) that a learner could mistake for a real one, or (b) the scene truly needs imagining (a rover on Mars, a space station, something that does not exist). Ordinary everyday stories (sharing a cake, cutting ribbon, a jug of juice) start plainly with the named person. Do not put "Imagine" on every story. Money is written `KSh 12.50`; prompts use `^` and plain fractions. Check by a script over the built pools that no name outside the list appears and that every story with a price or an invented fact starts with "Imagine".
- **Every why line must be true for that exact question.** Do not write a line that describes a step that did not happen (for example "you simplified 1/10 to 1/10", "you changed the mixed numbers" when there are none, "you multiplied by the bracket" on a subtraction). Make the line conditional or skip it. If a question says something about its own answer ("your answer is bigger than 1"), make the sample enforce it.
- In a multi-part exam question every part must vary with the sample; do not repeat an identical sub-question (same numbers, same answer) in every instance.
- Any part that rounds carries `round` and `exact` as in DEC-8.04 and DEC-8.05.
- **Rounded decimals keep their zero.** Where an answer or a why line shows a rounded decimal (money, d.p., s.f.), write it with the asked number of places: 12.70, not 12.7. Set `dp` on the part and on each distractor, as in `DEC-8.04.js`. See `handover/log-trailing-zero-display.md`. Do not change the engine again.
- Keep the fresh-instance capacity per band at or above the validator minimum (30 for easy). Draw parameters from wide enough ranges that each template has many distinct questions.
- Put shared helpers in a new file under `lib/` (like `lib/qkit.js`) rather than editing existing shared code; log any new shared file in `handover/log-whl-questions-shared-code.md`.
- Do not change `lib/engine.js`, `lib/answers.js`, `validate.js`, `export-player.js`, the frontend, or any other node.

## Hard rules
- No `git checkout`, `switch`, `reset`, `clean`, `stash` or `pull`. The one exception is `git checkout -- <file>` for unrelated player-data files the export rewrites. No commit and no push. Never write the word "claude".
- Do not touch auth, payments, database, deployment or any other critical area.
- Every line and answer must be true. Skip a node or part and say so rather than guess.

## Done looks like
From `backend/` all of these pass:
1. `npm run lessons:modules` (and `--check`)
2. `npm run questions:build`
3. `npm run questions:validate` (0 errors)
4. `npm run player:export`
5. `npm test -- --test-concurrency=4`

Then restore unrelated rewritten player-data files (WHL-7.05.json churn in particular) and delete any stray file (such as a `digest.txt`) you made, and run a throwaway checker that prints 8 random questions per node with answer, `whys` and, where rounded, `round` and `exact`. Read them and fix anything not true. Delete the checker.

## Report (short)
- Files changed.
- Per node: templates per band, parts with a number-filled why, and any skip with its reason.
- 3 sample questions per node with answer and why.
- Anything unsure (answer types the marker cannot compare, distractors that could not be made, lessons that look wrong).
