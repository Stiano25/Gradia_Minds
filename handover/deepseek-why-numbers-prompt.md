# Task: number-filled "why" lines for the other five pilot lessons

You are working in the EduVibe Ke repo, open locally in `E:\EduVibe Ke`. Branch: `feat/feedback-data-gaps`. Stiano reviews everything first.

## What this is for
When a learner types a right answer, the app shows one short line saying what they did right. Each step already has a plain line (the "Why line" column in the lesson's Step boxes table). This task adds a second, better line for individual questions, with that question's own numbers: "You added the indices: 2 + 5 = 7." The player uses the question's own line when it has one for the step, else the plain line. It is already built and working for POW-9.04. You copy that for five more nodes.

## Study the finished example first
Open `backend/question-generation/templates/POW-9.04.js` and read the block at the bottom (from `const SUM_OF` to the end). Each template whose numbers allow it gets `out.parts[0].why = { '<NODE>/s2': '<filled line>' }`, written from the SAME parameters the question was built from (so it is true by construction). `lib/engine.js` and `export-player.js` already pass `why` through to the player-data field `whys`, and the exporter already validates it (known step id, plain text 3 to 120 characters, no `{` or `}`). Do not change those two files.

## Hard rules
- Do NOT run `git checkout`, `git switch`, `git reset`, `git clean`, `git stash` or `git pull` (one exception below). Do NOT commit or push. Stay on `feat/feedback-data-gaps`.
- Touch ONLY these five files: `backend/question-generation/templates/{WHL-7.15,FRAC-7.02,DEC-7.03,INT-9.02,RATIO-8.05}.js`. Nothing else. Never edit `pools/*.json` or `frontend/public/player-data/*` by hand; `npm run questions:build` and `npm run player:export` regenerate them.
- Never write the word "claude". Teen reader, plain short English, past tense ("You added...", "You divided..."), 14 words or fewer is the target (the hard limit is 120 characters).
- Never change a question's prompt, answer, check, distractors, ids or the parameters sampled, so the questions stay the same. Only add the `why` to parts.
- Do not invent maths. A line must be true for the exact numbers of that question. If a template's numbers do not allow a true line (for example the step is not used by that question, or you cannot reproduce the quantity cleanly from the parameters), skip that template: it keeps the plain line. Skipping is fine; a wrong line is not.

## What to write, per node (one line per template where it is true; pick the step the line is about)
Use the step ids from the lesson's Step boxes table (`backend/concept-brain/gold-lessons/<NODE>.md`). The `why` object may name any step, and may name more than one, but each line must be true for that question.
- RATIO-8.05: s1 "You added the ratio numbers: 2 + 3 = 5 parts." s2 "You divided 40 by 5: one part is 8." s3 "You multiplied one part by each number: 2 x 8 = 16 and 3 x 8 = 24." Use the quantity and the ratio of the question (parameters like `rs`, `T`). Name the unit only if the template does.
- INT-9.02: s1 "You multiplied the sizes: 3 x 4 = 12." s2 "The signs were different, so the answer is negative." (or "same signs, so positive"). Only for templates where the numbers are signed integers you can read from the parameters.
- DEC-7.03: s2 "You counted the decimal places: 1 + 2 = 3." Count the places in the question's two numbers exactly (a number like 4.50 has 2 places as written; use the same text the prompt shows). s1 "You multiplied 45 x 3 as whole numbers." only when that is exactly the whole-number product of the written digits.
- FRAC-7.02: s1 "The common denominator of 3 and 4 is 12." only when the denominators are available from the parameters and the common denominator is the LCM.
- WHL-7.15: s3 or s4 "The LCM of 12 and 18 is 36." only when the templates ask for an LCM of the parameters' numbers; compute it in code (LCM function), do not hand-write.
- Compute every number in the line with code from the parameters (sums, products, quotients, LCM, decimal-place counts). Do NOT hard-code arithmetic text. Add small helper functions at the top of each file if needed.
- Wrap the exported node the way POW-9.04 does (const node = {...}; loop over templates wrapping `build`; `export default node;`), or add the `why` inside each template's `build`, whichever is cleaner for that file. Keep the file's existing behaviour for everything else.

## Done looks like
1. From `backend/`: `npm run questions:build`, `npm run questions:validate` (0 errors), `npm run player:export`, `npm test` (all pass).
2. `git status`: only the five template files, their five `pools/*.json`, and their five `frontend/public/player-data/<NODE>.json` files may have changed. The export also adds `"why": null` to steps in many OTHER player-data files and may regenerate extra questions in `FRAC-8.02.json`; restore every other file with `git checkout -- <file>` (that one command is allowed) and mention it in your report.
3. Write a small checker (a throwaway command, not committed) that loads each of the five `frontend/public/player-data/<NODE>.json` files and, for 6 random questions per node that have `whys`, prints the question prompt, its answer, and each why line, one per line. Read them yourself. Every sentence must be true for its question; fix the template or remove the line if not.

## Report format (short)
- Files changed.
- Per node: how many of its 13 templates now have a number-filled line, which steps they cover, and why you skipped the others.
- 3 sample lines per node, with their question prompts.
- Anything you were unsure about or that failed.
