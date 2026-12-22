# Small slips: what was built (22 Dec 2026)

Branch `fix/small-slips`, built from `fix/deeper-lesson-check` (3fd2589). Spec: the small-slips plan (sections 3 to 5).

## Switching the listed-mistake rule back

A listed method mistake is never "So close!", even for a sign or decimal point slip. The owner has not confirmed this yet.

To undo it, set `LISTED_MISTAKE_NEVER_CLOSE` to `false` in `frontend/src/pages/learner/player/marking.ts` (or revert the commit "Never call a listed method mistake So close, with one switch to undo it"). Listed sign, point, places and rounding slips are then "So close!" again, and the validator and tests that check the rule switch themselves off. Sum, digit-order and part-way results never include listed mistakes either way, because the export leaves them out.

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
