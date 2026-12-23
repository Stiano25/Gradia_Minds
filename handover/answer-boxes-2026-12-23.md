# Answer boxes and typing instructions (23 Dec 2026)

Branch `fix/answer-marking` (has `fix/buttons-and-overlaps` e0736c53 merged in).

- `answerBoxes.ts` (new, with `answerBoxes.check.mjs`): ratio answers and named shares get one box per number. The answer is still saved as one string ("24 and 18"), so marking, records, the parent page and the database are unchanged.
- `AnswerInput.tsx`, `Keypad.tsx`, `useKeyboard.ts`, `player.css`: the boxes and the Next step.
- `LessonPlayer.tsx`, `ShowMeBreakdown.tsx`, `breakdowns.ts`: display-only wording (typing instructions dropped; "Leave out the units" dropped where unit buttons show).
- `useLessonPlayer.ts`: a right number with no unit picked now asks for the unit (before: accepted with a reminder).

Still saying "and": the earlier-part "Your answer:" line (`parts.ts`), and the round-done "You wrote" (`RoundMoments.tsx`).
