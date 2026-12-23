# Saving the real slip names (23 Dec 2026, branch fix/small-slips)

For the team, including Frank. Stiano approved the database change.

| File | What changed | Why |
|---|---|---|
| backend/database/migration_answer_slip_names.sql (new) | `learner_node_answers_slip_check` also allows `point`, `sum`, `order`. One transaction; stops if the current rule allows anything else. Existing rows untouched. | So reports can tell which slip it was |
| backend/learner/services/answerRecordLogic.js | `SLIPS` has the three new names | Server accepts them (decimal-point answers were being rejected and lost) |
| backend/learner/services/answerRecordService.js | If the database refuses a batch with a new name (check violation), saves those answers as plain `wrong` and logs a warning | No answer is lost before the SQL is run |
| frontend player (useLessonPlayer.ts, answerQueue.ts) | Sends the real slip name | Replaces the temporary "save as wrong" step |

**To do:** run the SQL file once in Supabase (SQL editor). Until then the new slip names are saved as `wrong`, and are not renamed afterwards.
Parent report: the new kinds count in the total of slips only; sign and rounding are still counted apart.
