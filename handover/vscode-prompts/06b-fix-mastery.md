# Task 6b: Fix mastery levels after review

Work in the EduVibe Ke repo, on the existing branch `feat/mastery-levels` (commit `0247349`). Run `git switch feat/mastery-levels`; if that fails, stop and tell me. Do not pull, do not push, do not use `git add -A` or `git add .`.

Read first: `handover/vscode-prompts/06-mastery-levels.md`, `backend/learner/services/masteryLogic.js`, `masteryService.js`, `backend/test/masteryLevels.test.js`, `handover/mastery-levels-g7-9.md`, and in `frontend/src/pages/learner/player/useLessonPlayer.ts` the functions `recordTyped`, `weQuestionId` and `startPractice` (read only).

For every fix below, first add a test that fails on the current code, then fix it.

## 1. Learned and Needs refresh count answers from the wrong sitting (serious)
`checkLearned` uses `state.sessionRoundCount` and `state.sessionHarderRight`, which only change on `round` answers. They stay filled after the sitting ends.
- Reproduced: a Learned node gets two wrong checks (Needs refresh). ONE right `you_do_check` answer in a new session clears Needs refresh and sets level 1.
- Reproduced: session s1 has 6 round answers (2 right at `standard`, 4 wrong), estimate 0.85, level 0. Three right `practise` answers in session s2, with no round answer, make it Learned.

Fix:
- Keep the two counters per `session_id` (for example a Map in the node state).
- When an answer is processed, judge the Learned rule using only the counters of THAT answer's `session_id`. A non-round answer may complete the rule only if its own session already has the 5 round answers.
- When Needs refresh begins, clear all counters. Only a sitting whose first counted node answer comes after that moment can clear it. A sitting that was already running when Needs refresh began cannot.
- Interleaved sessions (two devices) must not reset each other's counters.

Tests: both cases above stay unchanged (Needs refresh stays; level stays 0); passing the lesson again with 5 round answers in a new sitting still clears Needs refresh; answers from sessions A and B mixed in time are counted separately.

## 2. What counts as a first try
The lesson player uses the same `question_id` (`<node>/we-N`) for We do and for the later step-down practice, and a lesson question can come round again in a long sitting. Today the second showing is treated as a hinted retry: a wrong answer is ignored and a right one counts half. Also, any later record is treated as hinted even when the first try was right.

New rule (this replaces the old one in task 6):
- One showing of a question = same `session_id`, `question_id`, `phase`, `slot` and `round_number`. Add `round_number` to the selected columns in `masteryService.js`.
- The first `correct` or `wrong` record of a showing is the first try. `wrong_form` still counts for nothing.
- A later record in the same showing counts (as half evidence) only if it is `correct`, the first try was `wrong`, and no hinted correct has been counted for that showing yet. Everything else is ignored.

Tests: We do wrong, then practise wrong on the same `question_id`, both count; the same question in round 1 and round 2 counts twice; a right record after a right first try changes nothing; two right retries after one miss count once.

## 3. Small fixes
- `recentMistakes`: leave out entries where both `mistakeId` and `failingStepId` are null (today a real learner gets `[{ "count": 1 }]`). Still take the last 10 wrong first tries before filtering. Move the number 10 into `backend/config/mastery.js` as `recentMistakesLimit` with a one-line comment.
- Fade: it must never raise an estimate. If the estimate is already below `pInit`, leave it as it is.
- Future times: do not drop an answer that is more than `futureToleranceMinutes` ahead of `now`. If its effective time is later than `now`, use `now` as its time. Then remove `futureToleranceMinutes` from the config and the note, since nothing needs it.
- Paging: after `.order('answered_at', ...)` also `.order('id', { ascending: true })`, so equal times cannot be skipped or repeated between pages. Update the fake client in the paging test to match.

## 4. Update the note
Update `handover/mastery-levels-g7-9.md` so it matches the new rules (first try, which sitting counts, config table).

## Do NOT
- Write or run any SQL, add endpoints or screens, change the lesson player, the answer saving code, `nodeRecommenderService.js`, `nodeCatalogService.js`, any of Frank's code, auth, payments, `parent_child_links` or the old BKT code.
- Change any other mastery rule or config value.
- Push.

## Done when
`npm test` in `backend` passes, `npm run build` in `frontend` is clean, and you show the files changed and test results. Commit with: `Mastery levels: count each sitting separately and fix first-try rules`. Do not push.
