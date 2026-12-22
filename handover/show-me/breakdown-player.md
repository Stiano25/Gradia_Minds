# "Show me" breakdown: the player side

Replaces the step replay. Data format: `breakdown-format.md`. Design: finishing moments round 3 (`c8.js`).

## New files (`frontend/src/components/learner/lessonplayer/`)

- `breakdowns.ts`: types, cached fetch of `/player-data/breakdowns/<NODE>.json`, which button a round calls for.
- `ShowMeBreakdown.tsx`: the screens, the tap phrases, bars, worked lines and the number line.

## Shared files changed

| File | What | Why |
|---|---|---|
| `lessonplayer/LessonPlayer.tsx` | Replay state and block swapped for the breakdown; `replaySteps` became `showMe` | One button, shown only when its breakdown exists |
| `celebrations/RoundMoments.tsx` | `replaySteps` became `showMe`; `onShowMe` takes no step | The button can be a question, a step or "again" |
| `pages/learner/player/useLessonPlayer.ts` | Round log entries also keep `qid`, `nodeId`, `stepIdx` (all optional) | To find the question's breakdown and the slipped step |
| `lessonplayer/player.css` | `.tl-replay-*` removed, `.tl-bd-*` added | The new screens |
| `lessonplayer/useAutoFit.ts` | Turns the size transition off while it measures | With reduced motion it measured the old size, so every second screen came out shrunk |
| `backend/test/playerData.test.js` | Skips folders in `player-data` | The new `breakdowns/` folder broke it |
| `backend/package.json` | `breakdowns:build`, `breakdowns:check` | Write and check the breakdowns |
| `lessonplayer/ShowMeReplay.tsx`, `pages/learner/player/replay.ts` | Deleted | Replaced |

## Button rules

- One miss: "Show me question N", if that question id is in its lesson's file.
- 0 or 1 right: "Show me again", if the file exists.
- 2 or 3 misses with one step failing most: "Show me step k", if the file exists.
- Otherwise no button. A perfect round has none.
- With a step back on screen, a step button is dropped when it names a different step from the chat.

Nothing inside a breakdown calls the backend, saves an answer or changes progress.
The step labels in `screens.json` are left as they were.

## Keeping breakdowns right when questions change

Run `npm run breakdowns:build` then `npm run breakdowns:check` in `backend/` after any change to question data.
`fix/lesson-mistakes` and `fix/deeper-lesson-check` are merged into this branch and the three lessons are rebuilt against them. Until they are rebuilt then the player compares the
stored answer and hides the button for a question whose answer changed.

## Done so far

RATIO-8.05 (180 questions), FRAC-8.03 (167), INT-8.03 (183). The other 79 lessons have no file, so no button: see `handoff-other-79-lessons.md`.
