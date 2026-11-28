# Lesson generation: decisions log (28 Nov 2026)
Each line: decision, why.

1. Scope = every node of the six pilot families except the six gold ones: 76 lessons (WHL 15, FRAC 14, DEC 12, INT 7, POW 16, RATIO 12). Includes the grade-6 refreshers DEC-R.01 and RATIO-R.01 and the unchecked Powers 9.07 to 9.10. Why: the pilot needs a lesson for every node a child can reach; refreshers are real nodes with bands; unchecked nodes keep their sourceCheck tag.
2. Lessons live in backend/concept-brain/lessons/<NODE>.md, flat, one format (FORMAT.md). Why: one place, easy to diff and sample.
3. Every lesson carries a "Checked sums" block that a script evaluates with exact rational arithmetic (lessons/lib/sums.js). Why: "arithmetic checked by script". Wrong answers in the mistake map are in the block too, so each is proven different from the right answer.
4. Mistake rows get IDs NODE/m1.. and step IDs NODE/s1.. like the gold lessons. Why: the question step ties distractors to these.
5. Template modules for non-gold nodes are generated from the lesson (build-modules.js) with `pending: true`, `templates: []`, step boxes and mistake map. Why: the question pools are extended next; the step boxes and mistake map are already there. A --check mode keeps module and lesson in sync.
6. Gold-text step check relaxed: for pending modules the validator checks the steps against the node's own lesson file instead of gold text; pending modules have no pool. Why: handoff decision.
7. Families are batched in order WHL, FRAC, DEC, INT, POW, RATIO; each batch has a 3-lesson sample sheet in lessons/samples/ (copied to handover/lesson-batches/). Why: Stiano samples each batch.
8. Reveals that point to a sibling or Grade 1-6 root are kept (validator warns only), as in the gold lessons and question-generation decision 16.
9. Recurring decimals are typed 0.(3); standard form 3.2 x 10^4 (x, × or * accepted). Why: needs a phone-friendly rule; flagged for Stiano in the DEC sample sheet.
10. Lesson names the diagram templates it wants (factorRainbow, nestedSets, testGates, altSumStrip, factorTree, primeVenn, fractionBars...). None exist yet. Why: same as gold open question 6.
11. questionGeneration fresh-instances test now skips pending modules (no pool yet). Why: they have no templates.
12. Phone typing: the player gives on-screen keys for the recurring-dot bracket and "×10^", so learners type 0.(3) and 3.2×10^4 by tapping. Both "x" and "×" are accepted. Why: typing these on a phone keyboard is slow and error-prone (replaces the open question in decision 9).
13. Step boxes must be real steps of that node's method; generic padding (e.g. "check your answer is on the right side of the number" in a prime test) is not allowed. WHL-7.07/s4 and WHL-7.08/s4 were rewritten. Why: coordinator review.
14. INT, POW and RATIO batches written (35 lessons), including the Innodems-unchecked POW-9.07 to 9.10. Open: POW-8.01 assumes a four-figure table layout (check against the real Kenyan tables); RATIO-8.03 check answer is an ordered list of three ratios (the player must accept a row of answers).
