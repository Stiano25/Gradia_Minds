# Audit: old lesson player and old tables off the Grade 7-9 path

Goal: keep the old code, but no Grade 7-9 screen uses `DatabaseLessonPlayer` /
`lessonPlayerService`, and nothing in the Grade 7-9 path reads or writes
`lessons`, `lesson_progress`, `skill_attempts`, `skill_mastery` or
`learner_lesson_state`. Completion for Grades 7-9 comes only from our player's
mastery levels (`getNodeLevels` / `getNodeSummaries`).

Decision legend:
- **Fixing here** — changed in my own files.
- **Frank's file, patch in note** — needs a change in a file Frank wrote; the
  tested patch is in `handover/old-player-off-g7-9-frank-patch.md`.
- **No change** — a Grade 7-9 learner does not reach it, or it is already
  gated/branched, or it is unused.

---

## Frontend

| # | file:line | author(s) | what it does | decision |
|---|---|---|---|---|
| 1 | `frontend/src/pages/learner/Dashboard.tsx:257` | Stiano25, Nzemia, Claude, Kanainai | "Recent lessons" row links to `/learner/lessons/:id` (old player) | **Fixing here** — for G7-9 link to `/learner/player/:nodeId`; other grades unchanged |
| 2 | `frontend/src/pages/learner/Dashboard.tsx:64` | (same) | calls `api.learner.getProgressReport()` (old tables via backend) | **Fixing here** — backend branch (see #14) |
| 3 | `frontend/src/pages/learner/Dashboard.tsx:133` | (same) | renders `<SubjectNavigation />` → old subject browser → `getLearnerSubstrands` → `loadStrandUnitUnlock` reads `lessons`/`lesson_progress`/`skill_mastery` | **Fixing here** — hidden for G7-9 |
| 4 | `frontend/src/pages/learner/LearnerProgress.tsx:41` | Claude, Nzemia | calls `api.learner.getProgressReport()` | **Fixing here** — backend branch (see #14); no link change (its only lesson link is the catalog) |
| 5 | `frontend/src/pages/learner/LearnerProgress.tsx:360` | (same) | `<Link to="/learner/lessons">` (catalog, correct) | **No change** |
| 6 | `frontend/src/App.tsx:340-348` | Stiano, Nzemia, Claude, Stiano25 | `/learner/lessons/:id` renders `DatabaseLessonPlayer` | **Fixing here** — now renders `OldPlayerGate` (redirects G7-9 to `/learner/lessons`) |
| 7 | `frontend/src/App.tsx:350-356` | (same) | `/learner/learn` renders `LearnPath` (old step path) | **Fixing here** — now renders `LearnPathGate` (redirects G7-9 to `/learner/lessons`) |
| 8 | `frontend/src/components/learner/QuestNextCard.tsx:262` | Stiano25, Claude | old `href` `/learner/lessons/:lessonId` for a legacy task | **No change** — a G7-9 task has `nodeId`, so the node branch (line 210) is taken; this branch is never reached |
| 9 | `frontend/src/components/learner/LearnerPath.tsx:59` | Stiano25, Claude | `lessonHref` → `/learner/lessons/:id` | **No change** — dead code: `LearnerPathBoard` is exported but never imported |
| 10 | `frontend/src/components/learner/SubStrandCards.tsx:51` | Stiano25, Claude | link `/learner/lessons?subject=…` (catalog, not old player) | **No change** — the link is the catalog; the old-table read behind it is removed by #3 |
| 11 | `frontend/src/components/layout/LearnerSearch.tsx:31-43` | Claude, Kanainai | old links inside `EngineSearchModal` (grades 1-3 only) | **No change** — G7-9 uses `GlobalSearchModal` (`isGrade1to3` gate at line 218), so these are never reached |
| 12 | `frontend/src/components/layout/Shell.tsx:287` | Nzemia, Claude, Kanainai, Stiano25 | footer `/learner/lessons` (catalog) and dead `learnerNavItems` "Learn" → `/learner/learn` | **No change** — learners use `LearnerFrame`, not `StaffShell`; footer catalog link is correct |
| 13 | `frontend/src/components/layout/LearnerFrame.tsx:80` | Claude, Kanainai | `useLearnerPath` → `GET /learner/path` → `listLearnerPath` → `loadStrandUnitUnlock` + `resolveNextTask` + `SkillMastery.findByUser` (old tables) for the badge count | **Fixing here** — disabled for G7-9; also "Learn" nav points G7-9 to `/learner/lessons` |

---

## Backend

| # | file:line | author(s) | what it does | decision |
|---|---|---|---|---|
| 14 | `backend/learner/controllers/progressReportController.js:11` | Stiano25 | `GET /learner/progress-report` calls `generateLearnerReport` (reads `lesson_progress`, `skill_attempts`, `skill_mastery`) for every learner | **Fixing here** — G7-9 now reads `getNodeProgressReport` (node levels) |
| 15 | `backend/learner/routes/index.js:59-61` | Nzemia (Frank), +mixed | `GET /lessons/:lessonId`, `POST /lessons/:lessonId/start`, `POST /lessons/:lessonId/answer` reach `lessonPlayerService.js`, which writes `lesson_progress`/`learner_lesson_state`/`skill_attempts`/`skill_mastery` | **Frank's file, patch in note** — add `blockOldPlayerForNodeGrades` middleware on `/lessons` |
| 16 | `backend/learner/routes/index.js:52` | Nzemia (Frank), +mixed | `GET /learner/skill-mastery` → `getSkillMastery` reads `skill_mastery` | **No change** — frontend `api.learner.getSkillMastery` is unused (no screen calls it) |
| 17 | `backend/learner/routes/index.js:62-67` | Nzemia (Frank), +mixed | `/path/*` → `stepPathController` / `stepPathService` / `stepAttemptService` writes | **No change** — `stepPathController.withLearner` rejects grades other than 1-3 with `409`, so G7-9 never writes |
| 18 | `backend/learner/controllers/nextTaskController.js` | Stiano25 | `GET /learner/next-task` | **No change** — G7-9 already uses `recommendNodeTask` (nodes) |
| 19 | `backend/learner/controllers/lessonChooserController.js:63-64` | Nzemia (Frank) | `GET /lesson-catalog` | **No change** — G7-9 already uses `listNodeCatalog`; the old-player `getLesson`/`start`/`answer` handlers are gated by #15 |
| 20 | `backend/parent/services/parentWeeklyReportService.js:231` | Nzemia (Frank), +mixed | parent weekly report | **No change** — G7-9 already uses `getNodeParentReport` (branched) |
| 21 | `backend/parent/services/parentDashboardService.js:93` | Nzemia (Frank), +mixed | `getChildProgress` reads old tables | **No change** — frontend `api.parent.getChildProgress` is unused (no screen calls it) |
| 22 | `backend/utils/lessonUnlock.js` | (shared) | pure helpers, no DB | **No change** — pure; reached only via `unitGatingService`/`learnerReportMath` callers |
| 23 | `backend/learner/services/unitGatingService.js:8` | Claude, Nzemia, Stiano25 | `loadStrandUnitUnlock` reads `lessons`/`lesson_progress`/`skill_mastery` | **Fixing here (frontend)** — no longer called from any G7-9 screen (#3, #13); the backend function itself is shared with other grades and left as-is |
| 24 | `backend/learner/services/retakeProgress.js` | (pure) | pure progress merge, no DB | **No change** — only reached by the old player path (gated by #15) |
| 25 | `backend/admin/services/layer2PrerequisiteService.js` | (admin) | Layer 2 cross-strand routing | **No change** — only reached via old `SkillMastery.upsertFromAttempt` (old player/step path), gated for G7-9 |

---

## Summary

- **Total touch points:** 25.
- **Fixed here:** #1, #2, #3, #4, #6, #7, #13, #14, #23.
- **Frank's file, patch in note:** #15.
- **No change:** #5, #8, #9, #10, #11, #12, #16, #17, #18, #19, #20, #21, #22, #24, #25.

## Done check

A Grade 7-9 learner's **progress report** is now identical with empty old tables
and with filled old tables, because the report is built entirely from
`getNodeSummaries` (node levels) and never touches the old tables. This is
proved by `backend/test/nodeProgressReport.test.js` (empty summaries give the
empty shape; the controller test stubs `getNodeProgressReport` and asserts
`generateLearnerReport` is never called for Grade 7, and still is for Grade 3).

