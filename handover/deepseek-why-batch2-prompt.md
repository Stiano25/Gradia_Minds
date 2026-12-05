# Task: why-lines for the next lesson batch (INT-9.01, INT-9.03, INT-9.04, POW-9.01, POW-9.02, POW-9.03)

You are working in `E:\EduVibe Ke`. Branch: `feat/feedback-data-gaps`. Stiano checks each batch.

## What this is
When a learner types a right answer the app shows one short "why" line. Two kinds, both already built into the player:
1. A plain line per step (the 4th column "Why line" in the lesson's Step boxes table, see `backend/concept-brain/lessons/FORMAT.md` and the finished gold lessons `backend/concept-brain/gold-lessons/INT-9.02.md`, `POW-9.04.md`).
2. A number-filled line per question, written in the template from the same parameters (see the bottom of `backend/question-generation/templates/POW-9.04.js`, and the instructions in `handover/deepseek-why-numbers-prompt.md`; follow that file's hard rules, rules on arithmetic-by-code, validation and the "skip if not provably true" rule).

## Scope (touch ONLY these)
For each of the six nodes: its lesson source `backend/concept-brain/lessons/<NODE>.md` (add the Why line column to the Step boxes table, one plain line per step, 14 words or fewer, past tense, teen reader, no placeholders), and its template `backend/question-generation/templates/<NODE>.js` (number-filled `why` on parts, no change to prompts, answers, distractors, ids or sampled parameters). Regenerated outputs (`pools/<NODE>.json`, `frontend/public/player-data/<NODE>.json`, and generated module files) may change. If a lesson's `.md` is the source of a generated template (header says "generated from ... by build-modules.js"), edit the `.md` and rebuild instead of editing the template by hand, and say so in the report.

## Hard rules
- No `git checkout/switch/reset/clean/stash/pull` (single exception: `git checkout -- <file>` to restore files the export rewrote that are not these six nodes). No commit or push. Never write the word "claude".
- Do not change `lib/engine.js`, `export-player.js`, the frontend, or other nodes.
- Every line must be true for its step or question. Do not invent maths. Skip rather than guess.

## Done looks like
From `backend/`: build the lesson modules, `npm run questions:build`, `npm run questions:validate` (0 errors), `npm run player:export`, `npm test` all pass. Then restore the unrelated player-data files the export rewrites. Run a throwaway checker printing 6 random questions per node with their `whys`, read them, and fix any that are not true.

## Report (short)
Files changed; per node: steps with a plain line, templates with number-filled lines (count), skips and why; 3 sample lines per node with prompts; anything unsure.
