# Plan: which Grade 7-9 Maths lessons to build next for the pilot (2 Dec 2026)

Status: PLAN ONLY. No code changed. Uses the existing scripts (not the admin generator, which Frank builds after the pilot).
Read first: handover/decision-g9-11-node-generation.md, handover/admin-lesson-generator-plan.md (section 1: what a playable lesson needs), handover/player-test/understand-first-storyboard.md, backend/concept-brain/gold-lessons/UNDERSTAND-FIRST-SCREENS.md, backend/concept-brain/lessons/FORMAT.md.
All numbers below are counted from `backend/concept-brain/nodes.json`, `edges.json`, `lessons/` and `question-generation/templates/`. Effort figures are my estimates and have not been measured; batch 1 measures them (section 5).

## 1. Where we are
- The pilot content is the six families that make up the Numbers strand: Whole numbers (WHL), Fractions (FRAC), Decimals (DEC), Integers (INT), Powers and roots (POW), Ratio (RATIO). That is 80 nodes in Grades 7-9 plus 2 refresher nodes (DEC-R.01, RATIO-R.01) = 82 nodes.
- 6 are fully playable (the gold nodes): WHL-7.15, FRAC-7.02, DEC-7.03, RATIO-8.05, INT-9.02, POW-9.04.
- The other 76 have lesson text (`lessons/<NODE>.md`, status "generated draft") and a "pending" question module with step boxes and a mistake map but `templates: []`. They have no understand-first screens and no questions. The other 23 families (Algebra, Geometry, Data and so on, about 250 nodes) have no lesson text at all and are out of scope for this pilot.
- What one node still needs to become playable: (1) a review of the lesson text; (2) `lessons/<NODE>.screens.json` (without it the player falls back to the old watch-only I do, which breaks the understand-first decision); (3) a hand-written question template `templates/<NODE>.js` with 13 questions (4 easy, 5 standard, 4 exam); (4) `questions:build`, `questions:validate`, `player:export`.

## 2. How the recommender behaves today (this decides the order)
`nodeRecommenderService.js` takes the learner's grade, sorts nodes in school order and **skips nodes that have no playable lesson**. A pilot child starts at the first node of their grade. So today:
- A Grade 7 child, first node WHL-7.01 is not playable, so they land on WHL-7.15 (its prerequisite 7.13 is not playable), then FRAC-7.02, then DEC-7.03.
- A Grade 8 child lands on RATIO-8.05. A Grade 9 child gets INT-9.02, then POW-9.04.
So the first rule is: **build each grade's ladder as one unbroken run from its first node**, in school order, so nobody is thrown into the middle. Gold nodes then slot in where they belong.
Also: fix-a-gap sends a stuck child to a prerequisite only if that node is playable; otherwise it falls back to the stuck node (no harm, but no help). Grade 1-6 stubs (`ROOT-...`, 56 of them) are never playable. That is expected and not part of this plan.

## 3. Pilot set and order (REVISED 2 Dec: equal across Grades 7, 8, 9, built in parallel)
Stiano's direction: spread the lessons equally across Grades 7, 8 and 9, and do it fast. So every round builds the same number of nodes for each grade, each grade as an unbroken run from its first node in school order. Gold nodes sit in their ladders. The pilot set is now **all 76** (Grade 9 has only 15 to build, so it finishes in round 3; its slots then go to Grade 7).
To build: Grade 7 = 35, Grade 8 = 24 + 2 refreshers (DEC-R.01, RATIO-R.01), Grade 9 = 15.
Gold already done: WHL-7.15, FRAC-7.02, DEC-7.03 (G7), RATIO-8.05 (G8), INT-9.02, POW-9.04 (G9).

| Round | Grade 7 | Grade 8 | Grade 9 | Nodes | Playable after (of 82) |
|---|---|---|---|---|---|
| 1 | WHL-7.01 to 7.06 | INT-8.01 to 8.04, FRAC-8.01, 8.02 | INT-9.01, 9.03, 9.04, POW-9.01, 9.02, 9.03 | 18 | 24 |
| 2 | WHL-7.07 to 7.12 | FRAC-8.03, DEC-8.01 to 8.05 | POW-9.05 to 9.10 | 18 | 42 |
| 3 | WHL-7.13, 7.14, 7.16, FRAC-7.01, 7.03, 7.04 | DEC-R.01, DEC-8.06, 8.07, POW-8.01, 8.02, RATIO-8.01 | RATIO-9.01 to 9.03 | 15 | 57 |
| 4 | FRAC-7.05 to 7.12 | RATIO-8.02, 8.03, 8.04, RATIO-R.01, 8.06 to 8.09 | done | 16 | 73 |
| 5 | DEC-7.01, 7.02, 7.04, 7.05, POW-7.01 to 7.05 | done | done | 9 | 82 |
Totals: 18 + 18 + 15 + 16 + 9 = 76.

Why this works with the recommender: after each round Grade 8 and Grade 9 children have clean runs (G9: 14 of 17 after round 2, all 17 after round 3). Grade 7 is the longest ladder (38), so it finishes last; WHL (16) and then Fractions follow in school order. A Grade 7 child still jumps ahead into FRAC-7.02 or DEC-7.03 (gold) in the middle of a family until rounds 3 and 5 land; that is choice 2 below.
Cross-grade prerequisites (Grade 8 FRAC and DEC lean on Grade 7 FRAC and DEC) are filled in rounds 3 to 5. Until then fix-a-gap falls back to the stuck node. The lessons are written so each node can be learned on its own.

### Node list (size in brackets; S = copy a neighbour's pattern, M = new pattern, L = new pattern plus something new, see section 6)
Round 1
- G7: WHL-7.01 (M), 7.02 (L), 7.03 (S), 7.04 (M), 7.05 (M), 7.06 (S)
- G8: INT-8.01 (M), 8.02 (M), 8.03 (M), 8.04 (M), FRAC-8.01 (S), FRAC-8.02 (L)
- G9: INT-9.01 (M), 9.03 (S), 9.04 (L), POW-9.01 (S), 9.02 (M), 9.03 (S)
Round 2
- G7: WHL-7.07 (S), 7.08 (S), 7.09 (S), 7.10 (S), 7.11 (S), 7.12 (S)
- G8: FRAC-8.03 (L), DEC-8.01 (M), 8.02 (L), 8.03 (L), 8.04 (S), 8.05 (M)
- G9: POW-9.05 (S), 9.06 (S), 9.07 (S), 9.08 (M), 9.09 (L), 9.10 (L)
Round 3
- G7: WHL-7.13 (M), 7.14 (S), 7.16 (M), FRAC-7.01 (M), 7.03 (S), 7.04 (S)
- G8: DEC-R.01 (S), DEC-8.06 (L), 8.07 (L), POW-8.01 (L), 8.02 (S), RATIO-8.01 (S)
- G9: RATIO-9.01 (L), 9.02 (L), 9.03 (L)
Round 4
- G7: FRAC-7.05 (M), 7.06 (M), 7.07 (S), 7.08 (M), 7.09 (M), 7.10 (M), 7.11 (M), 7.12 (M)
- G8: RATIO-8.02 (M), 8.03 (M), 8.04 (M), RATIO-R.01 (S), 8.06 (M), 8.07 (M), 8.08 (M), 8.09 (M)
Round 5
- G7: DEC-7.01 (M), 7.02 (S), 7.04 (M), 7.05 (M), POW-7.01 (S), 7.02 (S), 7.03 (S), 7.04 (S), 7.05 (M)
(Counts: round 1 = 18, round 2 = 18, round 3 = 15, round 4 = 16, round 5 = 9. Total 76.)

## 4. How the work runs: parallel batches
Each round is split into 3 to 5 sibling batches that do not depend on each other, so they run in parallel (separate Sonnet `implementer` helpers, one per batch; files are separate per node). To avoid clashes, helpers write only their own nodes' `lessons/<NODE>.screens.json`, `templates/<NODE>.js` (and edit `lessons/<NODE>.md` if the review finds a fault) and run only per-node `questions:build -- <NODE ...>`. The shared generated files (`player-data/index.json`, the player bundle) are written once per round by me after all batches report: `questions:validate`, `player:export`, tests. Branch per round (feat/pilot-round-1, ...), commits name the nodes.
Batches round 1 (6 parallel): 1a WHL-7.01 to 7.03 · 1b WHL-7.04 to 7.06 · 1c INT-8.01 to 8.04 · 1d FRAC-8.01, 8.02 · 1e INT-9.01, 9.03, 9.04 · 1f POW-9.01 to 9.03.
The pattern-setting node of each family is the first in its batch; siblings in the same batch copy it.
A node is "ready" when the code checks pass. Stiano's review (section 8, choice 3) happens on the round, not node by node.

## 5. Effort per node
Each node = 3 pieces of work plus a check. Helper split follows the project rules (Sonnet `implementer` for edits; Haiku `researcher` for reading; Opus only for review).
1. **Lesson text review** (`lessons/<NODE>.md`): read the AI draft, fix wrong or unclear lines (the `sums` block is already code-checked). Light for S nodes.
2. **Screens file** (`lessons/<NODE>.screens.json`): 11 to 13 screens, copying the nearest gold file for the family (see section 6). Export rules enforce at least 6 screens, a check, an instruction on every task screen, a recap if tile style. Arithmetic checked by a script.
3. **Question template** (`templates/<NODE>.js`): about 190 to 340 lines in the gold nodes. Each question has an answer, an independent check formula and distractors tied to the mistake map; 13 per node. A pending module already holds steps and mistakes, so the helper adds `templates` and a formula for each mistake.
4. **Checks (code, automatic)**: `npm run brain:validate`, `questions:build`, `questions:validate`, `player:export`, then `node --test`. Nothing is shown to a child until these pass.
5. **Stiano's review**: read a one-page review sheet per batch (screens text plus the 13 questions with answers and mistakes) and play 1 node in 3 in the player. The sheet is a small script I would add as the first job (optional but saves a lot of time).

Estimated size (unmeasured guess; batch 1 corrects it): S = one helper run; M = one to two runs; L = two to three runs plus a decision from Stiano. That gives roughly 115 helper runs in total, about 75 for Waves 1 to 3. Work in 19 batch-sized sessions, so thread length stays reasonable (one batch per thread, per the project rule). Remind Stiano to check Settings > Usage before and after each wave.
Branches: one per wave, named by the item (feat/pilot-wave-1-numbers and so on), no "claude" anywhere, commit messages say which nodes.

## 6. What can be reused across a family
- **Screens**: every family copies one gold file and swaps the numbers and wording. WHL: WHL-7.15 (11 screens). FRAC: FRAC-7.02 (12). DEC: DEC-7.03 (13). RATIO: RATIO-8.05 (12). The interactive pieces `build`, `join` and `counters` exist only for powers (POW-9.04) and integers (INT-9.02), so INT and POW siblings can reuse them (INT-9.03 mirrors INT-9.02, POW-9.05, 9.06, 9.07 mirror POW-9.04). All other nodes use the generic parts (`big`, `tap`, `reveal`, `check`, `mistake`, `notes`, `rule`, `recap`). No new player features are needed for S and M nodes.
- **Question templates**: each gold module has its own small helpers (`take`, `same`, a `dec()` formatter, a `productPart()` that builds answer, check and distractors for one part). Siblings can copy that in the same style: DEC-7.02, 7.04, 7.05 copy DEC-7.03's `dec()` and `productPart()`; FRAC-7.03 and 7.04 copy FRAC-7.02's fraction helpers; INT-9.03 copies INT-9.02; POW-9.05, 9.06, 9.07 copy POW-9.04's monomial answers; RATIO-8.06 copies RATIO-8.05's list answers.
- **Same shape, several nodes**: WHL-7.08 to 7.12 (five divisibility tests): one template shape ("is N divisible by k?", "fill the missing digit so that N is divisible by k"). FRAC-7.08 to 7.11 (four division nodes): one "flip and multiply" part builder. INT-8.03 and 8.04: one number-line step builder. RATIO-8.08 and 8.09: one proportion builder.
- **Mistake patterns** repeat across nodes (forgot the decimal point, added instead of multiplied, did not carry, flipped the wrong fraction, mixed signs). The distractor formula for a mistake can be reused when the same mistake appears in a sibling.
- **Answer types already in `lib/answers.js`** (rational, monomial, prime product, list, text) cover Waves 1 to 3 almost entirely. Optional small clean-up: move the duplicated helpers (`take`, `same`) into `question-generation/lib/` so siblings import them. This is a small code change that touches only our files; I would do it in batch 1 only if Stiano wants it, otherwise copy as the gold modules do.

### The L nodes: what is new and needs a decision or a bit of code
- WHL-7.02 reading and writing numbers in words: typed answers in words; needs forgiving matching of spelling and spaces (text answer type, check it handles this).
- INT-9.04, FRAC-8.02, FRAC-8.03, DEC-8.07: long order-of-operations chains. Many mistakes per question; the best distractors depend on the order of steps. More helper runs.
- POW-9.09 fractional indices, POW-9.10 powers of 10 and common logs: typed exponents and fractions; the answer forms need checking in the player.
- DEC-8.02, DEC-8.03 recurring decimals: needs a way to type and mark a recurring answer (for example 0.(3) or 0.333...). New answer form in `lib/answers.js` (our file).
- DEC-8.06 standard form: answer is a x 10^n; needs a typed form and marking. Same.
- POW-8.01 squares and roots from tables: needs a table shown in the question. Check that the player can show a small table in the stem; otherwise pause this node until it can.
- RATIO-9.01 to 9.03: multi-step word problems (compound proportion, rate of work, combined rate): word-question breakdown from the 27 Nov decisions would be used, which the player does not do yet (v1 colour marking is later).
- Visual ideas that the lessons name but do not exist yet (place value chart, fraction bars, number line jumps, decimal grid, bar model): v1 uses the generic text/tap screens; diagrams are a later improvement. INT-8.01 to 8.04 (number line) are the most affected, so Stiano should look at that batch (D) early.

## 7. Risks
- Lesson texts are AI drafts. The code checks only the arithmetic; a wrong idea or unclear wording still needs Stiano's eye (his sample review rule).
- "Independent check" formulas are written by the same author as the answer formulas. They catch slips, not misreadings of the maths (noted in the question-generation README).
- Nodes where pending questions are mistakes that cannot be written as a different value (like FRAC-7.02/m4) get no distractor from that mistake: the step boxes catch it instead.
- Real prices or facts must be marked "Imagine". Contexts follow the 26 Nov rules.
- Frank's and Nzemia's code is not touched by any of this. All work is in `backend/concept-brain/`, `backend/question-generation/` and `frontend/public/player-data/` (generated).
- The generated `frontend/public/player-data/index.json` decides what the recommender offers. Re-exporting after each batch changes what children are recommended, so commit and release batches on purpose, not by accident.

## 8. Choices
1. **Which grade first?** ANSWERED (2 Dec): equal across Grades 7, 8, 9, fast. Section 3 is rebuilt that way.
2. **While a ladder is unfinished, what should a child see after the last unbroken lesson?** STILL OPEN, needs Stiano's OK. Today the app skips ahead to the next playable node. Recommended: stop at the first gap with "more lessons are coming", for children only. Small change in our own recommender file. NOT made.
3. **How much does he check?** Taking my recommendation (not yet confirmed): one review sheet per round plus playing one node in three. Say if you want every node.
4. **The L nodes** (recurring decimals, standard form, tables, compound proportion, rate of work, long order-of-operations chains): taking my recommendation: build them in the plain typed form first and flag each as "needs diagram or answer-form check" in the round report. They are not held back, but they may need a follow-up pass.

Nothing in this plan changes auth, payments, database, deployment config or Frank's files.
