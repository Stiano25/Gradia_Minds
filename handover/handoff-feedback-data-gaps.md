# Handoff: feedback data gaps (items 4-6), 5 Dec 2026

Branch: `feat/feedback-data-gaps` (off feat/answer-states). Last commit: 2289ffa. No PR yet.

## Done
- Resume (same phone): `player/resumeStore.ts`; home card (`homeData.ts`, `QuestNextCard.tsx`) reads the saved step for node lessons.
- So close: `marking.ts` closeSlip (sign, rounding, places); `useLessonPlayer.ts` round phase only; recorded as result `close` + `slip`; backend `answerRecordLogic.js`, mastery counts close as a miss. Migration `backend/database/migration_answer_close.sql` already run by Stiano on hosted Supabase.
- Rounding data (`round`, `exact`) only on WHL-7.03 so far (engine.js, export-player.js pass it through).
- Why-lines: step `why` column in the 6 gold lessons (Step boxes table, 4th column), exporter validates; per-question `whys` (number-filled) on all 6 pilot nodes via templates; player shows them on right answers (rounds, We do, You do check). Step is picked from the question's wrong-answer steps, spread by question id.
- DeepSeek prompts used: `handover/deepseek-why-lines-prompt.md`, `handover/deepseek-why-numbers-prompt.md`.

## Remaining (Stiano's order of value; each: why, then what changes)
1. Click through in the browser. Why: nothing seen on screen yet. Changes: none unless a bug shows.
2. Rounding data for DEC-7.02/7.03/7.05/8.04/8.05. Why: "round 3.46 to 1 dp, typed 3.4" is the commonest slip and shows plain wrong today. Changes: add `round` + `exact` to those templates' parts, rebuild pools and player-data.
3. So close in You do check and We do/Practise (rounds only today). Why: first typed answers happen there. Changes: use `res.close` in useLessonPlayer.ts there and record `close`.
4. Resume phase B (other phone). Why: a learner who switches phones sees "start". Changes: nodeRecommenderService fills `step` from saved answers; no schema change.
5. Database lessons (DatabaseLessonPlayer.tsx + its lesson route, Frank-committed): resume step, Start again, step results. **Stiano has NOT given the go; ask him first.** If he does: log every change in a handover note for Frank.
6. Reports for `close`. Why: Stiano wants slips analysable and nothing shows them. Changes: parent report + analysis add a slips count by type (nodeParentReportLogic.js, masteryService select list needs `slip`).
7. Star discs show close. Why: discs show only right/wrong. Changes: round `marks` gain a 'close' value; Celebrations draws it.
8. Why-lines for more lessons. Why: only 6 pilot lessons have them. Changes: why column + number-filled lines per lesson batch; Stiano checks each batch (prompt files above).
9. PR. Needs Stiano's OK. Branch above.
10. Stray deleted line in `frontend/src/styles/learner-pages.css` (not ours, uncommitted). Restore or commit once safe.

## Gotchas
- `npm run player:export` rewrites ~18 other player-data files (`why: null`) and FRAC-8.02; restore those with `git checkout -- <file>` and keep only the nodes you meant to change.
- Editing files with python on Windows: use raw strings, an earlier `\b` became a backspace character.
