# Plan: step-by-step screens for the 58 one-page lessons (Grades 7 to 9)

Source: finding 1 in the "Grades 7 to 9: what I saw by eye" report. 82 lessons, 24 already have step-by-step screens (iDoScreens), 58 teach with one page of text.

## What exists
- 24 done (G7 9, G8 7, G9 8): WHL-7.01 to 7.06, WHL-7.15, DEC-7.03, FRAC-7.02, FRAC-8.01, FRAC-8.02, INT-8.01 to 8.04, RATIO-8.05, INT-9.01 to 9.04, POW-9.01 to POW-9.04.
- Text-only (58): everything else. 47 carry the "Example A (plain)" page; the other 11 (DEC-7.01, 7.02, 7.04, 7.05, POW-8.01, 8.02, WHL-7.16 and others) still need to be confirmed one by one.
- Screens file shape: backend/concept-brain/gold-lessons/UNDERSTAND-FIRST-SCREENS.md. Typical lesson is 11 to 17 screens (163 lines for WHL-7.01).
- Authoring brief to reuse: handover/deepseek-pilot-lessons-prompt.md. Teaching style: handover/player-test/understand-first-storyboard.md.
- Build: `cd backend && npm run player:export` writes frontend/public/player-data. Missing screens only warn. Validators: validateBundle and validateTileLesson in export-player.js.

## Proposed way
1. Do not write 58 lessons by hand in this thread. Write one DeepSeek prompt file per topic group (about 6 lessons each, about 10 files), tight file scope: only lessons/<ID>.screens.json.
2. Order by learners hit most: Grade 7 first (23 lessons: FRAC-7.01, 7.03 to 7.12, WHL-7.07 to 7.14, POW-7.01 to 7.04), then Grade 8 (14), then Grade 9 (9) and the recap lessons.
3. Stiano runs each file in DeepSeek. This thread reviews every returned screens file against the storyboard rules (one idea per screen, instruction on each task screen, checks must be answered, wrong-answer "why" lines, no builder notes), runs the export and validators, looks at screenshots of 3 screens per lesson at 390 px, then commits.
4. Checks use the shuffled order already shipped, so each check needs 3 plausible choices with a why line.
5. Pilot first: 2 lessons (one fractions, one powers) so Stiano can see the result before the other 56 are generated.

## Open questions for Stiano
- Pilot lessons: OK to start with FRAC-7.03 and POW-7.01?
- Is an old text page kept as a "recap" at the end, or removed once the screens exist?
