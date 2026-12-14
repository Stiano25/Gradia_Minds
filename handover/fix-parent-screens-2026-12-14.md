# Parent screen fixes, 2026-12-14

| File | What changed | Why |
|---|---|---|
| frontend/src/pages/learner/LearnerProgress.tsx | Print report button uses the on-band button style | It showed as a blank white pill on the green band |
| frontend/src/pages/learner/LearnerProgress.tsx | "Lessons started" is counted from the lesson catalog | The parent report only counts `lesson_progress` (old player), so it showed 0 while the learner was on Step 3 |
| frontend/src/pages/parent/ParentSettings.tsx | Child cards fit their width, long names wrap | Name was cut to "Tes..." |

Still open: parent "Average score" and the backend `lessonsStarted` in `parentDashboardService.js` still read `lesson_progress` only. Not changed (backend data logic).
