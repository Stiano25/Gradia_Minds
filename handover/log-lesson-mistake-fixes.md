# Lesson mistake fixes, 22 Dec 2026 (branch fix/lesson-mistakes)

Shared code changed:
- backend/question-generation/templates/RATIO-8.07.js: the tablet battery question takes the percentage from the old value; answers and wrong answers to 1 decimal place where not whole (new helper batteryPart).
- backend/question-generation/templates/FRAC-7.07.js: milk jug (b) accepts the whole number; worked line names the top of an improper fraction.
- Ten lesson screens in backend/concept-brain/lessons/*.screens.json.
- Pools and frontend/public/player-data re-exported. No database, API or schema change.

Shared player (separate commit, can be reverted alone):
- frontend/src/components/learner/lessonplayer/IDoScreens.tsx: a check screen with nothing else on its card now shows its instruction there as the question (149 screens, 46 lessons); the sheet says "Tap your answer". After a right answer on a phone, a rule card takes the question's place, as screens with a question already do (31 screens). On the 4 "read carefully" screens the reminder now says "Read the question again".
- frontend/src/components/learner/lessonplayer/player.css: size of that question; a little more room under an explainer, above the button.
