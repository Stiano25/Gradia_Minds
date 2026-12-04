# Task 6: Mastery levels from the saved answers

You are working in the EduVibe Ke repo, open locally. Do not pull from GitHub.

## Start the branch (exactly like this)
All earlier work (answer saving, Learn area, parent screen fixes, hidden review questions, check-ins, school order) is on `feat/review-checkins-school-order`, which is not in `main` yet.

1. `git switch feat/review-checkins-school-order`
2. `git switch -c feat/mastery-levels`

If either command fails, stop and tell me. Do not use `git add -A` or `git add .` (there are untracked folders that must not be committed, including a login file in `handover/`). Add files by name.

## Read first
- `handover/spec-learner-path-mastery-parent-report-g7-9.md`: section 2 "Mastery tracking" (all of it, especially the levels table and "THE CHECK SCHEDULE IS SECRET"), and in section 1 rule 2 "Fix a gap" and "Level check".
- `handover/decision-g9-11-node-generation.md`: "Lesson flow" and "Practice and mixing".
- `handover/message-to-frank-2026-11-30.md`: sections 1.4 and 1.5 (the single read function `getNodeLevels(learnerId)`).
- `backend/database/migration_learner_node_answers.sql` (the columns you will read).
- `backend/learner/services/answerRecordLogic.js` and `answerRecordService.js` (how answers are saved; lazy import of the database client).
- `backend/learner/services/nodeLevelsService.js` (today it returns `{}` for everyone).
- `backend/learner/services/nodeRecommenderService.js` and `nodeCatalogService.js` (how they read `level`).
- `backend/test/nodeRecommender.test.js`, `nodeCatalog.test.js`, `answerRecords.test.js` (test style: `node --test`, no database).
- `backend/config/supabase.js` (`getDbClient`) and `backend/config/parentWeeklyReport.js` (style of a config file).
- `frontend/src/pages/learner/player/useLessonPlayer.ts` and `roundPlan.ts`, only to understand what `phase`, `slot`, `attempt_number`, `hint_used` and `result` mean when saved. Do not change them.

## Background
Every lesson answer is now saved in `learner_node_answers` (slot `node`, `review` or `probe`, attempt number, hint used, band, time, `answered_at`). Nothing turns those answers into a level yet, so the recommender and the Learn area see "no data" for every learner. This task works out a level for each lesson node, per learner, from those answers. The next task (parent report, and the recommender rules "fix a gap" and "refresh") will read these levels, so the read functions must be clear and stable.

**Compute on read.** Work the levels out from the answers each time they are asked for. No new table, no SQL, no stored summary, no background job. No screen changes and no new endpoint.

## 1. One config file: `backend/config/mastery.js`
Every number below goes here (they are starting values to tune from pilot data), each with a one-line comment. No mastery number anywhere else in the code.

| Name | Value | Meaning |
|---|---|---|
| BKT `pInit` | 0.2 | chance the learner already knows a node before any answer |
| BKT `pLearn` | 0.15 | chance of learning it after each counted answer |
| BKT `pSlip` | 0.1 | knows it but answers wrong |
| BKT `pGuess` | 0.05 | does not know it but answers right (typed answers, so low) |
| `hintedCorrectWeight` | 0.5 | a right answer after a hint counts as half evidence |
| `weDoCorrectWeight` | 0.5 | a right We do answer is guided, so it counts half; a wrong one counts fully |
| `learned.minEstimate` | 0.95 | |
| `learned.minPracticeAnswers` | 5 | |
| `learned.minHarderBandRight` | 1 | right first tries at band `standard` or `exam` |
| `levels` | see section 3 | checks needed to rise and the gap before the next check, per level |
| `wrongCheckRetryDays` | 2 | next check after a wrong check |
| `wrongChecksForRefresh` | 2 | wrong checks in a row that give "Needs refresh" |
| `stuck.maxNodeAnswers` | 12 | counted answers on a node without reaching Learned |
| `stuck.missesInARow` | 3 | |
| `fade.afterDays` | 21 | not practised for this long |
| `fade.amount` | 0.05 | estimate drop per `afterDays` period without practice, never below `pInit` |
| `futureToleranceMinutes` | 5 | see "Time" below |

## 2. Which answers count (pure functions)
New file `backend/learner/services/masteryLogic.js`: pure functions only, no database, no `Date.now()` inside (the current time is passed in as `now`).

- **Time.** Use `min(answered_at, received_at)` as the answer's time (a device clock set forward must not fake spacing). Sort by that time, then `received_at`, then `id`. The result must not depend on the input order.
- **Effective first try.** On one `question_id` in one `session_id`, the first record whose `result` is `correct` or `wrong` is the first try. A `wrong_form` record (right value, wrong form) counts for nothing and does not make the next try a "hinted" one.
- **Hinted.** A later record on the same question in the same session, after a `wrong` first try. A hinted `correct` counts as half evidence (`hintedCorrectWeight`). Hinted `wrong` records are ignored (the miss was already counted).
- **Phases.** `i_do` taps are multiple choice: they mark a node as started, but never change the estimate. `you_do_check`, `practise` and `round` count fully. `we_do` counts as in the config.
- **Slots.** `node` answers count on `node_id`. `review` answers are checks on `node_id` (section 3). `probe` answers never change a level and never mark a node as started (the recommender must not say "Continue" on a node the learner only met as a probe). Keep probe counts in the summary only, as the background "level check guess".
- **BKT update.** Standard BKT: update the estimate on a right or wrong answer with `pSlip` and `pGuess`, then apply `pLearn`. "Half evidence" means move half way from the old estimate to the updated one (weight 0.5). Write it as its own small function with its own tests. Do not import or change `backend/engine/rules/bktState.js` or any other old BKT code (Grades 1 to 3 use it).

## 3. Levels
Replay each node's counted answers in time order and keep, per node: `level` (0 to 5), `needsRefresh`, the estimate, `learnedAt`, `nextCheckAt`, the progress inside the current level, and the wrong checks in a row.

- **Level 0, started**: the node has at least one `node`-slot answer (any phase, including `i_do`) and is not Learned yet. No answers on a node: no entry at all.
- **Level 1, Learned**, reached inside ONE sitting (one `session_id`) when, at that moment, all hold: estimate at least `learned.minEstimate`; at least `learned.minPracticeAnswers` effective first tries in that session with phase `round` and slot `node`; at least `learned.minHarderBandRight` of those right at band `standard` or `exam`. Answers spread over several sittings that never meet this inside one sitting stay at level 0. Set `learnedAt` and `nextCheckAt = learnedAt + levels[1].gapDays`.
- **A check** is the effective first try of a `review`-slot answer on a node at level 1 or above. Only checks answered at or after `nextCheckAt` ("due") can raise a level. A right check answered before it is due changes nothing: this is what stops cramming. A wrong check counts whenever it happens.

| Level | `checksToRise` | `gapDays` (next check after) |
|---|---|---|
| 1 Learned | 1 | 2 |
| 2 Remembering | 2 | 7 |
| 3 Holding | 2 | 17 |
| 4 Strong | 1 | 30 |
| 5 Mastered | none (top) | 60, then x1.5 after each right due check, at most 120 |

- **Right due check:** count it towards the current level; when the count reaches `checksToRise`, go up one level and reset the count. Either way, `nextCheckAt = time + gapDays` of the (new) level. Reset the wrong-checks-in-a-row count. (With these gaps Mastered comes about 80 days or more after Learned, as the spec says.)
- **Wrong check:** drop one level, never below 1, reset the count, `nextCheckAt = time + wrongCheckRetryDays`. After `wrongChecksForRefresh` wrong checks in a row: `needsRefresh = true`.
- **Needs refresh** keeps the level number (so the node still counts as Learned for "next new lesson"). It clears only when the learner meets the Learned rule again inside one later sitting on that node; then level 1, a new `learnedAt` and `nextCheckAt`, wrong count reset.
- `node`-slot answers after Learned (the learner re-opens the lesson) update the estimate but never raise the level.
- **Fade** (worked out at read time with `now`): for each full `fade.afterDays` since the node's last counted answer, lower the estimate by `fade.amount` (not below `pInit`), and bring `nextCheckAt` forward to at most `lastSeenAt + fade.afterDays`. Fading never changes the level.
- **Stuck** (for "fix a gap" in the next task): on a node that is not Learned, or is in Needs refresh, `stuck` is true when its last `stuck.missesInARow` effective first tries (node slot) are all wrong, or when it has `stuck.maxNodeAnswers` or more counted node-slot answers since it was started (or since Needs refresh began) without reaching Learned. `stuckReason` is `misses_in_a_row`, `many_answers` or null.

## 4. The read functions (what the next task uses)
Export from `masteryLogic.js`:
- `computeNodeSummaries(rows, { now, config })` returns `{ [nodeId]: summary }`. Summary fields: `level`, `needsRefresh`, `stuck`, `stuckReason`, `estimate`, `learnedAt`, `nextCheckAt`, `lastSeenAt`, `nodeAnswers` (counted), `checksRight`, `checksWrong`, `recentMistakes` (from the last 10 wrong first tries on the node: `[{ mistakeId, failingStepId, count }]`, most common first, nulls left out), `plainRight`, `plainWrong`, `wordRight`, `wordWrong` (from `is_word_question`; null today, so these stay 0), `probe: { asked, firstTryRight }`.
- `toNodeLevels(summaries)` returns `{ [nodeId]: { level, needsRefresh, stuck } }` and NOTHING else.

New file `backend/learner/services/masteryService.js` (database read, lazy import like `answerRecordService.js`):
- `loadLearnerAnswers(learnerId)`: select only the columns the logic uses from `learner_node_answers` for that learner, ordered by `answered_at`. Supabase returns at most 1000 rows per request, so read in pages with `.range()` until a page is short.
- `getNodeSummaries(learnerId, { now = new Date(), loadAnswers = loadLearnerAnswers } = {})`. **Server only**: holds `nextCheckAt` and the estimate. Add a comment at the top saying it must never be sent in any response to the learner or parent app. Only the next task's server code may read it.

Change only the body of `getNodeLevels` in `nodeLevelsService.js`: return `toNodeLevels(await getNodeSummaries(learnerId))`. Keep the export name, the argument and the `level` meaning (0 started, 1 to 5 Learned to Mastered), and update the comment at the top to list the new fields. Add an optional second argument `{ now, loadAnswers }` for tests. On any database error (including the table not existing yet, because I have not run its SQL) log one line and return `{}`, so the dashboard and Learn area work exactly as today.

Do not change `nodeRecommenderService.js` or `nodeCatalogService.js`. Their placeholders for "fix a gap" and "refresh" stay; the next task fills them.

## 5. Plain-words note
Write `handover/mastery-levels-g7-9.md` for me: the rules above in short plain sentences, the config table with its current values, one worked example of a learner going from Learned to Mastered with dates, one example of dropping to Needs refresh, and the exact shapes returned by `getNodeLevels` and `getNodeSummaries`.

## Do NOT
- Write or run any SQL or migration, use `run-migration.js` or `migrate.js`, or edit any existing migration. No new table.
- Add or change any endpoint, response, screen, wording or style. Send no levels, estimates, dates or schedule data to the learner or parent app.
- Change the lesson player, `roundPlan.ts` (review choosing stays on the device for now) or the answer saving code.
- Change code written by Frank (check `git log` / `git blame` when unsure), including the parent report files. If the task seems to need it, stop and tell me.
- Touch auth, payments, `subscriptionGate`, `parent_child_links`, the old tables (`skill_attempts`, `skill_mastery`, `learner_profiles`), the old BKT code, `app.js`, `vercel.json`, or the concept-brain and player-data files.
- Push.

## Done when
- Unit tests in `backend/test/masteryLevels.test.js` (no database, fixed `now`, made-up answer rows) cover:
  - no answers gives `{}`; probe-only answers give no entry; `i_do` only gives level 0;
  - Learned in one sitting (5 round answers, one right at `standard`); the same answers split over two sittings stay at level 0; 5 right `easy` answers stay at level 0;
  - a hinted right answer raises the estimate less than a first-try right one; `wrong_form` then right counts as a first try; a second wrong try on the same question is not counted twice;
  - cramming: many right review answers on the day after Learned stay at level 1;
  - a full spaced path from Learned to Mastered with dates;
  - a wrong due check drops one level (3 to 2), never below 1; two wrong checks in a row give `needsRefresh`, which clears after passing the lesson again in one sitting;
  - fade lowers the estimate and brings `nextCheckAt` forward, but not the level;
  - an `answered_at` far in the future uses `received_at`; shuffled input gives the same result;
  - `stuck` for 3 misses in a row and for 12 answers without Learned;
  - `toNodeLevels` output has only `level`, `needsRefresh` and `stuck`;
  - `getNodeLevels` returns `{}` when the loader throws; the loader reads every page when there are more than 1000 rows (fake client).
- `npm test` in `backend` passes (including the existing recommender and catalog tests, unchanged), and `npm run build` in `frontend` is clean.
- Searching the code finds mastery numbers only in `backend/config/mastery.js`.

## When you finish
Show me the files changed, the test results and the path of the plain-words note. Say clearly that no SQL was written or run, and that until I run the answers table SQL, every learner still shows "no data". Commit with a message that says what changed, for example `Mastery levels: work out each node's level from saved answers`. Do not push until I say so.
