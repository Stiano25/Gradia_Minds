# Task: question pools for the two rounding nodes (DEC-8.04, DEC-8.05), with rounding data

You are working in `E:\EduVibe Ke`. Branch: `feat/feedback-data-gaps`. Stiano reviews first.

## Why
Item 2 of the handoff said to add `round` + `exact` to the decimal templates. On checking: DEC-7.02, 7.05, 8.04 and 8.05 are `pending: true` nodes with no question pool at all, and DEC-7.03 is multiplication (nothing to round). The commonest slip, "round 3.46 to 1 dp, typed 3.4", lives in DEC-8.04 (decimal places) and DEC-8.05 (significant figures). So the first real job is to give those two nodes proper question templates, with the rounding data so the player can say "So close!".

## Study first
- `backend/question-generation/templates/WHL-7.03.js`: the finished example. See `roundPart`, `round: { nearest: ... }`, `exact`, the distractors built from named mistakes, and how a node exports bands (easy/medium/hard) and parts.
- `backend/question-generation/lib/engine.js` (line ~20) and `export-player.js` (line ~213): they already pass `round` and `exact` through. For decimal places use `round: { places: N }`; the marker (`frontend/src/pages/learner/player/marking.ts`, `closeSlip`) reads `nearest` or `places`. For significant figures there is no `sf` support in `closeSlip`: do NOT change marking.ts; for DEC-8.05 give `exact` and an explicit `round: { nearest: <the power of ten the s.f. falls on for that value> }` computed in code per question, which is the same thing as long as the question is one value.
- The lesson sources `backend/concept-brain/lessons/DEC-8.04.md` and `DEC-8.05.md` (steps, mistakes, contexts). Questions must follow their steps and mistake ids. `backend/concept-brain/lessons/FORMAT.md` and `handover/decision-g9-11-node-generation.md` for rules.

## Scope (touch ONLY these)
`backend/question-generation/templates/DEC-8.04.js` and `DEC-8.05.js` (if these are generated from the lesson `.md` by `build-modules.js` and a rebuild would overwrite them, stop and report how the other hand-built nodes, e.g. WHL-7.03, avoid that; do not change the build script without telling me), their regenerated `pools/*.json` and `frontend/public/player-data/*.json`.

## Hard rules
- No `git checkout/switch/reset/clean/stash/pull` (exception: `git checkout -- <file>` for unrelated player-data files the export rewrites). No commit or push. Never write the word "claude".
- All arithmetic in code; every answer correct by construction; answers typed (no multiple choice for the answer), 13 templates per node like the pilots if the node's mistakes allow it, spread over the three bands.
- Round half up (away from zero for negatives), as `lessons/lib/sums.js` does.
- Distractors: each one a named mistake from the lesson (truncated instead of rounded, rounded the wrong place, counted places from the wrong side, forgot leading zeros for s.f., etc.), same style as WHL-7.03.

## Done looks like
From `backend/`: `npm run questions:build`, `npm run questions:validate` (0 errors), `npm run player:export`, `npm test` pass. Checker (throwaway): for 8 random questions per node print prompt, answer, `round`, `exact`; verify by hand that the answer follows from exact+round. Restore unrelated rewritten player-data files.

## Report (short)
Files changed; templates per band; sample questions with round/exact; any place where `closeSlip` cannot handle the data (list them, do not fix marking.ts); anything unsure.
