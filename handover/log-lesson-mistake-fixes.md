# Lesson mistake fixes, 22 Dec 2026 (branch fix/lesson-mistakes)

Shared code changed:
- backend/question-generation/templates/RATIO-8.07.js: the tablet battery question takes the percentage from the old value; answers and wrong answers to 1 decimal place where not whole (new helper batteryPart).
- backend/question-generation/templates/FRAC-7.07.js: milk jug (b) accepts the whole number; worked line names the top of an improper fraction.
- Ten lesson screens in backend/concept-brain/lessons/*.screens.json.
- Pools and frontend/public/player-data re-exported. No database, API or schema change.
