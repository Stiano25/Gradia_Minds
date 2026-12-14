# Parent screen fixes and old-player readers, 2026-12-14

| File | What changed | Why |
|---|---|---|
| frontend/src/pages/learner/LearnerProgress.tsx | Print report button uses the on-band button style | It showed as a blank white pill |
| frontend/src/pages/parent/ParentSettings.tsx | Child cards fit their width, long names wrap | Name was cut to "Tes..." |
| backend/parent/services/parentDashboardService.js | Child progress for Grade 7-9 is built from `learner_node_answers` | It read `lesson_progress`, `skill_mastery`, `skill_attempts` (old player) |
| backend/admin/services/learnerReportService.js | Same switch for Grade 7-9 learners in admin Learner Reports | Same reason |
| backend/learner/services/nodeReportRows.js (new), masteryLogic.js (`firstTryScores`) | Turns new answers into the report row shapes; score = first tries right | Shared by both reports |
| backend/test/nodeReportRows.test.js (new) | Tests | |

Read changes only: no schema or data changes.

Other grades still read the old tables (no new-player content for them).

Already on new data for Grade 7-9: learner home next task, lesson list, learner progress report, certificates, parent weekly report.

Not switched: admin Dashboard and Analytics count lessons and quizzes from the old content tables (content counts, not learner records). Parent "time spent" is 0 for new lessons (not shown on Child performance); it is not calculated for new lessons yet.
