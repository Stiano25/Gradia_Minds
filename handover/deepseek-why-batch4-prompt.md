# Task: why-lines batch 4 (WHL-7.01, WHL-7.02, WHL-7.03, WHL-7.04, WHL-7.06, WHL-7.07, WHL-7.08, WHL-7.09, WHL-7.10, WHL-7.11, WHL-7.12, WHL-7.13, WHL-7.14)

You are working in `E:\EduVibe Ke`. Branch: `feat/feedback-data-gaps`. Stiano checks each batch.

## What this is
When a learner types a right answer, the app shows one short "why" line. There are two kinds, and the player already supports both:
1. **A plain line per step.** This is the 4th column, "Why line", in the lesson's Step boxes table. See `backend/concept-brain/lessons/FORMAT.md`.
2. **A number-filled line per question.** Write it in the template, using the same parameters. See the bottom of `backend/question-generation/templates/POW-9.04.js` and the instructions in `handover/deepseek-why-numbers-prompt.md`. Follow that file's hard rules, including its rules on arithmetic by code, validation, and skipping any line that is not provably true.

Use the finished nodes as your patterns:
- Gold lessons: `backend/concept-brain/gold-lessons/INT-9.02.md` and `POW-9.04.md`.
- Batch 2 and 3 nodes (INT-9.01, INT-9.03, INT-9.04, POW-9.01 to POW-9.10, INT-8.01 to INT-8.04). Match their tone and length.

## Scope (touch ONLY these)
For each of the thirteen nodes:
- **Lesson source** `backend/concept-brain/lessons/<NODE>.md`:
  - Add the Why line column to the Step boxes table, with one plain line per step.
  - Each line is 14 words or fewer, in the past tense, written for a teen reader, with no placeholders.
- **Template** `backend/question-generation/templates/<NODE>.js`:
  - Add a number-filled `why` on parts.
  - Do not change prompts, answers, distractors, ids or sampled parameters.

The regenerated outputs may change. These are `pools/<NODE>.json`, `frontend/public/player-data/<NODE>.json`, and the generated module files.

If a lesson's `.md` is the source of a generated template (the header says "generated from ... by build-modules.js"), edit the `.md` and rebuild. Do not edit the template by hand, and say so in the report.

If a node has no lesson `.md` or no template, skip it and say so.

## Teaching style for the lines
- Explain the idea behind the step, not only the arithmetic. Example: "Same base, so we added the indices." Not: "5 + 3 = 8."
- Assume the reader has just learned this. Use plain words and no jargon beyond the lesson's own terms.

## Hard rules
- **Git:** do not run `git checkout`, `switch`, `reset`, `clean`, `stash` or `pull`. The one exception is `git checkout -- <file>`, to restore files the export rewrote that are not these ten nodes.
- **No commit or push.** Never write the word "claude".
- **Do not change** `lib/engine.js`, `export-player.js`, the frontend, or any other node.
- **Every line must be true** for its step or question. Do not invent maths. Skip rather than guess.

## Done looks like
1. From `backend/`, run these and make sure they all pass:
   - build the lesson modules
   - `npm run questions:build`
   - `npm run questions:validate` (0 errors)
   - `npm run player:export`
   - `npm test -- --test-concurrency=4`
2. Restore the unrelated player-data files that the export rewrites.
3. Run a throwaway checker that prints 6 random questions per node with their `whys`. Read them, and fix any that are not true.

## Report (short)
- Files changed.
- Per node: how many steps got a plain line, how many template parts got a number-filled line, and any skips with the reason.
- 3 sample lines per node, each with its prompt.
- Anything you are unsure about.

## Later batches (for Stiano's queue, same prompt with the node list swapped)
- **Batch 5:** FRAC-7.01, FRAC-7.03..7.12, FRAC-8.01..8.03
- **Batch 6:** DEC-7.01, 7.02, 7.04, 7.05, DEC-8.01..8.07, DEC-R.01
- **Batch 7:** RATIO-8.01..8.04, 8.06..8.09, RATIO-9.01..9.03, RATIO-R.01
- **Batch 8:** POW-7.01..7.05, POW-8.01, POW-8.02
