# Remove the "How sure are you?" question (23 Dec 2026, branch fix/remove-confidence-question)

Grade 7-9 lesson player: the first You do check answer now goes straight to the result.

| File | What changed | Why |
|---|---|---|
| `frontend/src/pages/learner/player/useLessonPlayer.ts` | Removed the confidence state fields, `submitConfidence` and the stars option. Every check answer calls `finishYouDo` at once. `confidence_stars` is always sent as null. | The question is gone; the saved record shape stays the same. |
| `frontend/src/components/learner/lessonplayer/LessonPlayer.tsx` | Removed the question screen and the unused `Star` import. | Same. |
| `frontend/src/components/learner/lessonplayer/player.css` | Two comments no longer mention confidence. No rules removed. | `.tl-opt`, `.tl-ask` and `.tl-askopts` are still used. |

Saved progress from the old question screen: the old fields are ignored and the learner lands on the You do question to answer it again.

Checked: build and type check pass. Played RATIO-8.05 at 360, 390, 768 and 1280 wide with a right answer, a wrong answer, and progress saved on the removed question. The result shows straight away each time, nothing overflows, and the saved record goes out with `confidence_stars: null`. The database column and answers already saved are untouched.
