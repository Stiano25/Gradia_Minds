# Handoff: question pools, WHL is the last group

Branch `feat/feedback-data-gaps`. Last commit: 965f8e4 (all pushed). Read `handover/decision-g9-11-node-generation.md` first.

## Done
- DEC (10), FRAC (12), POW (13), RATIO (12) pools built, validated (0 errors), exported, tests 643 pass / 0 fail. Logs: `log-dec-questions-shared-code.md`, `log-frac-questions-shared-code.md`, `log-pow-questions-shared-code.md`, `log-ratio-questions-shared-code.md`.
- Story rules (Stiano): English first names only (Grace, David, Mary, Peter, Ruth, Daniel, Sarah, James, Esther, John, Faith, Joseph, Anna, Samuel); "Imagine" only where it has a job (made-up price or fact, a scene that needs imagining). PR 53 (word-stories thread) fixes the older nodes, including the 667 POW stories that had "Imagine" everywhere.

## Next
1. Stiano runs `handover/deepseek-questions-whl-prompt.md` in DeepSeek (9 nodes: WHL-7.07 to 7.14, 7.16) and pastes the report.
2. Check it: `npm run questions:validate`, `npm run player:export` (it refuses step why lines over 120 characters and unreadable lesson answers), `node --test --test-concurrency=4 test/*.test.js` (update the "playable" lists in `test/nodeCatalog.test.js` and `test/nodeRecommender.test.js` for the new nodes), `git checkout -- frontend/public/player-data/WHL-7.05.json`, read samples from every node, write `handover/log-whl-questions-shared-code.md`, commit and push.
3. Reply to the report: yes/no (divisibility) answers need an answer type the marker can compare.

## Open points
- DEC-8.03 easy `e-simplest` has 2 distinct questions (throws on a third draw at salts 6 and 12): widen `NEEDS`.
- DEC-8.06 has why lines on 9 of 19 parts; DEC-R.01 has 12 questions (valid 12 to 15).
- Colon key for ratios (`3:10`) is not built; ratio answers are one number per box. See `log-ratio-questions-shared-code.md`.
- Merge order: PR 53 touches the same pools and templates (POW and others); check for conflicts before merging either.
