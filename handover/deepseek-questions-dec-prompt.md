# Task: question pools for the ten pending DEC nodes (DEC-7.01, DEC-7.02, DEC-7.04, DEC-7.05, DEC-8.01, DEC-8.02, DEC-8.03, DEC-8.06, DEC-8.07, DEC-R.01)

You are working in `E:\EduVibe Ke`. Branch: `feat/feedback-data-gaps`. Stiano reviews first.

## Why
These ten nodes have a lesson but no questions: their `backend/question-generation/templates/<NODE>.js` is a generated stub (`pending: true`, `templates: []`), so the player has nothing to ask. Write real question templates for them, with a number-filled "why" line on every part, the same way DEC-8.04 and DEC-8.05 were done.

## Study first
- Finished examples: `templates/DEC-8.04.js`, `DEC-8.05.js` (hand-written, no `pending` flag, so `build-modules.js` skips them), `DEC-7.03.js`, and `WHL-7.03.js`. Copy their structure: node-level `steps` and `mistakes`, 13 templates (4 easy, 5 standard, 4 exam), `sample(rng)` for parameters, `build(params)` for the question, each part with `answer`, an independent `check`, and `distractors`.
- `backend/question-generation/README.md` (the validator rules and decisions) and `backend/concept-brain/lessons/FORMAT.md`.
- Each node's lesson `backend/concept-brain/lessons/<NODE>.md`: the steps, named mistakes, contexts and gold examples. Questions must follow its steps and mistake ids. Also read `handover/decision-g9-11-node-generation.md`.
- Number-filled why lines: the instructions in `handover/deepseek-why-numbers-prompt.md` and the `why` helpers at the bottom of `DEC-8.04.js` (`dpWhy`). Same hard rules: arithmetic by code, provably true, skip rather than guess, plain lines 14 words or fewer.

## Scope (touch ONLY these)
For each node: `templates/<NODE>.js` (replace the generated stub with a hand-written file, remove the `pending` flag and the "generated ... do not edit by hand" header), and the regenerated `pools/<NODE>.json` and `frontend/public/player-data/<NODE>.json`. If a rebuild of the lesson modules would overwrite a hand-written template, stop and report; do not change `build-modules.js`.

## Rules for the questions
- Every answer is typed, computed in code and re-computed by an independent route (`check`). No answer written by hand.
- Distractors are named mistakes from the lesson, each tied to its step. Only add a distractor when the mistake gives a different value.
- Word stories start with "Imagine"; money is written `KSh 12.50`; prompts use `^` and plain fractions.
- Recurring decimals (DEC-8.02, DEC-8.03): use an answer type the marker can compare (a fraction value, or a typed form the existing answers library accepts). If none fits, report instead of inventing one.
- Any part that rounds carries `round` and `exact` as in DEC-8.04 and DEC-8.05.
- **Rounded decimals keep their zero.** Where an answer or a why line shows a rounded decimal (money, d.p., s.f.), write it with the asked number of places: 12.70, not 12.7. Set `dp` on the part and on each distractor, as in `DEC-8.04.js`. See `handover/log-trailing-zero-display.md`. Do not change the engine again.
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

Then restore unrelated rewritten player-data files, and run a throwaway checker that prints 8 random questions per node with answer, `whys` and, where rounded, `round` and `exact`. Read them and fix anything not true. Delete the checker.

## Report (short)
- Files changed.
- Per node: templates per band, parts with a number-filled why, and any skip with its reason.
- 3 sample questions per node with answer and why.
- Anything unsure (answer types the marker cannot compare, distractors that could not be made, lessons that look wrong).
