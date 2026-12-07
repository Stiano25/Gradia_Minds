# Task 9: Admin "Lesson generator" for Grades 7 to 9 (overview and shared rules)

This is the overview. The work is split in five prompts, pasted ONE AT A TIME, in order: `09a`, `09b`, `09c`, `09d`, `09e`. Each part says what it needs from the one before. Do not start a part until the earlier one is done and reported. Every part starts by reading THIS file and `handover/admin-lesson-generator-plan.md`.

You are working in the EduVibe Ke repo, open locally. Do not pull from GitHub.

## What we are building
An admin page "Lesson generator" (menu: Content). An admin picks grade, family and node, presses Generate, and the system drafts a full Grade 7 to 9 player lesson for that node: lesson text, understand-first screens, step boxes, mistake map and a pool of 13 questions. The draft is checked by code, previewed in our real player, then approved, and later made live in a separate step. Drafts live in a database table. Full plan: `handover/admin-lesson-generator-plan.md` (read all of it).

## Decisions already made by Stiano (do not re-ask, do not change)
1. Drafts are stored in a database table `lesson_drafts`. Write the SQL as a migration file. **Never run it**, never connect to a database, never write SQL into a database client.
2. Going live is a separate step after approval ("make live"). Approving does not show anything to children.
3. Menu item "Lesson generator" under Content. "Step content" and "Engine" are hidden from the menu for now (flag, not delete; their pages and routes stay).
4. The nodes to generate are the ones with no playable lesson yet. The 6 gold nodes (WHL-7.15, FRAC-7.02, DEC-7.03, INT-9.02, POW-9.04, RATIO-8.05) are locked: never regenerate or overwrite them.
5. Everything else follows `handover/decision-g9-11-node-generation.md`: understand-first teaching, separate AI calls for explanation and questions, answers computed by code, a second AI re-solves independently, distractors from the mistake map, I do / You do check (typed) / We do / rounds, pool of 13 (4 easy, 5 standard, 4 exam), contexts mixed (Kenya-ambitious, world, future), real prices only from a checked fact table or marked "Imagine".

## Read first (every part)
- `handover/decision-g9-11-node-generation.md` (all of it)
- `handover/player-test/understand-first-storyboard.md`
- `backend/concept-brain/gold-lessons/README.md`, `UNDERSTAND-FIRST-SCREENS.md`, and the gold lesson of the family you work on
- `backend/concept-brain/lessons/FORMAT.md`
- `backend/question-generation/README.md`
- Convention examples: `backend/admin/services/stepContentService.js` (store object, lazy Supabase import, errors with codes), `backend/database/migration_step_content.sql`, `backend/providers/contentProvider.js` (`generateContent`, `runWithGenerationUsage`).

## Do not read or follow (retired)
`docs/ui-developer-brief-vibe-lessons.md`, `decisions/DECISIONS.md`, the 10-question activity design, `handover/bkt-learning-path-design.md`, `handover/decisions-while-away.md`, anything about Vibe, Kai or Remy mascots.

## Branch (first part only; later parts continue on it)
1. `git switch fix/old-player-off-g7-9`
2. `git switch -c feat/admin-lesson-generator`
If either fails, stop and tell me. In parts 09b to 09e: `git switch feat/admin-lesson-generator` and confirm `git log -1` shows the previous part's commit.
Never `git add -A` or `git add .` (untracked folders and a login file in `handover/` must not be committed). Add files by name. Do not push. No SQL runs. Commit messages say specifically what changed; never use the word "claude" in branch names, commit messages or PR text and add no co-author or session trailers.

## Rules that apply to every part
- Frank is the backend developer; his git author name is `Nzemia`. Check any file before editing: `git log --format='%an' -- <file> | sort | uniq -c`.
  - A file with ONLY Claude / Stiano25 / Stiano commits: yours to edit.
  - A file with ANY Nzemia commit (including mixed): **do not edit it.** Put the change into a patch file in `handover/` (a `git diff`-style hunk, tested with `git apply --check` against the real file, adds lines only, changes no existing line unless the part says so). Do not apply it. Stiano will OK it.
  - Known mixed files for this feature: `frontend/src/config/adminNav.ts`, `frontend/src/App.tsx`, `frontend/src/lib/api.ts`, `backend/admin/routes/index.js`, `backend/learner/routes/index.js`, `backend/middleware/auth.js`, `backend/config/supabase.js`. Brand-new files are always yours.
- Never touch: auth, payments, database migrations that already exist, deployment config, parent-child links, existing data. No new environment variable is read at startup without a safe default.
- AI output is data. It is never evaluated, never passed to `eval`, `Function`, `vm` or written as a file that gets executed. Node ids from a request are checked against `concept-brain/nodes.json` before use.
- Every number comes from `config` (one file per area), not from magic values in logic. Pure logic in its own file, database access behind a store object with a lazy import, so `node --test` runs with no database and no network. Use fake stores and a fake AI provider in tests. Tests must never call a real AI.
- Teaching style (all generated content): understand first, never cram. Assume the learner has never seen the concept. One idea per screen, Next to move on, a quick check that must be answered before Next, a clear instruction line on every task screen, show when the rule does NOT apply, a spot-the-mistake check, and calculate last. Child wording short, plain, nothing assumed.
- Design: Stiano's choices win. Do not remove an approved element (Caveat handwritten notes, arrows) from the player.
- Keep your replies and tool output short. Do not paste whole files into your report.
- At the end of each part: run `npm test` in `backend` (and `npm run build` in `frontend` if frontend files changed), report the result honestly, commit by name, do not push.

## Report back (every part, short)
Branch and last commit, files added and changed, test results (counts), anything you could not do and why, and exactly what is waiting on Stiano's OK.
