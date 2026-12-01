# Gold lessons: the six pilot families (28 Nov 2026)

One lesson per pilot family, drafted by AI for Stiano to fix. They are the templates the other lessons are generated from. Everything follows handover/decision-g9-11-node-generation.md (I do, You do check typed, We do, rounds of 5, step boxes, mistake map).

| Family | Node | File |
|---|---|---|
| Whole numbers and factors | WHL-7.15 LCM by the factor method | WHL-7.15.md |
| Fractions | FRAC-7.02 Add fractions and mixed numbers | FRAC-7.02.md |
| Decimals | DEC-7.03 Multiply a decimal by a decimal | DEC-7.03.md |
| Integers | INT-9.02 Multiply integers | INT-9.02.md |
| Powers and roots | POW-9.04 Multiply same base, add indices | POW-9.04.md |
| Ratio, rates, proportion, percentages | RATIO-8.05 Divide a quantity in a given ratio | RATIO-8.05.md |

## Decisions (one line each, with why)
1. "Six lesson families" = the six pilot families in the pilot-scope decision. Why: that is what Monday's pilot needs.
2. Each representative node is mid-ladder, has a family seed mistake and hard prerequisites, and can serve as a pattern for its neighbours. Why: a gold lesson is a template, not just an example. Reasons are at the top of each file.
3. Every step gets an ID (`NODE/s1`). Why: the mistake map, the "which step failed" feedback and step-down all point to a step, and BKT can record it.
4. Every lesson has a crossed-out common mistake in I do with a one-line margin note. Why: the decision file's idea, and it shows the mistake before the learner makes it.
5. Each I do has two examples: A plain and clear; B one layer harder (mixed numbers, letters, three numbers, a word question). Why: two examples teach the step chain and then stretch it.
6. The You do check is a single typed question whose wrong answers can be identified from the numbers by code. Why: typed answers avoid lucky guesses, and the mistake map must work without AI.
7. Each lesson lists 2-3 re-teach options and says which mistake picks which. Why: the decision file says re-teach is chosen by the mistake map.
8. Practice is described by one example per band only. Why: question generation is the next step and is not started here.
9. Word-question colour marks appear in the two lessons where words carry the maths (DEC-7.03 B, RATIO-8.05 A). Why: they are introduced where the method is needed; plain-number nodes do not get forced word questions.
10. Handwriting reveal: each numbered line is one reveal; margin notes are the "crossed-out" moments. Why: matches level 1 of the handwriting decision, and pen-stroke animation stays a later experiment.
11. Each file ends with "For the generator" (what to copy, what to change per node). Why: that is the instruction for the other ~72 lessons.
12. Contexts are listed per node (Kenya-ambitious, world, future); real prices must come from a checked fact table or be marked "imagine". Why: the context rule in the decision file.

## Open questions for Stiano
1. Handwriting-style font and the minus, superscript and fraction symbols: not tested yet. Typed answers need a minus key and a ^ key (INT-9.02, POW-9.04).
2. RATIO-8.05 needs two typed boxes for one question. Acceptable for the first player?
3. FRAC-7.02: teach "multiply the bottoms" as a fallback, or LCM only?
4. Names greyed as "Not useful" (Akinyi, Baraka) even though names label who gets what: right?
5. POW-9.04 p¹² feedback avoids mentioning (a³)² until POW-9.06. Agree?
6. Diagram templates named in the lessons that do not exist yet: primeVenn, fractionBars, decimalGrid, numberLineJumps, powerChain, barModel.
7. Pilot children start at the first node of their grade, so none of these mid-ladder nodes may be seen on day one for Grade 7 learners (WHL-7.15, FRAC-7.02, DEC-7.03 are Grade 7; INT-9.02 and POW-9.04 are Grade 9; RATIO-8.05 is Grade 8). Fine for the template, flag for the player.

Arithmetic in every worked example, check question and band illustration was checked with a script; the numbers are correct.

## Understand-first I do (28 Nov 2026)
Each gold lesson now also has `<NODE>.screens.json` (the I do as one-idea screens with Next, taps and checks). Format and rules for the generator: UNDERSTAND-FIRST-SCREENS.md. The older I do text above stays as the plain outline and as the fallback when no screens file exists.
