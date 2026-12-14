# English names in word stories (done on branch fix/english-names)

Rule (Stiano): stories use English names, not local names (tribalism claims, no experts to pick names yet). Allowed list: Grace, Mary, Ruth, Sarah, Esther, Faith, Anna (girls); David, Peter, Daniel, James, John, Joseph, Samuel (boys). Gender of the old name is kept so "he/she" still fits.

Changed (shared code, logged per project rules):
- backend/question-generation/templates/*.js: name lists and fixed names swapped. Same list length, so seeds, numbers and answers are unchanged.
- backend/concept-brain/lessons/*.md, *.screens.json and gold-lessons/*: names swapped, one mapping per node so a lesson and its screens agree.
- FORMAT.md line 22: "Kenyan names" -> English names.
- pools/*.json and frontend/public/player-data/*.json regenerated with questions:build and player:export.
Check: questions:validate 0 errors; node --test test/questionGeneration.test.js 6/6 pass.

NOT changed: samples/ lessons; backend/engine/planner.js and frontend storyContent.ts (older story engine, still says Kenyan names); handover/ docs and mockups.

Imagine rule (Stiano chose 'only where it has a job'): 80 openings removed, 37 kept (populations, budgets, attendances, prices, real-place temperatures, space and science scenes). README rule 7 updated.

## POW templates (branch fix/pow-imagine, based on feat/feedback-data-gaps 3f45338)
Same Imagine rule applied to POW-7.01 to 9.10: 65 openings removed, 7 kept (Mars habitat, robots and bacteria doubling, drop of milk with bacteria, dish of bacteria, grain of rice mass, computer chip width). POW stories have no local names. Pools and player data rebuilt; questions:validate 0 errors; question tests 6/6.
