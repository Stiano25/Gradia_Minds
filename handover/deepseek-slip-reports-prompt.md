# Task: show "So close" slips in the parent report and analysis

You are working in the EduVibe Ke repo at `E:\EduVibe Ke`. Branch: `feat/feedback-data-gaps`. Stiano reviews everything first.

## Why
The player now records a close answer as answer result `close` with a `slip` ('sign' or 'rounding') in `answer_records` (column `slip`; migration already run). Mastery already counts `close` as a miss. Nothing shows the slips to a parent yet. Stiano wants slips analysable: a parent should see "3 sign slips, 2 rounding slips" for a node so they know the learner knows the method but slips on a detail.

## Scope (touch ONLY these)
- `backend/parent/services/nodeParentReportLogic.js` (pure logic) and `backend/parent/services/nodeParentReportService.js` (data fetch)
- `backend/learner/services/masteryService.js` (the select list at its `COLUMNS` constant needs `slip`; confirm nothing else breaks by adding a column)
- `backend/learner/services/nodeProgressReportService.js` only if it builds the analysis from the same rows
- one new or existing test file under `backend/test/` for the logic

Do not touch the frontend, migrations, auth, `answerRecordLogic.js`, or anything Frank-authored beyond the lines above. If a change outside this list seems needed, stop and report it.

## What to build
1. Select `slip` wherever answer rows are loaded for the node report.
2. In `buildNodeParentReport`, add `slips: { sign: n, rounding: n, total: n }` per node (count rows where result === 'close', grouped by slip; unknown or null slip counts only in total). Keep every existing field and behaviour; add the new field only.
3. If the report already returns a per-concept or per-step breakdown, add the same `slips` there only when it is a one-line change; otherwise skip it.
4. Plain, teen-safe wording is not needed here (backend data only); do not add UI text.

## Hard rules
- No `git checkout/switch/reset/clean/stash/pull`, no commit, no push. Never write the word "claude".
- No schema changes. Do not run anything against the hosted database; the tests must use fixtures only.

## Done looks like
From `backend/`: `npm test` passes, including a new test: rows with results correct, wrong, close(sign), close(sign), close(rounding), close(null slip) give `slips = { sign: 2, rounding: 1, total: 4 }`, and a node with no close rows gives all zeros.

## Report (short)
Files changed, the exact shape of the new field, test names, anything you were unsure about.
