# Task: missing per-step worked lines for "Show me question" (DeepSeek)

You are working in the Gradia Minds repo (`E:\EduVibe Ke`). Stiano reviews each batch. Do NOT commit or push. Do NOT run `git checkout`, `switch`, `reset`, `clean`, `stash` or `pull` (one exception: `git checkout -- <file>` to restore player-data files the export rewrote that are outside your batch). Never write the word "claude".

## What this is for
After a miss, "Show me question" walks the child through the question's own numbers one step at a time. Each question part in a pool has a `why` object keyed by step id (for example `RATIO-8.01/s2`), one short worked line per step with that question's real numbers. Many parts have only some steps, and some have none:
- About 526 parts have some steps but not all, and about 84 have none. Together that is about 610 of 1,484 parts (82 pools).
The pool files are generated; the `why` lines are written in the node's template, so you add the missing lines there.

## Count what is missing (read-only)
From `backend/`:

    node scripts/count-missing-why.js --all-steps            # totals and per node
    node scripts/count-missing-why.js --all-steps --list     # every part: question id, part, missing steps
    node scripts/count-missing-why.js --all-steps --node=RATIO-8.01

Reads `backend/question-generation/pools/*.json` only. Run it before you start, and again at the end: the counts must go down, never up.

## Files you may touch
For each node in your batch (Stiano gives you the node list; default 8 nodes per run, starting with the nodes that have the most missing parts):
- `backend/question-generation/templates/<NODE>.js`: add or fill the `why` on the parts. Do not change prompts, answers, distractors, ids, wording, bands or sampled parameters.
- If the lesson `.md` header says it is "generated from ... by build-modules.js", edit the `.md` source and rebuild instead (see `backend/concept-brain/lessons/FORMAT.md`), and say so in your report.
- Regenerated outputs may change: `backend/question-generation/pools/<NODE>.json` and `frontend/public/player-data/<NODE>.json`. Never edit those by hand.
- Do not touch `lib/engine.js`, `export-player.js`, `frontend/src/`, `backend/learner/`, `backend/admin/`, `backend/database/`, or any node outside your batch.

Read for context: `backend/concept-brain/lessons/<NODE>.md` (Step boxes table: the steps and their plain "Why line"), the template, and the finished patterns in `handover/deepseek-why-batch8-prompt.md` and `handover/deepseek-why-numbers-prompt.md` (their hard rules about arithmetic by code and skipping unprovable lines apply here too).

## What to write
For every part that is missing a step the node defines, add a `why` entry for that step:
- One line per step, filled with THIS question's numbers (from the template's params), saying what was done at that step and what it gave. Example: `You divided both numbers by 14: 154 ÷ 14 = 11 and 98 ÷ 14 = 7.`
- 4 to 22 words, plain English, past tense for what the child's working should show ("You wrote 2 kg as 2000 g"), no blame, no chore words ("just", "simply", "easy", "remember", "you must").
- Explain the idea behind the step, not only the arithmetic ("Same unit first, so 600 : 2000", not only "2 kg = 2000 g").
- Compute every number in the template with code from the params, never by writing digits yourself.
- If a step does not apply to a part (for example the unit step when both amounts already share a unit, or a step the part never reaches), leave it out and list it under "skipped" with the reason. Do not invent a line to fill a gap.
- Rounded decimals keep their zeros (12.70 not 12.7): set `dp` as the existing templates do.
- Keep the existing lines exactly as they are.

## Validation (check against the stored answers)
1. From `backend/`: `npm run questions:build`, `npm run questions:validate` (0 errors), `npm run player:export`, `npm test -- --test-concurrency=4`. All must pass.
2. Write a throwaway checker OUTSIDE `backend/` and `frontend/` (for example `handover/worked-steps-check.mjs`) that, for every part in your batch, reads the pool and:
   - confirms every step of the node is now in `why`, or is listed in your skipped list with a reason;
   - confirms the number the last step's line shows equals the stored `answer.display` (for list answers, every item appears in order);
   - confirms every number in each line either appears in the part's `prompt`, or is the result of an operation on numbers in the prompt (recompute with code from `params`); flag any other number;
   - confirms the word count and that no banned word appears.
3. Restore unrelated player-data files the export rewrote: `git status`, then `git checkout -- <file>` for any file outside your batch, and say why they changed.
4. Print 6 random parts per node with prompt, stored answer and all their `why` lines. Read them. Fix any that is false, odd or blaming.
5. Run `node scripts/count-missing-why.js --all-steps --node=<NODE>` for each node: partial and empty should be 0 except for the steps you reported as skipped.

## Report format (short)
- Files changed.
- Per node: parts fixed, lines added, steps skipped with the reason, before and after counts from the counting script.
- 3 sample lines per node with their prompt and stored answer.
- Test, validate and checker results (pass or fail, with counts).
- Anything you were unsure about.
