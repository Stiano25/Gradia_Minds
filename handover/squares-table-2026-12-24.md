# Squares and square roots from tables (POW-8.01): the printed table is now shown

Branch `fix/squares-table`, from `feat/app-redesign-review`. Approved by Stiano on 24 Dec.

## What changed and why
The lesson asked learners to "use tables" and never showed one.
- `backend/question-generation/lib/tables.js` (new): builds a small piece of the table from the same functions that mark the answers.
- `templates/POW-8.01.js`, `export-player.js`: every practice part that needs a lookup carries its piece. "Hence", cost and ratio parts carry none.
- `POW-8.01.screens.json`: teaches reading with 2.56² first; teaches the two root tables before practice; the 4.37 question is reworded.
- `POW-8.01.md`: "add column is the fourth" removed (no question here uses a 4th digit; teach it in a lesson that does).
- `TableCutout.tsx` (new), `IDoScreens.tsx`, `QuestionPaper.tsx`, `LessonPlayer.tsx`, `player.css`, `types.ts`: draw it.
- `POW-8.01.json`: re-exported. Answers and accepted forms are unchanged.

## Open
- The layout is not verified against a printed KNEC table. A photo of the squares and square-root pages would settle it.

## Review fixes (same day)
- A right answer in practice now shows every step to the answer (`whyRight`, from the template).
- Step-by-step breakdowns for this lesson use columns 0 to 9 and show the table (`breakdowns/POW-8.01.js`, `ShowMeBreakdown.tsx`, `breakdowns.ts`). Other lessons' breakdowns are unchanged.
- With a table on the card, an answered earlier part shows as its answer only, so long questions stay at 17px on a small phone.
