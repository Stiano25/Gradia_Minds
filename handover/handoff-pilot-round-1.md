# Handoff: pilot lessons, round 1 (paused 3 Dec 2026)

Goal: make the Grade 7-9 Maths nodes playable, equally across Grades 7, 8, 9, using the existing scripts (not the admin generator). Plan: handover/pilot-lesson-build-plan.md (section 3 has the five rounds and the node list). Decisions: handover/decision-g9-11-node-generation.md.
Status: PAUSED at Stiano's request. All helpers are stopped. Nothing is committed. Nothing is live (see "What children see").

## Branch and base
- Branch `feat/pilot-round-1`, cut from `fix/old-player-off-g7-9` (HEAD cf14d4d). `main` does not yet contain the lesson player, screens tooling, recommender or answer saving (they sit in unmerged branches), so a PR from this branch also carries those earlier commits.
- All round 1 work is uncommitted in the working tree (about 31 modified tracked files plus new files). Do not run `git checkout`/`reset`/`clean` casually.

## Code change made (our own file)
`backend/question-generation/export-player.js` only knew the six gold lessons. Changes:
1. Mistake-map parser accepts the 6-column table (ID column first) used by generated lessons, besides the 5-column gold table.
2. We do steps: if a node is not in the hard-coded `WE_DO_STEPS` map, each We do line is read for a marker `(aimed at sN)` or `(sN)`; the field is removed again before output. Gold lessons still use the map; their exported bundles are unchanged except nothing (checked: a stray `aimed: null` was added then removed).
Re-run `npm run player:export` after any change to confirm DEC-7.03, FRAC-7.02, INT-9.02, POW-9.04, RATIO-8.05, WHL-7.15 still export identically.

## Round 1 status (18 nodes)
Done = lesson text checked, screens file, real template (13 questions, 4/5/4), pool built, validators pass, player-data bundle written. NOT yet reviewed by Stiano.
| Node | State |
|---|---|
| INT-8.01, 8.02, 8.03, 8.04 | Done |
| FRAC-8.01, 8.02 | Done |
| INT-9.01, 9.03, 9.04 | Done |
| POW-9.01, 9.02, 9.03 | Done |
| WHL-7.01 | Template and pool done. NO screens file. Its lesson md was missing the "## We do" section at one point (lessons:validate now reports 0 errors, but `player:export` stops at WHL-7.01 because screens are missing). |
| WHL-7.04, 7.05 | Template and pool done, NO screens file. |
| WHL-7.02, 7.03, 7.06 | Nothing yet (pending modules; 7.06 module may be stale after an md edit: `npm run lessons:modules`). |
So 12 of 18 done; 6 Grade 7 nodes left (3 need only screens, 3 need everything). Grade 7 lags; do it first on resume.

## What children see
`frontend/public/player-data/index.json` is only rewritten when the whole export succeeds, and the export currently stops at WHL-7.01 (before it can write the index). So the recommender still offers only the 6 gold lessons. Bundles for the 12 new nodes exist in `frontend/public/player-data/` but are not in the index. Do not commit or ship the index until Stiano has reviewed the nodes.

## Helper findings to know
- Export needs at least 30 distinct fresh questions per band. POW-9.01 standard band has only 32 (small margin); widen ranges if it breaks.
- `text` answers are exact and case-sensitive. WHL-7.02 (words) and WHL-7.06 (even/odd) should use numeric or digit answers.
- Helpers edited lesson md files (added mistakes m5-m7 to FRAC-8.01 and FRAC-8.02, reworded m4 and added m5 in INT-8.02, widened m1/m2 in INT-9.04, added "Imagine", changed POW-9.03 We do 3). Stiano should skim the diffs (`git diff backend/concept-brain/lessons`).
- None of the INT-9 screens files has a letters example; INT-9.03 has one fraction-bar question written "(-24)/4" (check how the player draws it).
- INT-9.01 has no mixed-sign counters screen (counters handle one sign).
- The auto-mode safety check refused restarting stopped helpers twice and starting new ones until Stiano answered in the thread. Ask Stiano in the thread before restarting helpers after a pause.

## Next steps (when Stiano says resume)
1. Finish WHL-7.01 to 7.06 (two helpers, as briefed): screens for 7.01, 7.04, 7.05; everything for 7.02, 7.03, 7.06.
2. Run once, from backend/: `npm run lessons:validate`, `npm run questions:validate`, `npm run brain:validate`, `npm run player:export`, `node --test test/*.test.js`.
3. Make a one-page review sheet per round (screens text and the 13 questions with answers) and let Stiano read it and play one node in three.
4. Commit round 1 on feat/pilot-round-1 (message names the nodes, no "claude").
5. Round 2 (plan section 3): WHL-7.07 to 7.12; FRAC-8.03, DEC-8.01 to 8.05; POW-9.05 to 9.10.

## Open choices for Stiano
- Choice 2 (still open, nothing changed): recommender stops at the first gap ("more lessons are coming") instead of skipping ahead to a gold node. Recommended for children only.
- Choices 3 and 4 taken as my recommendations (review sheet plus one node in three; large nodes built in plain typed form and flagged).
Usage: remind Stiano to check Settings > Usage before and after each round.
