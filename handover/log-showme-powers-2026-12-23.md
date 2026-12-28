# Show me, powers lessons: changes to shared code and data

## Step tags changed (2026-12-23)

Only what is recorded from now on changes. Saved answers were not touched.
Both are "used the area where a length was asked for": the learner gave the number under the root back as the answer.

| Mistake | Old step | New step |
|---|---|---|
| POW-7.04/m6 | POW-7.04/s4 (Check by squaring) | POW-7.04/s1 (Read the root sign) |
| POW-7.05/m10 | POW-7.05/s4 (Check by squaring) | POW-7.05/s1 (Read the root sign) |

Files: `backend/question-generation/templates/POW-7.04.js`, `POW-7.05.js` (the `step` of that one mistake), and the
rebuilt `frontend/public/player-data/POW-7.04.json`, `POW-7.05.json` (only `failingStep` and `stepId` differ).
To undo: put `S(4)` back in those two lines and run `npm run player:export -- POW-7.04 POW-7.05` in `backend/`.

## Other shared code changed

- `backend/question-generation/breakdowns-check.js`: a note saying a zero goes in front is rejected unless the screen
  shows one added (test with a corrupted copy in `backend/test/breakdowns-check.test.js`).
- `frontend/src/pages/learner/player/prettyPowers.ts`: numbers of four or more digits are shown with a comma (13,824)
  on every lesson and the parent home. Display only. Bare years (1900 to 2099) are left as written.
- Show me screens can carry their own `name`, used on the step chip and at round done. The recorded step is unchanged.
