# Handoff: Show me breakdowns for the other 79 lessons (22 Dec 2026)

## Do not start until both are true
1. Stiano has seen the first three lessons and said yes.
2. The question fixes are merged into the branch you build on: `fix/lesson-mistakes` and `fix/deeper-lesson-check`.
   Breakdowns are built from the question data, so anything built earlier goes stale. The player then hides the button for a question whose answer changed.

## Goal
Every served question in the other 79 lessons gets the approved rich breakdown, like RATIO-8.05, FRAC-8.03 and INT-8.03.
Approved pictures: `/mnt/project-files/app-concepts/finishing-moments/round3/`. Our renders: `/mnt/project-files/handover/show-me/renders-breakdown-v1/`.

## Where things are
Branch `feat/show-me-breakdown` (contains `fix/lesson-mistakes` up to b09066a and `fix/deeper-lesson-check` up to 3fd2589; not merged anywhere). Last commit: see `git log`.
| What | Where |
|---|---|
| Data format | `handover/show-me/breakdown-format.md` |
| Player side, button rules, shared files changed | `handover/show-me/breakdown-player.md` |
| Recipes, one per lesson, and shared helpers | `backend/question-generation/breakdowns/<NODE>.js`, `lib.js` |
| Build and independent checker | `backend/question-generation/breakdowns-build.js`, `breakdowns-check.js` |
| Output | `frontend/public/player-data/breakdowns/<NODE>.json` |
| Checker tests (corrupted copies must fail) | `backend/test/breakdowns-check.test.js` |
| Question mistakes found | `handover/show-me/content-errors.md` |
| Render scripts | `/mnt/project-files/handover/show-me/real.js`, `sh.js` |

## Decisions that stand
- The rich version, not the replay. One idea per screen; understand first, then calculate.
- No checked breakdown means no button. Nothing inside a breakdown is saved or changes progress.
- The learner's miss is yellow, never red. No tick in the right-answer button. "Try again" after a miss.
- Questions over 110 characters also get a `short` form (90 characters at most) for the working screens.
- "How many full ..." questions end on a screen that counts only the full ones (see the format doc).
- Never change question or lesson content here. Log it in content-errors.md.
- No database, login or payment changes. Don't merge.

## Size of the job
About 303 question templates by lesson code: DEC 30, FRAC 31, INT 15, POW 124, RATIO 35, WHL 68. The count came from the templates and was only spot-checked; recount after the merges.
Suggested batches, reusing the most first: FRAC, RATIO, INT, DEC, WHL, then POW in two or three parts. One batch per thread or two at most.
POW, WHL and DEC may need drawings that don't exist (we have bars, worked lines and a number line). Agree any new drawing with the coordinator from a render before using it widely.

## How to build a batch
1. Read the lesson's template file and its step boxes, then the closest finished recipe.
2. Write the recipe. It computes numbers from the question's own parameters; never type them in.
3. In `backend/`: `npm run breakdowns:build`, then `npm run breakdowns:check`. Every served question must be written with 0 failures. Fix the recipe, never loosen the checker. A new drawing or rule gets its own check and a corrupted-copy test.
4. Render the longest question of each wording at 360 and 768, and one full flow per lesson type at 360, 390, 768 and 1280. Look at each. The script prints overflow, scrolling and text under 14px.
5. Send the coordinator the renders and the table before Stiano sees anything.

Rendering: `cd frontend; npx vite --port 5199`, then
`KEY="<band>|<question id>" SAME=1 WROTE="<a wrong answer>" TAG=G- node real.js <NODE> question|step|again <W> <H>`
and `node sh.js <PREFIX> <OUT.png> 290` (440 for 1280 wide). API calls are mocked. Stop Vite after.

## Learned the hard way
- Question ids repeat across bands, so breakdowns are keyed `<band>|<id>`.
- `ans` must be the stored answer string exactly, or the button disappears.
- Vary where the right option sits. Avoid filler lines such as "That is what you must find".
- Drawings must be true to size: a left-over 1/5 is a block one fifth filled, not another whole block.
- 11 backend test files need Supabase settings and fail without them here; they are not about this work.

## Open
- Not tested on a real phone.
- If either question-fix branch gets more commits, merge them and rebuild before building more. Merging them clashes with the step labels in `*.screens.json`: keep our `steps` / `stepsInExample` line and take their text, then run `npm run player:export`.
