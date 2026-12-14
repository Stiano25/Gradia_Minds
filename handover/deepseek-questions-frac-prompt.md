# Task: question pools for the twelve pending FRAC nodes (FRAC-7.01, 7.03 to 7.12, 8.03)

The nodes to do are exactly the ones whose `templates/FRAC-<id>.js` still has `"pending": true`: **FRAC-7.01, 7.03, 7.04, 7.05, 7.06, 7.07, 7.08, 7.09, 7.10, 7.11, 7.12 and 8.03**. FRAC-7.02, FRAC-8.01 and FRAC-8.02 are finished: they are your examples, do not change them.

You are working in `E:\EduVibe Ke`. Branch: `feat/feedback-data-gaps`. Stiano reviews first.

## Why
These nodes have a lesson but no questions: their `backend/question-generation/templates/<NODE>.js` is a generated stub (`"pending": true`, `templates: []`), so the player has nothing to ask. Write real question templates for them, with a number-filled "why" line on every part, the same way FRAC-7.02, FRAC-8.01 and FRAC-8.02 were done.

## Study first
- Finished examples (copy their structure): `templates/FRAC-7.02.js` (add fractions), `FRAC-8.01.js` (reciprocals), `FRAC-8.02.js` (order of operations). Also `DEC-8.04.js` for the `dp` and `round`/`exact` pattern. Each has node-level `steps` and `mistakes`, 13 templates (4 easy, 5 standard, 4 exam), `sample(rng)` for parameters, `build(params)` for the question, each part with `answer`, an independent `check`, and `distractors`. Hand-written files have no `pending` flag, so `build-modules.js` skips them.
- `backend/question-generation/README.md` (validator rules and decisions, including rule 17 on asked forms: "as a mixed number" / "as an improper fraction") and `backend/concept-brain/lessons/FORMAT.md`.
- Each node's lesson `backend/concept-brain/lessons/<NODE>.md`: step boxes, named mistakes, contexts, gold examples. Questions must follow its steps and mistake ids. Also read `handover/decision-g9-11-node-generation.md`.
- Number-filled why lines: the instructions in `handover/deepseek-why-numbers-prompt.md` and the `why` helpers in `FRAC-7.02.js` (`denomWhy`) and `FRAC-8.01.js` (`recipWhy`). Same hard rules: arithmetic by code, provably true, skip rather than guess, plain lines 14 words or fewer.

## Scope (touch ONLY these)
For each node: `templates/<NODE>.js` (replace the generated stub with a hand-written file, remove the `pending` flag and the "generated ... do not edit by hand" header), and the regenerated `pools/<NODE>.json` and `frontend/public/player-data/<NODE>.json`. If a rebuild of the lesson modules would overwrite a hand-written template, stop and report; do not change `build-modules.js`.

## Rules for the questions
- Every answer is typed, computed in code and re-computed by an independent route (`check`), for example exact rational arithmetic with `rat`. No answer written by hand.
- Fraction answers use the `rat` type from `lib/answers.js`. Mixed numbers are fine: a value is a value, and the prompt can ask for a form (rule 17).
- Distractors are named mistakes from the lesson, each tied to its step. Only add a distractor when the mistake gives a different value from the answer.
- Word stories start with "Imagine"; money is written `KSh 12.50`; prompts use `^` and plain fractions (`3/4`, `2 1/3`).
- Compare / order nodes (7.01 and any ordering template): the answer is the original fraction (or list of original fractions in order), never the rewritten one. Use an answer type the marker can compare (`rat` or a `list` of `rat`). If none fits, report instead of inventing one.
- Any part that rounds (for example a fraction turned into a decimal) carries `round` and `exact` as in DEC-8.04 and DEC-8.05.
- **Rounded decimals keep their zero.** Where an answer or a why line shows a rounded decimal (money, d.p., s.f.), write it with the asked number of places: 12.70, not 12.7. Set `dp` on the part and on each distractor, as in `DEC-8.04.js`. See `handover/log-trailing-zero-display.md`. Do not change the engine again. Most FRAC answers are exact fractions and need no `dp`.
- Easy bands may be the plain skill with small numbers; exam bands use mixed numbers, brackets or word stories as the lesson's bands describe. Keep the fresh-instance capacity per band at or above the validator minimum (30 for easy).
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

Then restore unrelated rewritten player-data files (WHL-7.05.json churn in particular), and run a throwaway checker that prints 8 random questions per node with answer, `whys` and, where rounded, `round` and `exact`. Read them and fix anything not true. Delete the checker.

## Report (short)
- Files changed.
- Per node: templates per band, parts with a number-filled why, and any skip with its reason.
- 3 sample questions per node with answer and why.
- Anything unsure (answer types the marker cannot compare, distractors that could not be made, lessons that look wrong).
