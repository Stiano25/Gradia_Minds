# Handoff: question pools for the pending nodes (continue from here)

Branch: `feat/feedback-data-gaps`. Last commit: 98230a4 (all pushed).

## Done in this thread
- Why-lines batches 1 to 8: every lesson has the "Why line" column; number-filled lines exist in every node that has templates.
- Trailing zero kept in rounded answers (12.70): `padDp` in `lib/answers.js`, optional `dp` on parts and distractors, used by DEC-8.04 and DEC-8.05. Log: `handover/log-trailing-zero-display.md`.
- DEC pools for the ten pending DEC nodes (DeepSeek, reviewed: validate 0 errors, tests 643/0, samples checked by hand). Log of shared-code edits: `handover/log-dec-questions-shared-code.md`. Stiano approved editing shared code when needed.
- Left alone on purpose: `learner-pages.css` fix is already on main.

## State
- 36 nodes built, 46 still pending (lesson only, no questions). Pending: FRAC (13: 7.01, 7.03 to 7.12, 8.03), POW (13: 7.01 to 7.05, 8.01, 8.02, 9.05 to 9.10), RATIO (12: 8.01 to 8.04, 8.06 to 8.09, 9.01 to 9.03, R.01), WHL (8: 7.07 to 7.14) plus WHL-7.16.
- Plan agreed with Stiano: one DeepSeek prompt per group, one after another, checked before the next. Order after DEC: FRAC, then the rest.

## Next steps
1. Write `handover/deepseek-questions-frac-prompt.md` from `handover/deepseek-questions-dec-prompt.md` (swap node list, patterns FRAC-8.01, FRAC-8.02, FRAC-7.02; fractions answers). Then POW, RATIO, WHL the same way.
2. Per batch: check the working tree against DeepSeek's report, run `questions:validate` and `npm test`, read 3 samples per node, then commit and push.
3. Open points: DEC-8.06 has why lines on 9 of 19 parts, and DEC-R.01 has 12 questions (valid range 12 to 15). Easy-band fresh-instance capacity is below 60 for DEC-8.02 (40) and DEC-8.03 (36), above the minimum of 30.

## Rules to keep
No word "claude" in git. No commit by DeepSeek. Keep rounded decimals padded (`dp`). Restore unrelated player-data churn with `git checkout -- <file>`. Do not change critical areas (auth, payments, database).
