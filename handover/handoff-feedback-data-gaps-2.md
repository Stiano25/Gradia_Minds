# Handoff 2: feedback data gaps (5 Dec 2026)

Branch `feat/feedback-data-gaps`, last commit 2de7ba1 (pushed). No PR yet (needs Stiano's OK).

## Done since handoff 1
- Click-through: resume, why-line and wrong-answer lead work. Bug fixed: whole numbers typed without thousands commas now accepted (marking.ts).
- So close now in You do check and We do/Practise (sign slips; rounding needs `round`/`exact` on the question). WeDoItem type may carry them.
- Star discs show a close answer (marks 'right' | 'wrong' | 'close').
- Resume on another phone: `recommendNodeTask` adds `step` (2 for you_do_check/we_do, 3 for practise/round) on a "continue" pick, from learner_node_answers; homeData uses it when this phone has no saved point. Backend needs a restart to take effect.
- Parent report: `slips {sign, rounding, total}` per lesson (masteryService selects `slip`). NOT yet forwarded by `parentWeeklyReportService.js` (Frank's file; one line `lessons: nodeReport.lessons` plus a parent screen). Needs Stiano's OK.
- DEC-8.04 and DEC-8.05 now have real pools (13 templates each, with round/exact). DEC-7.02/7.05 are still pending nodes with no pools; DEC-7.03 is multiplication.
- Why-lines batch 2 (INT-9.01/9.03/9.04, POW-9.01/9.02/9.03) done and reviewed.

## Open
1. Item 5 (DatabaseLessonPlayer): held. It is only reached by non-Grade 7-9 learners (OldPlayerGate). Wait for `handover/old-vs-new-player-audit.md` from the audit thread, then ask Stiano.
2. Item 9: PR needs Stiano's OK.
3. Item 10: `frontend/src/styles/learner-pages.css` has a stray uncommitted deleted orphan line (not ours); left alone.
4. Not yet seen live: So close for rounding slips on DEC-8.04/8.05, and resume from another phone (needs backend restart).
5. More why-line batches: remaining pooled nodes (INT-8.x, WHL-7.01..06, FRAC-8.x, POW-9 done, etc.) via `handover/deepseek-why-batch2-prompt.md` as the pattern.

## Gotchas
- Backend `npm test` can wedge at default concurrency; use `--test-concurrency=4`.
- `npm run player:export` rewrites unrelated player-data files; restore with `git checkout -- <file>`.
