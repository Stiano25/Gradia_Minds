# Task 8: Take the old lesson player and old tables off the Grade 7 to 9 path (Change 2)

You are working in the EduVibe Ke repo, open locally. Do not pull from GitHub.

## Start the branch (exactly like this)
All earlier work is on `feat/parent-report-recommender` (pushed, not in `main` yet).

1. `git switch feat/parent-report-recommender`
2. `git switch -c fix/old-player-off-g7-9`

If either fails, stop and tell me. Never `git add -A` or `git add .` (untracked folders and a login file in `handover/` must not be committed). Add files by name. Do not push. No SQL.

## Read first
- `handover/message-to-frank-2026-11-30.md`: **Change 2 only** (lines ~119-124).
- `handover/decision-g9-11-node-generation.md`.
- `handover/vscode-prompts/07-parent-report-recommender.md` and `07b-fix-parent-report.md` (conventions: config file for every number, pure logic files, lazy database import, `node --test`, no database in tests).
- `backend/learner/services/masteryService.js`, `nodeLevelsService.js`, `masteryLogic.js` (`getNodeLevels`, `getNodeSummaries`).

## Goal
Keep the old code, delete nothing. But no Grade 7 to 9 screen uses `DatabaseLessonPlayer` / `lessonPlayerService`, and nothing in the Grade 7 to 9 path reads or writes `lessons`, `lesson_progress`, `skill_attempts`, `skill_mastery` or `learner_lesson_state`. Completion for Grade 7 to 9 comes only from our player's mastery levels. Done when a G7-9 learner's dashboard, Learn area and progress report give the same result whether or not the old tables have rows for them.

Grade 7 to 9 test: the repo already uses `parseGradeNumber` (`backend/utils/complexityBands.js`, `@/lib/complexityBands` in the frontend) and `gradeNumber >= 7 && <= 9`. Reuse or share one helper; do not invent a new rule.

## Frank's code (Nzemia): do not edit
Check with `git log --format='%an' -- <file> | sort | uniq -c`. Frank is `Nzemia`. These are **Frank's: do not edit them**:
- `backend/learner/services/lessonPlayerService.js`
- `backend/learner/services/lessonCatalogService.js`
- `backend/learner/controllers/lessonChooserController.js`
- `backend/family/services/profileService.js` (its table list at ~414-416 is account deletion; leave it, it is correct)

Mixed-authorship files (Frank has commits in them): `backend/learner/routes/index.js`, `backend/parent/services/parentDashboardService.js`, `backend/parent/services/parentWeeklyReportService.js`, `backend/learner/controllers/learnerController.js`. **Do not edit these either.** If the fix needs a change in one of them, write the exact patch (a `git diff`-style hunk that passes `git apply --check`, test it on a temporary copy) into `handover/old-player-off-g7-9-frank-patch.md` for Stiano's OK. Everything else is yours to edit.

## Step 1: audit (write it to `handover/audit-old-player-g7-9.md`)
List every place the Grade 7 to 9 path still touches the old player or old tables, with `file:line`, who wrote it, and what you will do. Known starting points (check each, add any you find; do not trust this list as complete):

Frontend
- `frontend/src/pages/learner/Dashboard.tsx` ~line 257: "Recent lessons" links to `/learner/lessons/${row.lessonId}` (old player). It also calls `api.learner.getProgressReport()` (~line 63).
- `frontend/src/pages/learner/LearnerProgress.tsx` ~360 (link to `/learner/lessons`) and its use of `getProgressReport`.
- `frontend/src/App.tsx` ~330-345: routes `/learner/lessons` (catalog, already node based for G7-9) and `/learner/lessons/:id` (`DatabaseLessonPlayer`). Keep the route for other grades.
- `frontend/src/components/learner/QuestNextCard.tsx` ~262 (old `href` for a task with `lessonId`): confirm a G7-9 task (has `nodeId`, line ~52) never reaches that branch.
- `frontend/src/components/learner/LearnerPath.tsx` ~59, `SubStrandCards.tsx` ~51, `LearnerSearch.tsx` ~31-43, `frontend/src/components/layout/Shell.tsx` ~287: old lesson links. Find out whether a G7-9 learner can reach them; if yes, fix.
- `frontend/src/pages/learner/LearnPath.tsx` (`/learner/learn`, "Learn" in `Shell.tsx` and `LearnerFrame.tsx`): the old step path. Find out whether a G7-9 learner reaches it. It saves answers through `backend/learner/services/stepAttemptService.js` into `skill_attempts` and `skill_mastery`, and reads `learner_step_state`.

Backend
- `backend/learner/controllers/progressReportController.js` (Stiano's): `GET /learner/progress-report` calls `generateLearnerReport` (`backend/admin/services/learnerReportService.js`, reads `lesson_progress` line ~48, `SkillMastery`/`SkillAttempt` ~105-107) for every learner.
- `backend/learner/routes/index.js` ~58-60: `GET /lessons/:lessonId`, `POST /lessons/:lessonId/start`, `POST /lessons/:lessonId/answer` reach `lessonPlayerService.js`, which writes `lesson_progress` (97-134), `learner_lesson_state`, `skill_attempts`/`skill_mastery` (292-318) and sets `completed` at 60% (335-339). Nothing stops a G7-9 learner calling these.
- `GET /learner/skill-mastery` (`learnerController.js` ~269): check if the frontend uses it (`api.ts` ~609).
- `backend/learner/routes/index.js` `/path/*` (`stepPathController`, `stepPathService`, `stepAttemptService`): old step path writes.
- Confirm these are NOT on the G7-9 path (they should already branch or be unused): `nextTaskController` (G7-9 uses `recommendNodeTask`), `lessonChooserController` catalog (G7-9 uses `listNodeCatalog`), `parentWeeklyReportService` (G7-9 uses `getNodeParentReport`). `parentDashboardService.getChildProgress` reads old tables; check whether any frontend screen calls `api.parent.getChildProgress`. Say so in the audit if it is unused.
- `backend/utils/lessonUnlock.js`, `unitGatingService.js`, `retakeProgress.js`, `layer2PrerequisiteService.js`: check callers; list only if a G7-9 request reaches them.

For each item write one of: "G7-9 reaches it, fixing here", "G7-9 reaches it, needs Frank's file, patch in note", "G7-9 does not reach it, no change".

## Step 2: fix what you can (your own files only)

### 2a. Progress report for G7-9 reads node levels, not old tables
In `progressReportController.js`: for a Grade 7 to 9 learner, build the report from `getNodeLevels` / `getNodeSummaries` instead of `generateLearnerReport`. Put the logic in a new pure file `backend/learner/services/nodeProgressReportLogic.js` and a thin service `nodeProgressReportService.js` (lazy database import; on any error return the empty shape and log one line, like `nodeParentReportService.js`). Keep the **same response shape** the frontend `ProgressReport` type expects (see `Dashboard.tsx` ~47 and the type it imports) so no screen breaks:
- `summary.completed` = number of nodes at level Learned (use the level names from `backend/config/mastery.js`; do not hardcode).
- `summary.inProgress` = nodes started but not Learned.
- `summary.lessonsTracked` = completed + inProgress.
- `summary.averageScore` = null (we have no old-style score).
- `skillsNeedingPractice` = stuck or Needs refresh nodes, using the node title.
- `recentLessons` = most recently seen nodes: `lessonId` = the node id, `title` = node title, `completed` = Learned, `progress`/`scorePercentage` as the shape needs (use null where we have none).
- Other grades keep `generateLearnerReport` exactly as today.
With no answers saved, it must return the empty shape and not throw.

### 2b. Links in the frontend go to our player for G7-9
- `Dashboard.tsx` and `LearnerProgress.tsx`: for G7-9, recent-lesson rows link to `/learner/player/${nodeId}` (the existing route, `App.tsx` ~414-422). Other grades unchanged. Use the existing `isGrade7to9` already in `Dashboard.tsx`.
- `App.tsx`: for a G7-9 learner, `/learner/lessons/:id` must not render `DatabaseLessonPlayer`. Add a small wrapper component (new file, e.g. `frontend/src/pages/learner/OldPlayerGate.tsx`) that redirects G7-9 to `/learner/lessons` and otherwise renders `DatabaseLessonPlayer`. Keep `DatabaseLessonPlayer.tsx` itself untouched.
- Any other link from step 1 that a G7-9 learner can reach: point it to `/learner/lessons` (the node catalog) or `/learner/player/:nodeId`.
- If a G7-9 learner can reach `/learner/learn` (old step path): redirect G7-9 to the page the current G7-9 Learn area uses (look at `handover/handoff-g7-9-ladders.md`, `handover/vscode-prompts/02-learn-area.md` and how `LearnerFrame.tsx` / `Dashboard.tsx` route G7-9). If the answer is not clear from those, stop and write the question in the audit instead of guessing.

### 2c. Old step path writes (only if step 1 shows G7-9 reaches them)
If G7-9 can call `/learner/path/*`: do not edit `routes/index.js`. Put the guard patch in the Frank note (below). In `stepPathService.js` / `stepAttemptService.js` (Claude and Stiano wrote these, not Frank) you may skip the old-table writes when the learner is G7-9, only if that is a small, safe change with a test. Otherwise leave and put it in the note.

## Step 3: the Frank note (`handover/old-player-off-g7-9-frank-patch.md`)
Contents, in plain language, for Stiano's OK:
1. New file you DO add (yours): `backend/learner/middleware/blockOldPlayerForNodeGrades.js` (an Express middleware: if the learner's grade is 7-9, respond `410` with `{ error: 'This lesson player is not used for your grade.' }`; otherwise `next()`). Get the grade the same way `nextTaskController.js` does (`req.user.grade`, falling back to the user record). Add a node test for it with a fake `req`/`res`. This new file is allowed.
2. The wiring, as a tested patch (passes `git apply --check`) for `backend/learner/routes/index.js`: one new line `router.use('/lessons', blockOldPlayerForNodeGrades)` placed after `router.use(authenticate...)` and **before** the three `/lessons/:lessonId` routes, plus the import line. It adds lines only; it changes no existing line. Same for `/path` if step 1 shows G7-9 reaches it. Do not apply it.
3. Anything else that needs Frank's files, with `file:line`.
4. A short list of "what was left waiting".

## Tests
- `backend/test/nodeProgressReport.test.js`: empty rows give the empty shape; Learned counts as completed; started-not-Learned counts as in progress; stuck and Needs refresh appear in `skillsNeedingPractice`; `recentLessons` ids are node ids. Pure logic, no database.
- Middleware test (see note, item 1).
- A test that the progress-report controller does not call `generateLearnerReport` for a G7-9 learner and still does for another grade (use injected resolvers like `nextTaskController.js` does).
- Frontend: run `npm run build` (or the project's type check) in `frontend` and fix any type errors you caused. If the frontend has tests, run them.

## Do not
- Delete or rewrite `DatabaseLessonPlayer.tsx`, `lessonPlayerService.js`, or any old table code.
- Touch anything Frank wrote (list above). Do not touch auth, payments, database schema/migrations, deployment config.
- Add SQL, migrations or push.
- Change how other grades behave.

## Done when
- `npm test` in `backend` passes; frontend build/type check passes.
- The audit file lists every touch point with `file:line` and a decision.
- With empty old tables and with filled old tables, a G7-9 learner's progress report is identical (state this and show the test that proves it).
- `git status` shows Frank's files unchanged (`git diff origin/feat/parent-report-recommender --stat` should list none of them).
- Commit by name with a specific message, e.g. `Grades 7-9: progress report from node levels, links to our player, old lesson player route gated`. Do not push.

## Report back (short)
Branch and last commit, files changed, the audit summary (how many touch points, how many fixed vs waiting), and exactly what is waiting on Stiano's OK.
