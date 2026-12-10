# Trailing zero kept in rounded answers (DEC-8.04, DEC-8.05)

Why: 12.697 to 2 d.p. is 12.70. The lesson says to keep the zero, and the shown answer was 12.7.

Shared code changed (logged as required):
- `backend/question-generation/lib/answers.js`: new `padDp(str, dp)` pads a decimal to dp places.
- `backend/question-generation/lib/engine.js`: a part may carry `dp`, a distractor may carry `dp`; answer and distractor display are padded to it. Parts without `dp` behave as before.
- `backend/question-generation/validate.js`: the display check compares against the padded form.

Nodes using it: DEC-8.04 and DEC-8.05 only (answer, "Hence" times parts, and distractors carry dp). Answer values and checking are unchanged: typing 12.7 or 12.70 both mark correct (accepted forms list both).
Why lines now read 12.70 too (e.g. "12.69 went up to 12.70").
Rule for later DEC / ratio / money batches: pad rounded answers and why lines to the stated decimal places by setting `dp`.
