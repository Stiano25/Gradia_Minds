# Answer marking fix (23 Dec 2026)

Branch `fix/answer-marking`, from `feat/app-redesign-review`.

- `frontend/src/pages/learner/player/marking.ts`: list and ratio answers may be separated by "and", ",", ":", "to" or a space, in typed answers and listed mistakes. Order still counts. Typing only some of the right numbers gets a "type all of them" nudge instead of "wrong". Why: "2:1" was marked wrong for "2 and 1".
- `backend/test/marker-slips.test.js`: tests for the above.

Not changed: question wording, unit chips, layout (waiting for a decision).
The database lesson marker (`backend/learner/services/lessonChooserLogic.js`) still compares exact text; it was not part of this fix.
