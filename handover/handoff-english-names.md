# English names in word stories (done on branch fix/english-names)

Rule (Stiano): stories use English names, not local names (tribalism claims, no experts to pick names yet). Allowed list: Grace, Mary, Ruth, Sarah, Esther, Faith, Anna (girls); David, Peter, Daniel, James, John, Joseph, Samuel (boys). Gender of the old name is kept so "he/she" still fits.

Changed (shared code, logged per project rules):
- backend/question-generation/templates/*.js: name lists and fixed names swapped. Same list length, so seeds, numbers and answers are unchanged.
- backend/concept-brain/lessons/*.md, *.screens.json and gold-lessons/*: names swapped, one mapping per node so a lesson and its screens agree.
- FORMAT.md line 22: "Kenyan names" -> English names.
- pools/*.json and frontend/public/player-data/*.json regenerated with questions:build and player:export.
Check: questions:validate 0 errors; node --test test/questionGeneration.test.js 6/6 pass.

NOT changed (needs a decision or is another system): the "Imagine" openings (waiting on Stiano: every story, or only where it has a job); question-generation README rule 7; samples/ lessons; backend/engine/planner.js and frontend storyContent.ts (older story engine, still says Kenyan names); handover/ docs and mockups.
