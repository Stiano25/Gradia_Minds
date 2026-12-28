# "Show me step N" (22 Dec 2026), branch feat/show-me-step-labels

Round done offers "Show me step N" + "Start round" when the miss matched step N and a screen teaches it.
Otherwise the buttons are as before ("Start round", "Back to lessons"). "Show me question N" is not built.
The approved breakdown screens (showme-*.png) are separate work; this replays the lesson's own screens.

## Labels
In `backend/concept-brain/**/<NODE>.screens.json`: `steps` (the screen's own step), `stepsInExample`
(fallback: a worked example shows the step on its own button). Final-answer "work out" checks and
whole-method screens carry none. Check: `node backend/question-generation/check-step-labels.js`
(65 of 82 lessons covered for every step; 21 steps have none, see steps-without-screen.txt).

## Shared code changed
- celebrations/RoundMoments.tsx: replaced the SHOW_ME_BUILT switch; onShowMe now takes the step number.
- lessonplayer/LessonPlayer.tsx: replay state (held in memory only), shows ShowMeReplay.
- lessonplayer/IDoScreens.tsx: `replay` prop (no review log, no screen counter).
- lessonplayer/player.css, player/types.ts: replay styles and the two fields. New: ShowMeReplay.tsx, player/replay.ts.

## Not rendered
The step-back round done, and the voice note and story variants, with the Show me button.
