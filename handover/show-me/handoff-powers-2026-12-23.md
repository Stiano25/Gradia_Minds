# Handoff: finish "Show me" with the powers lessons (23 Dec 2026)

## Goal
Every served question in every Grade 7 to 9 maths lesson has the approved "Show me" breakdown.
Stiano asked: "I would like all the other lessons to have that."

## Where it stands
- Branch `feat/show-me-all-lessons`, last code commit 1097b784 (pushed, not merged into the review branch, no PR). It contains the review branch as of this commit.
- 74 of 82 lessons built: FRAC 15, RATIO 13, INT 8, DEC 13, WHL 16, POW 9. Build: written equals served, 0 check failures. Checker tests 76/76.
- Left: the other 8 POW lessons (the ones without a file in `frontend/public/player-data/breakdowns/`).
- Not on Stiano's localhost. No real phone test.

## Read first
- `handover/show-me/breakdown-format.md` (data format and the rules the checker enforces), `breakdown-player.md`, `changes-2026-12-23.md`, `content-errors.md`
- `backend/question-generation/breakdowns/`: one recipe per lesson; shared `lib.js`, `settle.js`, `pow-lib.js`, `pow-root.js`. Closest models for powers: the 9 POW recipes.
- `handover/player-test/understand-first-storyboard.md` (how powers are taught)
- Approved look: `/mnt/project-files/handover/show-me/renders-breakdown-v1/`. Current sheets: `renders-frac|ratio|int|dec|whl|pow|chart/`, `screen-counts.md`.

## Shared rules (from the coordinator's reviews; keep them)
- No card shows what its own question asks. Teach before asking.
- The ending answers what was asked; the learner still types the stored answer. No answer twice on one step.
- A note explains the step it sits under. Feedback on a wrong option is about that option. The slip note shows once, only on a screen it fits.
- Each result is found once; the fuller version only for the step that slipped. A method is asked once per question.
- Step numbers only when every learner passes through all steps in order; otherwise names only, keeping "the step that slipped".
- The same sum not three times on a card. No identical consecutive lines. No filler sums such as "1 = 10 × 0.1".
- Nothing referred to that the learner has not seen. (b)/(c) order: story, earlier part and its answer, question.
- Instruction words ("Hence", "Calculate", "Cancel first") are not "what the question asks". Specific tap lines ("Tap the number that waits.", not "Tap the start.").
- Plain English ("More", "both" only for two), real minus sign, use the lesson's own words. Keep highlighted nouns ("120 bananas and 180 oranges").
- Length guide: RATIO-8.05 is typical 10, longest 12. Longer only when the question really has more steps.
- Never loosen a check. A new fact kind needs its own corrupted copy that fails. No question ids or answers changed by a recipe.

## Place-value chart
Approved by the coordinator. In DEC-7.01, R.01, 8.04, 8.05 and WHL-7.01 to 7.03. Point stays put; DEC-R.01 says "Each digit moves 3 places left." and then "So the point ends up 3 places further right."; the asked place is written across once answered. Not needed for powers.

## Coordinator's review points so far
All applied. Waiting for the coordinator's check: the latest DEC/chart sheets, the 16 WHL sheets, the 9 POW sheets.
Way of working: build a family, look at every sheet yourself, send the coordinator the sheets before anything reaches Stiano.

## Known and left
- FRAC, INT, RATIO and POW still tap bare command words (Work out, Find, Simplify, Share) as "what the question asks for".
- WHL-7.03 "more than", "groups" and "above" parts still recompute part (a), and the "more than" short form says "Start:" with the original number.
- WHL-7.16 ribbon short form is cut ("16 m ribbon and a 24 m.").
- WHL-7.14/7.15 titles still say GCD and LCM.
- Round done writes "the 2304 m question" for an m² area and shows "1 1/4" unstacked (player code).
- Backend `npm test` has 15 failures that are the same without this work.
- Content still logged, not changed: 8.03 and others in `content-errors.md`.

## Powers: what to watch
- 9 POW lessons are built and rendered in `renders-pow/`; they were built before the latest shared rules, rebuilt since with 0 failures, but their sheets were not re-rendered or reviewed.
- Drawings that would help (not built, need a render agreed first): a square grid for area and side, a block cube (9.01, 9.02), a right-triangle sketch (8.02 ladder and diagonal).
- Render scripts: `/mnt/project-files/handover/show-me/scripts/` (`real-whl.js`, `plan.mjs`, `run.sh`; adapt their paths) and `sh.js` beside them. The player now asks for a unit and labelled answer boxes, and powers need superscripts typed, so the script must handle those. Dev server: `npx vite --port 5199` in `frontend/`.
