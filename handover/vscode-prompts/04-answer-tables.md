# Task 4: Save every lesson answer to the server

You are working in the EduVibe Ke repo, open locally. Do not pull from GitHub.

## Start the branch (exactly like this)
The newest lesson player is on `feat/tile-lesson-style`, which is not in `main` yet. Do not build on the old player.

1. `git switch main`
2. `git switch -c feat/answer-saving`
3. `git merge --no-edit feat/tile-lesson-style`

The merge should have no conflicts. If it has any, stop and tell me. Do not use `git add -A` or `git add .` (there are untracked folders that must not be committed, including a login file in `handover/`). Add files by name.

## Read first
- `handover/spec-learner-path-mastery-parent-report-g7-9.md`: section 2 (especially "What gets saved" and "THE CHECK SCHEDULE IS SECRET") and the check-in questions in section 1.
- `frontend/src/pages/learner/player/useLessonPlayer.ts` (`submit()`, `next()`, `newRound`, `tally`).
- `frontend/src/pages/learner/player/types.ts` and `marking.ts`.
- `frontend/src/components/learner/lessonplayer/IDoScreens.tsx` (the choice buttons of `screen.check`) and `LessonPlayer.tsx` (where `<IDoScreens>` is used).
- `frontend/src/lib/api.ts` (the `learner = {` block and `request()`).
- `backend/learner/routes/index.js`, `backend/middleware/auth.js`, `backend/config/supabase.js` (`getDbClient`).
- `backend/concept-brain/index.js` (`getNode`).
- `backend/database/migration_learner_step_state.sql` (style of an existing migration).

## Background
Today the player keeps progress only in the browser. Nothing about an answer reaches the server. The parent report and the mastery levels (later tasks) both need every answer saved as its own record.

## 1. New migration file (write it, DO NOT run it)
Create `backend/database/migration_learner_node_answers.sql`. I run it myself in Supabase. Do not run it, do not use `run-migration.js` or `migrate.js`, and do not edit any existing migration.

Table `learner_node_answers`, written so it is safe to run twice (`CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`):

| Column | Type and rule | Meaning |
|---|---|---|
| `id` | UUID PK default `gen_random_uuid()` | |
| `client_answer_id` | UUID NOT NULL | made on the device, stops duplicates when re-sending |
| `learner_id` | UUID NOT NULL, FK `users(id)` ON DELETE CASCADE | |
| `session_id` | UUID NOT NULL | one lesson visit |
| `lesson_node_id` | TEXT NOT NULL | the lesson that was open |
| `node_id` | TEXT NOT NULL | the node the question belongs to (differs for review and probe) |
| `question_id` | TEXT NOT NULL | see section 3 |
| `question_prompt` | TEXT NOT NULL | the words shown (question ids can change when lessons are re-exported) |
| `phase` | TEXT NOT NULL, CHECK in `i_do`, `you_do_check`, `we_do`, `practise`, `round` | |
| `slot` | TEXT NOT NULL default `node`, CHECK in `node`, `review`, `probe` | |
| `band` | TEXT NULL, CHECK in `easy`, `standard`, `exam` | |
| `is_word_question` | BOOLEAN NULL | no plain/word tag exists yet, so always NULL for now |
| `typed_answer` | TEXT NOT NULL | for an I do choice, the chosen choice text |
| `result` | TEXT NOT NULL, CHECK in `correct`, `wrong`, `wrong_form` | `wrong_form` = right value, wrong form |
| `attempt_number` | SMALLINT NOT NULL, at least 1 | |
| `hint_used` | BOOLEAN NOT NULL default false | |
| `mistake_id` | TEXT NULL | mistake-map hit |
| `failing_step_id` | TEXT NULL | |
| `time_ms` | INTEGER NULL, 0 or more | |
| `confidence_stars` | SMALLINT NULL, 1 to 3 | check-in, no screen yet |
| `tapped_line` | TEXT NULL | check-in, no screen yet |
| `round_number` | INTEGER NULL | |
| `position_in_round` | SMALLINT NULL | |
| `answered_at` | TIMESTAMPTZ NOT NULL | device time |
| `received_at` | TIMESTAMPTZ NOT NULL default `NOW()` | server time |

- UNIQUE (`learner_id`, `client_answer_id`).
- Indexes on (`learner_id`, `node_id`, `answered_at`) and (`learner_id`, `answered_at`).
- `ALTER TABLE learner_node_answers ENABLE ROW LEVEL SECURITY;` with no public policies (the server uses the service-role key).

## 2. Backend: one write endpoint
- New files: `backend/learner/services/answerRecordLogic.js` (pure validation and row shaping, no database), `backend/learner/services/answerRecordService.js` (database write), `backend/learner/controllers/answerController.js`.
- `POST /api/learner/answers`, body `{ "answers": [ ... ] }`, 1 to 50 items. In `backend/learner/routes/index.js` only ADD one import and one route line, below the existing `router.use(authenticate, requireRole('learner'), subscriptionGate)`. Change nothing else in that file.
- `learner_id` comes only from `req.user.id`. Ignore any learner id in the body.
- Each item is checked: both node ids exist (`getNode`), allowed values as in the table, `typed_answer` at most 200 characters, `question_prompt` at most 1000, ids at most 100, `answered_at` a valid date.
- One bad item must not block the others.
- Insert with upsert on (`learner_id`, `client_answer_id`), ignoring duplicates.
- Response: `{ "saved": [clientAnswerId], "rejected": [{ "clientAnswerId", "reason" }] }`. A duplicate counts as saved. Nothing else is returned: no levels, estimates, dates or schedule data. No read endpoint.
- A database error returns a 500 (so the device keeps the answers and retries).

## 3. Frontend: record and send
- New file `frontend/src/pages/learner/player/answerQueue.ts` (queue logic as small pure functions, plus the sending).
- Add `saveAnswers` to the `learner` block in `api.ts`.
- Queue in `localStorage`, one queue per learner: `gradia-answer-queue:<userId>` (user id from `useAuthStore`). Phones are shared, so only ever send the logged-in learner's queue. No user id: record nothing.
- Send after each new answer, when the player opens, when the browser comes back online, and every 30 seconds while something is waiting. One send at a time, batches of up to 50.
- After a reply, re-read the queue and remove only the ids in `saved` and `rejected`. On any failed request (offline, 401, 402, 404, 429, 500) keep everything.
- Keep at most 2000 waiting answers (drop the oldest).
- Make UUIDs with `crypto.randomUUID` when it exists, otherwise a small fallback (it is missing on a phone opening the app over plain http).
- Saving must never slow, block or break the lesson. Wrap storage and network errors. Show nothing to the learner.

### What to record
| Where | `phase` | `question_id` |
|---|---|---|
| I do choice tap (`screen.check`) | `i_do` | `<nodeId>/ido-<screen.id, or screen number>` |
| You do check | `you_do_check` | `<nodeId>/check` |
| We do typed answer | `we_do` | `<nodeId>/we-<index in node.weDo, from 1>` |
| Extra practice of We do items | `practise` | same id as that We do item |
| Round question, including review and probe | `round` | the question's `id` |

- Record each submitted answer once, from the event handler (`submit()` or the click), never inside a `setState` updater.
- Do not record an empty answer. A `markAnswer` result of `nudge`, or feedback with `lead.kind === 'sameValue'`, is `wrong_form`.
- `slot` is `review` or `probe` when the round is showing the extra question (`r.inExt`); then `node_id` is the extra node and `lesson_node_id` is the open lesson.
- `attempt_number`: 1 for the first try on that question, then 2, 3, and so on. `hint_used` is true when `attempt_number` is more than 1 (the learner has already seen a note or hint).
- `mistake_id` and `failing_step_id`: from the matching distractor when there is one. On We do, use the item's `stepId` as the failing step.
- `time_ms`: from when the question appeared, or from the previous try, to this submit. Cap at 3600000.
- `round_number`: `roundCount + 1` for round answers, otherwise null. `position_in_round`: `idx + 1`; review is 0 and probe is 6.
- For I do choices, `question_prompt` is `screen.check.question`, or the screen instruction when there is no question. Pass an `onAnswer` callback prop into `IDoScreens`.
- `confidence_stars`, `tapped_line`, `is_word_question`: send null.

## Do NOT
- Run any SQL or migration, or edit existing migrations.
- Add the level or mastery summary table, BKT, check dates or any schedule (next task).
- Add or change any screen, wording, style, animation, the handwritten notes or arrows. The player must look exactly the same. No check-in questions yet.
- Change `readLog.ts`, the resume feature or the existing `localStorage` keys.
- Touch auth, payments, `subscriptionGate`, `parent_child_links`, the parent report, the old tables, `app.js`, `vercel.json`, or the concept-brain and player-data files.
- Push.

## Done when
- The migration file exists and has not been run.
- Unit tests in `backend/test/answerRecords.test.js` (no database) cover: a good item is accepted; unknown node, bad phase or too-long answer is rejected without blocking others; the learner id comes from the token, not the body; the response has only `saved` and `rejected`.
- A check script `frontend/src/pages/learner/player/answerQueue.check.mjs` (same style as `hint.check.mjs`) covers: queue per learner, only acknowledged ids removed, answers added during a send are kept, the 2000 limit.
- `npm test` in `backend` passes, `npm run build` in `frontend` is clean, and the check script passes.

## When you finish
Show me the files changed, the test results and the full SQL file path. Say clearly that the SQL has not been run (until I run it, answers wait on the device). Commit with a message that says what changed, for example `Lesson player: save every answer to the server (new answers table, not yet run)`. Do not push until I say so.
