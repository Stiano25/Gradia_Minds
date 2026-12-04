# Plan: admin Lesson Generator for Grades 7-9 player lessons (2 Dec 2026)

Status: plan updated 2 Dec 2026 with Stiano's choices. No code changed. DeepSeek prompts written: `handover/vscode-prompts/09-admin-lesson-generator.md` (overview) and parts 09a to 09e. Branch at time of writing: fix/old-player-off-g7-9.
Read first: handover/decision-g9-11-node-generation.md, handover/player-test/understand-first-storyboard.md, backend/concept-brain/gold-lessons/README.md and UNDERSTAND-FIRST-SCREENS.md, backend/concept-brain/lessons/FORMAT.md, backend/question-generation/README.md.

## Stiano's choices (2 Dec 2026, his own words in the thread)
- Scope: the nodes that do NOT have a playable lesson yet ("I want those that we did not"), Grades 7-9.
- Drafts live in a DATABASE table ("yes we need the database"). The SQL is written as a migration file and NOT run until Stiano says OK.
- Going live is a SEPARATE step after approval ("make live"). Approve does not show a lesson to children.
- Menu item: "Lesson generator" under Content. Hide "Step content" and "Engine" from the menu for now (hide only, nothing deleted; their pages and URLs stay).
- Everything else follows the 26 Nov decisions in decision-g9-11-node-generation.md (separate AI calls, code-checked answers, a second AI re-solves, mistake-map distractors, Stiano samples each batch). Not re-asked.
- Defaults I took where he did not say (change on request): questions via a JSON template spec run by our code (section 2); one node at a time first, batch later; an AI teaching reviewer call is included.

## 1. What exists today (checked in the repo)
- Concept brain: 391 nodes in backend/concept-brain/nodes.json, families.json, edges.json (`hard` = prerequisite), accessors in index.js.
- A playable lesson needs FOUR parts, and today only 6 nodes have all four (WHL-7.15, FRAC-7.02, DEC-7.03, INT-9.02, POW-9.04, RATIO-8.05):
  1. Lesson text: `concept-brain/gold-lessons/<NODE>.md` (gold) or `concept-brain/lessons/<NODE>.md` (generated, 82 exist). Format is fixed in lessons/FORMAT.md.
  2. Understand-first screens: `gold-lessons/<NODE>.screens.json` (format and rules in UNDERSTAND-FIRST-SCREENS.md; the export fails if rules are broken).
  3. Question template module: `question-generation/templates/<NODE>.js`. For the 6 gold nodes these are hand-written JS (up to 340 lines: answer code, an independent check formula, distractors tied to the mistake map). For the other 76 nodes `build-modules.js` only writes a "pending" module with step boxes and mistakes and `templates: []`, so there are no questions.
  4. Export: `npm run questions:build`, `questions:validate`, `player:export` write `pools/<NODE>.json` and `frontend/public/player-data/<NODE>.json` plus `index.json`.
- None of this calls an AI. The gold lessons were drafted by AI in chat sessions and fixed by Stiano. There is no prompt file and no generator script for lesson text or screens.
- AI plumbing that already exists: `backend/providers/contentProvider.js` (`generateContent`, `GENERATION_PROVIDER`, default deepseek, key `DEEPSEEK_API_KEY`, model `DEEPSEEK_MODEL`; token usage tally via `runWithGenerationUsage`), plus Claude and Gemini providers. The Grade 1-3 Step content page (`admin/services/stepContentService.js`, table `step_content`) is the closest model to copy: AI writes the words, code owns the numbers, admin approves; lazy Supabase import and a store object that tests replace with a fake.
- Player: static route `/learner/player/:nodeId` loads `/player-data/<NODE>.json` (`LessonPlayerPage.tsx`, and `useLessonPlayer.ts` prefetches extra nodes the same way). No draft or status check. `nodeRecommenderService.js` imports `player-data/index.json` statically (so it works where only backend/** is bundled, Vercel), so a node in the index becomes a real recommendation for children.
- Admin: menu in `frontend/src/config/adminNav.ts`, routes in `App.tsx` wrapped in `ProtectedRoute requiredRole="admin"`; backend routes sit behind `authenticate, requireRole('admin')` in `backend/admin/routes/index.js`.

## 2. The hard part (be honest about it)
Questions are the risk. Gold templates are hand-written code. We cannot let an AI write JavaScript that the server runs, and a lesson with a wrong answer key hurts a child. So the generator splits the job:
- AI writes words and structure: lesson text, screens, step boxes, mistake map, question wording.
- Code owns every number: answers are computed and re-computed by code, distractors come from the mistake map (existing rule in the decision file).

Question approach (default, "spec, not code"): the AI returns a small JSON template spec (parameter ranges + an answer expression in a safe maths-expression format + which mistake gives which wrong value). A fixed interpreter in `question-generation/lib/` builds the pool and runs the existing validator rules. No AI-written code is ever executed. A second AI call from a different provider solves each question independently; disagreements are rejected or flagged (already an agreed rule). Limit: a mistake that cannot be written as a value formula gets no question distractor (same as FRAC-7.02/m4 today). The interpreter is new code and must pass the same checks as the gold templates; step 09b proves it by rebuilding a gold node's pool.

## 3. Where it sits in the admin menu
Content group, new item "Lesson generator" (`/admin/lesson-generator`). "Step content" and "Engine" are hidden from the menu for now: a `hidden: true` flag on those two items in `adminNav.ts`, filtered out of what the menu shows. Nothing is deleted; `/admin/step-content` and `/admin/engine` still open if typed. The overview page's "Approve step content" workflow step is swapped for "Generate lessons". `adminNav.ts` has commits from Nzemia (Frank), so this is delivered as a tested patch file for Stiano's OK, not applied.

## 4. Flow (one page, four steps)
1. Pick: Grade (7, 8, 9), then Family (29), then Node. The node list shows a status per node: No lesson / Draft / Needs review / Approved / Live, and marks the 6 gold nodes as "gold, locked". Default filter: nodes with no playable lesson.
2. Generate (per node, button): runs the pipeline in section 5. Shows progress and the cost of the run. Re-generate keeps the old draft as a version.
3. Review and preview in OUR player: opens the draft in the real player, with a side panel showing lesson text, the mistake map, each question with its answer and the second AI's answer, and the automatic check results (green/red list). Reviewer can send it back with a note ("regenerate with this note") or reject it.
4. Approve, then Make live (a separate click). Reject keeps the draft with the reason.
Batch mode later: "Generate all nodes in this family", with Stiano sampling a few per batch (decision file).

## 5. Pipeline per node (reuses what exists)
Inputs (from the decision file): node record, KICD outcome text, matching knowledge-bank chunks, the family's gold lesson as the example, the prerequisite nodes' titles, context library (Kenya-ambitious, world, future; real prices only from the fact table or "Imagine").
Separate AI calls (decision: explanation and questions are separate calls):
- Call A: lesson text per FORMAT.md (step boxes, I do with crossed-out mistake, You do check, We do, mistake map).
- Call B: understand-first screens per UNDERSTAND-FIRST-SCREENS.md and the storyboard.
- Call C: question template spec (section 2), 13 per node (4 easy / 5 standard / 4 exam, targets from nodes.json), 30-40% exam style, plain vs word tagged.
- Call D (different provider): independent solve of every question and every worked example.
- Call E (different provider from A to C): teaching reviewer, using the understand-first storyboard as the rubric.
Code checks (all existing unless marked NEW):
- `validate.js` rules: rebuild-and-compare, answer vs independent check, distractor round trip, no repeats, 3+ wordings, marks add up.
- `export-player.js validateBundle`, including the screens rules (6+ screens, a check, an instruction on every task screen, recap last, one `ok` per check, every choice has a `why`).
- Lesson format check against FORMAT.md section order and IDs (NEW; extend `concept-brain/validate.js`).
- Mistake map points to real nodes and real step IDs; step-down targets are real nodes (existing rules).
- Teaching-style checks (NEW, code where possible): one idea per screen, a check before any rule is stated, a "does NOT apply" screen and a spot-the-mistake check present, no screen with two instructions. What code cannot judge (is it understandable from zero?) goes to call E, then Stiano's sample review.
A draft that fails a hard check is saved as `failed_checks` with the failures listed, and cannot be approved.

## 6. Where drafts are stored (decided: database)
New table `lesson_drafts`, written as a migration file `backend/database/migration_lesson_drafts.sql` (same style as `migration_step_content.sql`: server uses the service-role key, RLS on, no public policies). NOT run until Stiano says OK; the code is written so tests use a fake store and need no database.
One row per node per version: node id, version, status (`draft`, `failed_checks`, `needs_review`, `approved`, `rejected`, `live`, `retired`), lesson text, screens, question spec, built question pool, mistake map, check results, AI teaching review, token and cost usage, provider names, reviewer note, who created / approved / made live and when, and `player_json` (the finished player lesson, built when the draft passes checks). At most one `live` row per node (partial unique index). Old versions are never overwritten.
Why a database and not files: the hosted app runs on Vercel (the recommender imports its data statically "where only backend/** is bundled"), so a hosted server cannot write lesson files. This also lets the hosted admin generate, preview and make live without a code deploy.

## 7. Preview, approve, make live
- Preview: an admin-only API returns the draft's `player_json`; an admin page renders the SAME player component fed with that data instead of fetching `/player-data/`. Player files (`LessonPlayerPage.tsx`, `useLessonPlayer.ts`) are Claude and Stiano25 only, so the change (an optional data source) is allowed; learner behaviour stays identical.
- Approve: reviewer clicks Approve (only when all hard checks pass). Status `approved`, reviewer and time stored. Children still do not see it.
- Make live (separate click, with a "this goes to children" confirm): status `live`, previous live version becomes `retired`. Children reach it through two new learner API reads: the live lesson by node id and the list of live nodes. The player tries the API first and falls back to the static `/player-data/` file, so the 6 gold lessons keep working untouched.
- Recommender: `nodeRecommenderService.js` and the Learn area read `player-data/index.json` statically. They must also see live DB nodes (small cache, about a minute), so a made-live node becomes recommendable. Those files are Stiano25 only. The new learner routes need a line in `learner/routes/index.js` (Nzemia has commits there) and new calls in `frontend/src/lib/api.ts` (Nzemia has commits there): both delivered as tested patches for OK.
- Take off / rollback: "Take off" sets the live row to `retired`; "Make live" on an older approved version restores it.

## 8. Who approves, provider, cost, safety
- Approver: admin role only (the existing `requireRole('admin')`, no auth change). Stiano today; teacher reviewers later would need a new role = auth change = Stiano's OK. v1: one approver, reviewer id and time stored on the row.
- Provider: drafting calls on DeepSeek via the existing `contentProvider.js` (current default and the cheapest); the independent solver and the teaching reviewer on a different provider (Claude or Gemini) so two runs are really independent. Keys already exist as env vars; nothing new to store.
- Cost (estimate, not measured): about 5 AI calls per node, each a few thousand tokens in and out, so cents per node on DeepSeek plus the second-provider checks, likely well under a dollar for a full node with retries. Real figures are unknown until the first run. The page shows tokens and cost per run and keeps a running total; a per-run cap and a regeneration cap stop runaway retries (default: 3 regenerations per node).
- Security: AI output is data only, never executed. Route handlers validate node IDs against nodes.json. Learner reads only ever return rows with status `live`. A kill switch `LESSON_GENERATOR_ENABLED` (off by default, in production too, until Stiano turns it on) blocks generate calls. Log who generated, approved and made live.

## 9. Choices
Settled by Stiano on 2 Dec: database, separate "make live", menu item under Content, hide Step content and Engine, scope = nodes without a lesson. See the top of this file. Nothing else is open except the facts at the end.

## 10. Needs Stiano's OK (nothing here is done without it)
- Running `migration_lesson_drafts.sql` in Supabase (schema change, critical). Written, not run.
- Patch files for shared files that have Nzemia (Frank) commits, each tested with `git apply --check` and NOT applied: `adminNav.ts` (new item, hide two items, workflow step), `App.tsx` (admin routes for the generator and its preview), `backend/admin/routes/index.js` (register the generator router), `backend/learner/routes/index.js` and `frontend/src/lib/api.ts` (live lesson reads). They add lines; none changes auth.
- Turning `LESSON_GENERATOR_ENABLED` on in production, and the AI spend that follows.
- "Make live" changes what children are recommended; the page asks twice, and Stiano should play the first live lesson himself.
- Auth: unchanged. Extra reviewer roles would need his OK.
- Frank's code: no file that Frank (Nzemia) owns alone is edited. Mixed-author files only through the patch files above.

## 11. Build order (one prompt each, in handover/vscode-prompts/)
- 09-admin-lesson-generator.md: overview, shared rules, read order.
- 09a: migration (not run), draft store with a fake for tests, lesson-format and teaching-style checkers.
- 09b: question spec interpreter, proven by rebuilding a gold node's pool from a spec.
- 09c: the AI pipeline (calls A to E), cost log, a script that runs one node; nothing in the admin yet.
- 09d: admin backend routes, generator page, patch files for the shared files, menu hide.
- 09e: preview in the player, approve, make live, take off, live reads for learners and the recommender.
Rule: do 09a to 09c first. If the pipeline cannot make a node that passes every check, stop and show Stiano before any admin page.

## Open facts to confirm
- Cost per node (measure on the first run).
- That "Nzemia" is Frank (the earlier handoffs say Frank is `Nzemia`).
- Whether knowledge-bank chunks and KICD outcome text are stored per node (prompt input per the decision file; node records only have name, level, bands). 09c checks this and reports.
