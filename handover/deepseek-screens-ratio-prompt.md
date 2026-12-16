# Task: tile-lite screens for the RATIO lessons (screens rebuild, batch 1)

You are working in the EduVibe Ke repo, open locally in `E:\EduVibe Ke`, branch `main`. Stiano reviews every change and commits. Nothing you do is committed.

## Why this batch exists
58 lessons (Grades 7 to 9) still teach from one page of text (no `iDoScreens`). The screen standard is now settled: the gold lesson POW-9.04 flow for POW and INT, and **tile-lite** for the other families. `backend/concept-brain/lessons/RATIO-9.01.screens.json` is the finished tile-lite reference. The exporter now **fails** when a lesson has no screens unless its id is on the shrinking rebuild list `LEGACY_TEXT_ONLY` in `backend/question-generation/export-player.js` (see `backend/concept-brain/gold-lessons/UNDERSTAND-FIRST-SCREENS.md`).

This batch: write screens for the 11 remaining RATIO lessons, and delete their 11 ids from `LEGACY_TEXT_ONLY`.

## Hard rules (read twice)
- Do NOT run `git checkout`, `git switch`, `git reset`, `git clean`, `git stash` or `git pull`. Do NOT commit. Do NOT push.
- Files you may write or edit: `backend/concept-brain/lessons/<NODE>.screens.json` (new, one per lesson) and one array only: `LEGACY_TEXT_ONLY` in `backend/question-generation/export-player.js` (delete the ids you finished). Nothing else. Do not edit lesson `.md` files, templates, pools, `frontend/**`, `backend/concept-brain/gold-lessons/**`, or any other line of `export-player.js`. If a lesson md looks wrong, report it; do not change it.
- Never write the word "claude" anywhere (files, comments, text). No mascots (Vibe, Kai, Remy). No Grade 1 to 3 material.
- Teen reader (Grades 7 to 9), plain short English, Kenyan names, KSh for money. Any price or real fact is written as "Imagine ..." unless it is plain arithmetic.
- Do not invent maths. Every number on a screen must come from the lesson md and its Checked sums block. If a lesson is unclear, stop and report it instead of guessing.

## Read first (all of it, before you write anything)
1. `backend/concept-brain/lessons/RATIO-9.01.screens.json` — the **tile-lite reference** (17 screens). Copy its shape, its screen order and its wording style.
2. `backend/concept-brain/gold-lessons/UNDERSTAND-FIRST-SCREENS.md` — the exact screen format and rules 1 to 10 the export enforces. Read "Tile style rules" carefully.
3. `handover/player-test/understand-first-storyboard.md` — the teaching model (understand first, never cram).
4. `backend/concept-brain/gold-lessons/RATIO-8.05.screens.json` — a gold read-and-tap lesson (good example of tapping the parts of a ratio question).
5. Each `backend/concept-brain/lessons/<NODE>.md` before writing its screens: read `Step boxes`, `I do`, `You do (check)`, `We do` and `Mistake map`.

## The standard: tile-lite (what every RATIO lesson must look like)
RATIO lessons have no `build`, `join` or `counters` screens (those exist only for powers and integers). Tile-lite = the read-and-tap core plus a handwritten `rule` screen and a final `recap`, held to the 12-word line rule.

- 15 to 17 screens. One idea per screen. The learner presses Next.
- Screen order (RATIO-9.01 is the model):
  1. Look at the question: `"Here is today's question. Don't solve it yet. Just look."`
  2. `@tap [[Tap]] ...` the quantities or parts that matter (`role: "change"`, or the lesson's own roles); `tap: { role, done }`.
  3. `@tap [[Tap]] ...` the wanted quantity or start value (`role: "want"`).
  4. A quick `check` on the meaning of one part (wrong choices from the mistake map).
  5. `reveal` cards: one `@tap [[Press]] the button...` screen per quantity or step; each card has `button`, and `rows` and/or `lines`.
  6. The discovery `check` with the handwritten `rule: { text, say }` on the SAME screen. `rule.text` is the rule in words (`\n` starts a new line). Discovery always comes before the rule.
  7. The worked example with `reveal` buttons (write the working, cancel first, multiply — in the order the lesson teaches).
  8. A `check` using the lesson's own check method (units, worker-days, product, and so on).
  9. One "when does this go wrong / when is the shortcut safe" `check`.
  10. Spot the mistake: `check` plus `mistake: { wrong, note }` (the lesson's crossed-out line and margin note).
  11. Try-it on the You do check question: tap what changes, a direction or factor `check`, an answer `check` (wrong choices = the lesson's mistake-map answers), then a `reveal` screen with the full working and the check.
  12. Last screen: `recap` with 1 to 3 checkpoints `{ text, targets, tone?, side?, tilt?, highlight?, show? }`. Every target must be an `id` on a part in that screen's `big`.
- Syntax aids: `@tap`, `@point` or `@drag` at the start of an instruction picks the finger, pointing hand or grabbing hand icon. `[[word]]` makes a green action pill; use 2 or 3 at most per line.
- Every screen needs `instruction`, **12 words or fewer**. Count the words. The same 12-word cap applies to `tap.say`, `check.say`, `rule.say` and the other on-screen lines.
- `check`: `{ question?, choices: [{ t, ok?, why }], say? }`. 2 to 4 choices; exactly one `ok: true`; every choice has a `why` (kind, short, says what is true; never "wrong" or "you failed"). Wrong choices come from the lesson's Mistake map and must match the lesson's real wrong answers.
- Never print the answer in a prompt. No `Answer:` text anywhere.
- Top level of the file: `{ "iDoScreens": [...], "youDoInstruction": "...", "weDoInstructions": ["...", "...", "..."] }`. `weDoInstructions` has one line per We do item, in order (these RATIO lessons have 3). Keep each one short, about 8 words.
- Parts in `big`: `{ "t": "text", "role"?: "...", "id"?: "...", "tone"?: "green" | "red" }`. Every `id` is unique inside its row. Fractions in `big` are written like `6/9`. No powers are needed in RATIO.
- Do not use `notes`, `highlights`, `build`, `join`, `counters`, `result`, `lure` or `twinOf`. Use `big`, `lines`, `tap`, `reveal`, `check`, `mistake`, `rule`, `recap`.

## Lessons in this batch (write in this order)
| # | Node | Idea | You do check answer |
|---|---|---|---|
| 1 | RATIO-8.01 | Express a ratio in simplest form (same unit first, divide by the GCD) | 3 and 10 |
| 2 | RATIO-8.02 | Fraction as ratio and ratio as fraction (part-to-part vs part-to-whole) | 5/8 |
| 3 | RATIO-8.03 | Compare ratios (same bottom number) | 4, 7, 3, 4, 5, 6 |
| 4 | RATIO-8.04 | Rates (price per kg, km per litre): divide by the thing after "per" | 12.5 |
| 5 | RATIO-8.06 | Increase or decrease in a given ratio (new : old multiplier) | 100 |
| 6 | RATIO-8.07 | Percentage change (compare the change with where you started) | 25 |
| 7 | RATIO-8.08 | Direct proportion (find one unit, then scale) | 960 |
| 8 | RATIO-8.09 | Indirect proportion (the product stays the same) | 8 |
| 9 | RATIO-9.02 | Rate of work: workers, time and job size | 8 |
| 10 | RATIO-9.03 | Combined rate of work (add rates, not times) | 6 |
| 11 | RATIO-R.01 | Grade 6 refresher: basic percentages | 105 |

Answer forms and units (read carefully):
- Units stay everywhere in the teaching: `KSh 600`, `kg`, `km`, `litres`, `%` remain in the question, the working, the `big` rows, the reveal lines and the `check` words. Never drop a unit from a question or a working line.
- The We do bold answer in the md is the typed value only (for example `**30** (KSh 30 per egg)`, `**25** (25% increase)`). Two-part ratio answers are typed `3 and 10` or `2 and 5`; three-part `3 and 4 and 7`; ordered lists `2, 5, 1, 2, 3, 4`; fractions `5/8`; percentages are bare numbers.
- Those md bold answers were fixed to these forms on 16 Dec 2026. Use the same typed forms for the try-it answer `check` choices; put the unit in the words around the choice or in `check.say`, not inside the choice text where the question asks for a typed value.
- `youDoInstruction` and `weDoInstructions` say what to type: money → "Type the number only."; percentage → "Type the number only." (the player now offers tappable unit chips, so never ask the learner to type a unit or "no % sign"); ratio list → "Type the numbers with a comma between them." (as in RATIO-8.05); fraction → "Type one fraction." Keep each line 12 words or fewer.
- The player shows 2–4 unit chips under typed answers that have a unit (the right unit plus wrong ones). Units still stay in every question, working and reveal line: the learner reads the unit there and picks it on the chip. Count questions ("How many bags?", "How many learners?") get the counted thing as a chip automatically from the question words (picked from `COUNT_NOUNS` in `backend/question-generation/lib/units.js`), so keep the noun in the question words and never put a unit inside a typed choice.
- RATIO-9.01 is finished: do not edit its md or screens. RATIO-9.02 and 9.03 teach their own rate method; do not copy 9.01's factor method into them.

## After each lesson's screens file
- Delete that node id from `LEGACY_TEXT_ONLY` in `backend/question-generation/export-player.js` (keep the array grouped by family as it is). The export fails if an id has no screens and is not on the list, and `test/playerScreens.test.js` fails if a listed id already has screens.
- Quick check from `backend/`: `npm run player:export` must exit 0, and your lesson must not appear in any warning.

## At the end of the batch, run once from `backend/`
```
npm run player:export
npm run lessons:validate
node --test test/playerScreens.test.js
node --test test/playerData.test.js
npm run test
```
- All must pass. `player:export` must not print any warning that names one of your 11 lessons.
- `test/playerScreens.test.js` must pass: the rebuild list must equal the exported lessons without screens (46 left: 57 minus your 11).
- Do not edit files to hide a failure. If a check fails and the cause is outside your two allowed file types, stop and report it.
- Confirm RATIO-9.01 and the gold lessons still export and pass the tests.

## Stop and report after this batch
Do not start the POW batch until Stiano says go. Reply with a short report:
1. The 11 nodes finished, or which are left and why.
2. Validator and test results: command, pass or fail, the counts, any warnings.
3. Per lesson one line: screen count, handwritten rule yes/no, final recap yes/no, anything odd.
4. Flags: anything in a lesson md that looked wrong (do not fix it), answer forms that looked unusual, anything you were unsure of.
5. Files changed or added (paths only).
Do not paste whole files or long diffs. Say clearly that nothing was committed.


