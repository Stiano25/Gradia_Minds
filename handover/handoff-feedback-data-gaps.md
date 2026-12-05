# Handoff: feedback data gaps (items 4-6), 5 Dec 2026

Branch: `feat/feedback-data-gaps` (off feat/answer-states). Last commit: 2289ffa. No PR yet.

## Done
- Resume (same phone): `player/resumeStore.ts`; home card (`homeData.ts`, `QuestNextCard.tsx`) reads the saved step for node lessons.
- So close: `marking.ts` closeSlip (sign, rounding, places); `useLessonPlayer.ts` round phase only; recorded as result `close` + `slip`; backend `answerRecordLogic.js`, mastery counts close as a miss. Migration `backend/database/migration_answer_close.sql` already run by Stiano on hosted Supabase.
- Rounding data (`round`, `exact`) only on WHL-7.03 so far (engine.js, export-player.js pass it through).
- Why-lines: step `why` column in the 6 gold lessons (Step boxes table, 4th column), exporter validates; per-question `whys` (number-filled) on all 6 pilot nodes via templates; player shows them on right answers (rounds, We do, You do check). Step is picked from the question's wrong-answer steps, spread by question id.
- DeepSeek prompts used: `handover/deepseek-why-lines-prompt.md`, `handover/deepseek-why-numbers-prompt.md`.

## Remaining (Stiano's order of value)
1. Click through resume, a so-close answer and a why-line in the browser (never tested on screen).
2. Rounding data for DEC-7.02/7.03/7.05/8.04/8.05 templates.
3. So close in You do check and We do/Practise (only rounds today).
4. Resume phase B (other phone): nodeRecommenderService fills `step` from saved answers.
5. Database lessons (DatabaseLessonPlayer.tsx, Frank-committed): resume step, Start again, step results. Needs Stiano's go; log changes in a handover note.
6. Reports for `close` (parent report, analysis).
7. Star discs show close.
8. Why-lines for more lessons (each batch checked by Stiano).
9. PR (needs Stiano's OK).
10. Stray deleted line in `frontend/src/styles/learner-pages.css` (not ours, uncommitted).

## Gotchas
- `npm run player:export` rewrites ~18 other player-data files (`why: null`) and FRAC-8.02; restore those with `git checkout -- <file>` and keep only the nodes you meant to change.
- Editing files with python on Windows: use raw strings, an earlier `\b` became a backspace character.
