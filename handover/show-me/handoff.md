# "Show me" handoff (22 Dec 2026), branch feat/show-me-step-labels

Not merged. Stiano chose the full approved breakdown (app-concepts/finishing-moments/round3/showme-*.png),
so the replay on this branch is the simpler version and is being replaced by the new thread. The labels stay.
The branch includes feat/app-redesign-review up to 1d51b7f.

## Labels
In `backend/concept-brain/{gold-lessons,lessons}/<NODE>.screens.json`, on each `iDoScreens` entry:
- `steps: ["s3"]`: the screen's own step. A screen gets it only if the learner sees or does that step on it.
- `stepsInExample: ["s3"]`: fallback. A worked example shows the step on its own button.
Whole-method screens, "work out X" final-answer checks, rule screens and mistake screens carry none.
Step ids are the `sN` of the lesson .md "Step boxes" table. The exporter passes both fields through:
run `npm run player:export` in backend/ after editing.

## Check
`node backend/question-generation/check-step-labels.js` reads frontend/public/player-data, prints
coverage and steps with no screen, and fails on a label that is not a step of the lesson
(also `backend/test/stepLabels.test.js`). Now: 65 of 82 lessons covered for every step, 21 steps
with none (steps-without-screen.txt).

## Replay on the branch
- pages/learner/player/replay.ts: `replayScreens(node, stepNo)` = lesson question, then `steps` screens,
  else `stepsInExample` screens. Empty means no button.
- components/learner/lessonplayer/ShowMeReplay.tsx, `replay` prop on IDoScreens.tsx (no review log).
- LessonPlayer.tsx holds the replay step in memory only; nothing is saved as an answer or progress.
- celebrations/RoundMoments.tsx: `replaySteps` in the data, `onShowMe(stepNo)`, SHOW_ME_BUILT removed.
- "Show me question N" is not built.

## Checked and not checked
Build passes. Round done (chat) and replay rendered at 360, 390, 768 and 1280x640 on RATIO-8.05 with a
mocked API; nothing new was saved during a replay. Not rendered: Show me on the voice note, story and
step-back screens. Not run: the replay on a `stepsInExample` lesson.

Lesson content errors (not fixed, waiting on Stiano): content-errors.md.
