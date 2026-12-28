# App redesign review fixes, 22 Dec 2026 (branch feat/app-redesign-review)

| File | What changed | Why |
|---|---|---|
| `frontend/src/pages/learner/player/oneLine.ts` (new) | Keeps a ratio, and a number with its unit, on one line. A ratio over 20 characters may break after a colon. | "36 / : 504" split on phones |
| `.../lessonplayer/QuestionPaper.tsx` | Uses it on the question card | same |
| `.../celebrations/RoundMoments.tsx` | Uses the shared version; "Back to lessons" whenever "Show me" is hidden; step counts hidden when a miss has no known step | no way out; "5 of 5" shown after a miss |
| `.../celebrations/questionName.ts`, `LessonPlayer.tsx` | Two questions of a round no longer get the same name | two "The 900 g question" |
| `.../celebrations/finishing.css` | Short phones (under 700px tall): smaller avatar, gaps, buttons and pencil card on round done | text and buttons cut off at 360x640 |
| `frontend/src/styles/learner-home.css` | No 80px gap under the home on laptops | left from the phone bottom bar |
| `.../player/firstMissLead.ts` | "Work it out again and check each line." | banned filler phrase |

Checked: `npm run build` passes; round done and question card rendered with mock data at 360x640, 390x844, 768x1024, 1280x640. Home: bottom padding measured (24px at 1280), rendered only in its no-lesson state.
