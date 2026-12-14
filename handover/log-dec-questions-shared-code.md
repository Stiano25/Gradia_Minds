# DEC question pools: shared-code changes (logged)

Ten DEC nodes (7.01, 7.02, 7.04, 7.05, 8.01, 8.02, 8.03, 8.06, 8.07, R.01) went from pending stubs to real templates and pools. Stiano approved the shared-code edits below.

- `backend/question-generation/export-player.js`: bracketed recurring decimals (0.8(3)) and standard form (5.2 x 10^-4) are accepted as typed and no longer lose the bracket; new answer keys `recurring` and `times10`. Side effect: `frontend/public/player-data/POW-9.03.json` gained `times10`.
- `backend/test/nodeCatalog.test.js`, `nodeRecommender.test.js`: playable-node lists now include the DEC nodes (they are in `player-data/index.json`, so the recommender can offer them).
- `backend/learner/data/mistake-prereqs.json`: 32 generated entries for the new DEC mistakes.
- `frontend/public/player-data/index.json`: 60 generated lines for the new nodes.
