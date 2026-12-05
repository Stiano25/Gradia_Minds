# Plan: the six data gaps left from the states and feedback build

Status: AGREED with Stiano (5 Dec 2026). No code written yet.
Who builds what: items 1-3 (saving signal, round results, next lesson) are being built by the thread "Finish feedback states leftovers". A new Sonnet thread builds items 4-6 in this order: resume (phase A, same phone), so close (with the approved migration), why-lines.
Branch looked at: feat/answer-states (last commit da72002). Another thread is still building there, so build these on a new branch off it (e.g. feat/feedback-data) once that thread is done; most items touch LessonPlayer.tsx and useLessonPlayer.ts.

## Who owns what (checked with git log)
- Stiano/Claude code (free to change): answerQueue.ts, marking.ts, useLessonPlayer.ts, LessonPlayer.tsx, Celebrations.tsx, States.tsx, answerController.js, answerRecordLogic.js, answerRecordService.js, nodeRecommenderService.js, stepPathService.js, export-player.js, player-data JSON.
- Frank's (do not touch, report instead): backend/learner/routes/index.js, nextTaskService.js / nextTaskSelection.js (mixed), lessonPlayerService.js, lessonChooserLogic.js, DatabaseLessonPlayer.tsx, LessonCatalog.tsx.
- Schema: learner_node_answers.result has CHECK (correct, wrong, wrong_form). Adding 'close' = a migration = needs Stiano's OK.

## Items, in recommended build order

### 1. Saving and couldn't-save signal (small, frontend only)
- Today: answerQueue.ts saves to localStorage and retries every 30 s, but swallows errors and exposes nothing. SavingMark and PlayerStrip are built; the strip only reacts to offline/online.
- Frontend: answerQueue gets a subscribe() with pending count, last failure time and per-answer status. usePlayerStrip combines it with online state. AnswerInput gets `saving` for the answer just sent. Show "couldn't save" only when online and a flush has failed for more than ~30 s, so normal lag never alarms the learner.
- Backend / data: none.

### 2. Per-question round results (small, frontend only)
- Today: RoundState keeps only score, total and failedSteps, so the star's discs are drawn from counts (right first, then wrong). The backend already stores each answer.
- Frontend: add results[] (per question: right / close / wrong, step id) to RoundState in useLessonPlayer; discs follow the real order. "Practise step N" calls the existing startPractice(step) instead of a new round. "Show me again" opens that step's I do screens instead of reloading the page.
- Backend / data: none.

### 3. Next-lesson data (small, frontend only, existing endpoints)
- Today: Celebrations' Next up row shows only if `next` is passed, and nobody passes it.
- Frontend: when a node lesson completes, call the existing /learner/path/next (concept-brain recommender, Stiano's) and fill the row. For database lessons call the existing /learner/next-task. No new route, so Frank's routes file is untouched.
- Backend: none. If /learner/path/next returns the same lesson before completion is saved, wait for the answer queue to flush first (uses item 1).

### 4. Resume step (medium) - AGREED: phase A (same phone) first, phase B later
- Today: home card's "You stopped at Step N" is guessed from percent; node lessons always show 0. The player already keeps a full resume snapshot in the browser (gradia-resume: phase, active step).
- Phase A, frontend only: home card reads that snapshot for node lessons on the same device: real step, segments, Start again (clears the snapshot).
- Phase B, backend (Stiano's code, no schema): nodeRecommenderService fills `step` from the learner's last saved answers (round number, last failing step) so resume works on another phone.
- Database lessons (Frank's player): no step and no Start again. Leave, report to Frank.

### 5. "So close" detector (medium, frontend + optional data field)
- Today: marking.ts returns only correct / nudge / wrong. The close sheet exists but only the preview triggers it.
- Frontend: a close check in marking.ts just before "wrong", returning kind, slip position and hint:
  - Sign slip: same number, opposite sign -> circle the gap before the number, "Your number is right. Check the sign."
  - Rounding slip: the question asks for N decimal places (or nearest 10/100) and the learner's number is the exact value unrounded, rounded the wrong way, or to the wrong number of places -> circle the digit, "Look at the next digit. Does it round up?"
  - Anything else stays wrong. A close answer always counts as not right (no credit) and the learner gets Fix it.
- Data: questions have no precision field. Add optional `round: {places | nearest}` and `exact` to rounding questions in the pools; export-player.js copies them to player-data. Sign slips need no data.
- Backend: the same check in question-generation/lib/answers.js. Recording: AGREED (Stiano, 5 Dec): store close as its own result, needed for testing, reports and data analysis.
  - Migration (approved): learner_node_answers.result CHECK adds 'close'; new nullable column `slip` TEXT ('sign', 'rounding', 'places') so analysis can see which slip. Run on hosted Supabase only after showing Stiano the SQL.
  - answerRecordLogic.js: accept 'close' and slip. answerQueue / useLessonPlayer send them.
  - Readers of `result` (all Stiano's code): masteryLogic.js (line 63 ignores anything not correct/wrong, so a close would silently vanish from mastery), masteryService.js, nodeLevelsService.js, parent/services/nodeParentReportLogic.js, test/masteryLevels.test.js. Each must handle 'close' explicitly. Proposed: mastery counts close as a miss; reports and analysis show close separately.

### 6. Why-lines on right answers (biggest: content work)
- Today: Feedback.why exists but is never set; steps have only id and label. Quick checks already have per-choice "why" text, but nothing for typed answers.
- Data: add a short `why` per step (template with the question's numbers, e.g. "you multiplied {b} x {b} x {b}, you didn't add"). Generated by the lesson generator, Stiano checks them with each batch, starting with the pilot's 6 families.
- Frontend: useLessonPlayer sets why from the step of the answered question; CorrectSheet already uses it, falling back to the effort lines.
- Backend: generator prompt + export-player.js only.

## Critical areas
- Schema: only if 'close' is stored as its own result (question A).
- Frank's code: none needed. Database-lesson resume, Start again and step results would need his player; listed for him, not built.
- Auth, payments, parent links, production data, deployment: not touched.

## Answers (5 Dec 2026)
A. Close answers are stored as their own result plus a slip field (approved migration; show Stiano the SQL before running it on hosted Supabase). Mastery counts close as a miss; reports and analysis show close separately (proposed, Stiano raised no objection).
B. Resume: same phone first (frontend only), cross-phone later.
C. Why-lines: AGREED. One line per step, numbers filled in, written by the generator, Stiano checks each batch, starting with the 6 pilot families.
