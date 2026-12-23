# Small slips: what was built (22 Dec 2026)

Branch `fix/small-slips`, built from `fix/deeper-lesson-check` (3fd2589). Spec: the small-slips plan (sections 3 to 5).

## Listed mistakes and "So close!"

Decided by Stiano on 23 Dec: a sign, point, places or rounding slip stays "So close!" even when it is a listed mistake, so the learner knows what went wrong. `LISTED_MISTAKE_NEVER_CLOSE` in `frontend/src/pages/learner/player/marking.ts` is now `false`. Setting it to `true` names the listed mistake instead, and turns its validator check and test back on. Sum, digit-order and part-way results never include listed mistakes, because the export leaves them out.

## Files

| File | What changed and why |
|---|---|
| `backend/question-generation/lib/nearAnswers.js` (new) | Applies the guards and writes `nearOk` and `partials` for each practice question |
| `backend/question-generation/export-player.js` | Calls it |
| `frontend/public/player-data/*.json` | Re-exported. Only the two new fields differ; every question has the same number of copies as before |
| `.../player/marking.ts` | Order is now: right, other form, listed mistake, part of the way, close, unknown. New slips `sum` and `order` |
| `.../player/useLessonPlayer.ts` | Saves `point`, `sum`, `order` as plain `wrong`; blames a step only for the answer just typed; part-way message |
| `.../player/firstMissLead.ts` | "It looks like you..." |
| `.../lessonplayer/LessonPlayer.tsx` | "Compare each line with yours." after a second sum or digit-order slip |
| `backend/question-generation/validate.js` | Fails if a listed mistake is called close; `slipCoverage` checks listed first |
| `backend/test/marker-slips.test.js` | Tests for the above |

## Still open

- The database and `answerRecordLogic.js` still take only `sign`, `rounding`, `places`. Allowing `point`, `sum`, `order` needs the owner's OK; then remove the mapping in `recordTyped`.
- We do and You do questions have no `nearOk` or `partials`, as the plan says.
- The new messages have not been looked at in a browser (360, 390, 768, 1280).
