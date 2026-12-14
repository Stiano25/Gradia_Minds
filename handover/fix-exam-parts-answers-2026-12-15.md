# Multi-part exam questions no longer give away earlier answers (15 Dec 2026)

Branch `fix/exam-parts-own-answers`. No database, auth, payment or deployment changes. Some of these files were first written by Frank.

Before: part (b) printed part (a)'s answer. Now: (a) is asked, then (b). On (b) the learner sees "Your answer: X" (typed, if right) or "Answer: Y" (if it was revealed).

| File | What changed | Why |
|---|---|---|
| backend/question-generation/export-player.js | Prompts hold only shared context and this part. Parts carry `group`, `part`, `parts`, `stem`, `earlier`. Parts left out of a band go in `partners`. New checks. | No answer in a prompt; a later part always has its earlier parts |
| templates/WHL-7.07.js, pools/WHL-7.07.json | "bigger than 47" is now "bigger than your answer to (a)" | The wording stated (a)'s answer |
| frontend/public/player-data/*.json | Regenerated | |
| player/parts.ts (new) | Builds the on-screen text; question picking (moved from the hook); keeps parts together | |
| player/useLessonPlayer.ts | Asks the next part straight after; remembers typed answers; resume stores band with id | Ids repeat across bands |
| player/LessonPlayer.tsx, types.ts | Show the composed text; new fields | |
| player/resumeStore.ts | Resume version 3 to 4 | Old half-saved lessons start again instead of landing on a lone (b) |
| playerData.test.js, playerData.check.mjs, check-worked-steps.mjs, parts.check.mjs (new) | Tests for the above | |

Round of 5: each part counts as one. A question is only picked if all its parts fit in the lesson slots left; review and "new topic" questions move after it. Those two slots only take one-part questions.

## Left as they are (decide)
- DEC-8.06 paper stack (c): "You may use 7.2 x 4.1 = 29.52" shows the number parts of (a) and (b). Seen only after both.
- POW-9.06 (c), RATIO-8.08 sugar and farm (c): some draws use a number equal to an earlier answer.
- WHL-7.15 (b): "27 and 36" where (a)'s answer is 36.

## Checks
`npm test` 677 pass, `questions:validate` 0 errors, `tsc` and build clean, all `player/*.check.mjs` and `check-worked-steps.mjs` pass.

## Not seen on screen
Nothing was tried in a browser, including the 360x640 fit.

## Browser test (15 Dec)
Test Learner G9, 360x640, localhost. POW-9.04: (a) asked alone, (b) shows "Your answer" when right and "Answer" after two misses; reload mid-(b) resumes. RATIO-9.03 longest three-part question (c) fits with the keypad. (The (c) screen was reached by editing the saved resume state.)
Seen, not changed: "2^n" shows with a raw ^ in POW-9.04 (b).
