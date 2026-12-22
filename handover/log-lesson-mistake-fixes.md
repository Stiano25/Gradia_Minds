# Lesson mistake fixes, 22 Dec 2026 (branch fix/lesson-mistakes)

Shared code changed:
- backend/question-generation/templates/RATIO-8.07.js: the tablet battery question takes the percentage from the old value; answers and wrong answers to 1 decimal place where not whole (new helper batteryPart).
- backend/question-generation/templates/FRAC-7.07.js: milk jug (b) accepts the whole number; worked line names the top of an improper fraction.
- Ten lesson screens in backend/concept-brain/lessons/*.screens.json.
- Pools and frontend/public/player-data re-exported. No database, API or schema change.

Shared player (separate commit, can be reverted alone):
- frontend/src/components/learner/lessonplayer/IDoScreens.tsx: a check screen with nothing else on its card now shows its instruction there as the question (149 screens, 46 lessons); the sheet says "Tap your answer". After a right answer on a phone, a rule card takes the question's place, as screens with a question already do (31 screens). On the 4 "read carefully" screens the reminder now says "Read the question again".
- frontend/src/components/learner/lessonplayer/player.css: size of that question; a little more room under an explainer, above the button.

Second round of question fixes (approved 22 Dec):
- FRAC-7.11, FRAC-8.03: questions about full shifts, trips, pieces, plots and cups now store the whole number (new mistake m5 with its feedback). Roll of wire is now 4 to 9 metres and more, so the number of full pieces varies.
- POW-7.01, DEC-7.01: "difference" wording instead of "how much bigger".
- RATIO-R.01, WHL-7.16, DEC-7.04: wording made to read one way.
- FRAC-7.07: worked steps for improper and mixed numbers.
- Side effect: because the generator draws numbers in sequence, other questions in FRAC-7.11 and FRAC-8.03 also got new numbers. Same templates and checks.

Fraction spacing (shared player, its own commit, 22 Dec):
- frontend/src/components/learner/lessonplayer/tile.css: stacked fractions had a negative top and bottom margin, so they ran into the lines around them. They now take their own height. Affects every screen that shows a fraction.
- frontend/src/components/learner/lessonplayer/IDoScreens.tsx: text on answer and step buttons is wrapped in one element, so the spaces around a fraction are kept.
- frontend/src/components/learner/lessonplayer/useAutoFit.ts: the small-phone shrink no longer accepts a 1px overflow, which had left one screen scrolling by 1px.
