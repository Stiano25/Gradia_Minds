# Understand-first I do: screen format and rules for the generator (28 Nov 2026)

Decision: handover/decision-g9-11-node-generation.md ("teach for understanding"). Model: handover/player-test/understand-first-storyboard.md.
Each lesson has `<NODE>.screens.json` beside its `<NODE>.md`. `npm run player:export` (backend/) copies it into the player bundle and **fails the export** if the rules below are broken. A lesson with a template and a pool also **fails the export** when it has no screens file at all, unless its id is still on the rebuild list `LEGACY_TEXT_ONLY` in `export-player.js` (40 ids left on 16 Dec 2026, after the RATIO batch and POW-9.05 to 9.10; only shrinks). Delete the id from that list in the same change that adds its screens file. `test/playerScreens.test.js` fails if a listed id has screens, or if an exported lesson without screens is not listed.

## File
```
{ "iDoScreens": [ Screen, ... ],
  "youDoInstruction": "Simplify. Write your answer as one power of p.",
  "weDoInstructions": ["...", "...", "..."] }   // one per We do line, in order
```

## Screen (one idea each, learner presses Next)
| Field | Meaning |
|---|---|
| `instruction` | Required. One plain line saying what to do or look at. |
| `lines` | Optional short explanation lines. |
| `big` | Rows of big text. A row is a list of parts `{ "t": "2", "role": "base", "id": "a-base" }`. Powers are written with ^ (2^3) and shown raised. `id` is optional but needed for any note or highlight to point at the part (unique inside a row). Optional `tone` (green or red) colours the glyph. |
| `tap` | `{ role, done }`. Every part with that role must be tapped; then `done` is shown. Next is locked until then. |
| `reveal` | Steps `{ button, rows?, lines? }`. Each button press adds a card (unfold, join, work out, test). All must be pressed. |
| `check` | `{ question?, choices: [{ t, ok?, why }], say? }`. `question` is optional when the instruction already asks it. `say` replaces the instruction after a right answer. Exactly one `ok`. Every choice has a `why`. Wrong choice shows "Not quite" plus why, then retry. Next locked until right. Wrong choices come from the mistake map. |
| `mistake` | `{ wrong, note }` crossed-out mistake. On a check screen it appears only after the right answer. |
| `tap` (tile style) | Also takes `notes` (handwritten note after the 1st, 2nd... tap, with one arrow to each part tapped so far), `say` (replaces the instruction when all are tapped) and `wrong` (hint when another part is tapped). Tapped parts get a self-drawing ring. |
| `build` | `{ base, count, slots, counter, color?, done, note?, full? }`. The learner taps a big source tile and a copy flies into the tray. `slots:true` shows empty slots; `counter:true` rolls the first raised number in `big` up 1, 2, 3. `slots:false, counter:false` is check mode: free tray plus a Done button; a wrong count shakes, empties the tray and writes a hint. `done` is the instruction after a right build, `note` an optional handwritten note (targets are part ids). |
| `join` | `{ groups: [{ base, n, color? }, { base, n, color? }], predict?, locked?, right?, wrong?, bounce?, note? }`. Optional `predict` is a list of guesses to lock in first. Then the learner really drags group 2 onto group 1 (a tap only shakes and hints; Enter or Space joins from the keyboard). Same base: tiles slide into one row and count themselves (`right`, `wrong` with `{g}` and `{total}`, `note`). Different bases: the group bounces back, `bounce` and a red `note` appear, and the screen's `check` asks why. Colours: green, yellow, plum. |
| `counters` | Plus and minus counters. `{ mode, groups, size, sign, make?, predict?, locked?, flip?, done, wrong?, note?, full? }`; `sign` is `pos` or `neg`, `groups` and `size` are 1 to 5. `mode: build`: the learner taps one group button and groups fly into empty boxes. `mode: check`: plus and minus group buttons, free tray, Done; a wrong count or sign shakes, empties the tray and says why. `mode: flip`: each group is swiped sideways to turn it over (a tap only shakes and hints; Enter or Space flips); `make: true` makes the learner lay the groups first and `flip` is the instruction then. `predict` (strings such as "\u22126", one must be the total; needs `wrong` with `{g}` and `{total}`) is locked in before anything moves. When finished the running total is counted under each group, then `done` (or `wrong`) replaces the instruction and `note` points at the tray (`tiles`). A counters lesson also sets signed numbers in corrections in the maths pill. |
| `notes` | `[{ text, targets: [part ids], side: above/below/right/left, tone: plum/green/red, tilt?, dist? }]`. A handwritten note with one arrow per target, drawn to the target's real position. Targets must be part ids on the same screen (`tiles` and `tile-last` are allowed on build, join and counters screens). |
| `highlights` | `[{ targets, tone: yellow/red }]`. Marker swipe over the parts. |
| `result` | Parts that replace the `big` row after a right `check` (the raised part can have `rollTo`, so `^3+2` rolls to `5`). |
| `rule` | `{ text, say? }`. The rule written by hand (green, `\n` for a new line) with a self-drawing underline. Shown after the check on the screen is right. Replaces any card. |
| `id` | Optional screen id (unique in the lesson). Needed on lure screens and twins; the review log shows it. |
| `lure` | `true` on a lure screen (reading-first pilot). Needs an `id`, a `check`, and at least one choice with `lure: true`. |
| `twinOf` | On the plain twin: the `id` of its lure screen. A twin has a `check` and no lure choice. |
| `check.choices[].lure` | `true` on a wrong choice that only someone who did not read the instruction would pick (for example the choice that works, when the instruction says "does NOT work"). Lure screens only; never on the right choice. |
| `recap` | The last screen must be a recap; earlier screens may be too. 1 to 3 checkpoints `{ text, targets, highlight?, tone?, side?, tilt?, show? }`, written one by one as notes on the maths in `big`, each highlighting its parts (`highlight` defaults to `targets`; `tone: red` gives a red highlight). `show` is the row of `big` that fades in first. |

## Rules (what the export checks, and what the author must also do)
1. 6 or more screens, at least one check. Every screen has an instruction line. Every You do and We do item has an instruction line.
2. Start from zero: look at the question first, then name and mark its parts (tap), then check the meaning of one part.
3. Show why things are the same or different, then let the learner find the rule (a check) before the rule is stated.
4. The rule screen comes after the discovery; calculation is last.
5. Include one "when the rule does NOT apply" screen and one spot-the-mistake check.
6. Check the arithmetic with a script. Code-drawn text only; no mascots, no Grade 1 to 3 material.

## Tile style rules (28 Nov 2026, handover/handoff-interactive-lesson-style.md)
A lesson is "tile style" once any screen uses `build`, `join`, `counters`, `notes`, `highlights`, `rule`, `result` or `recap`. For those lessons `npm run player:export` **fails** unless:
7. Every `note`, `highlight` and `recap` target is a part id on the same screen (reserved: `tiles`, `tile-last` on build, join and counters screens).
8. There is at least one `recap` screen, the last screen is a recap, and each recap screen has 1 to 3 checkpoints.
9. There is at least one handwritten `rule` screen. Powers and integers lessons (POW, INT) also have at least one `build`, `join` or `counters` screen. Other families use **tile-lite**: the read-and-tap core plus the `rule` and the final `recap`, held to rule 10, with no hands-on screen required.
10. No instruction line (or other on-screen line such as `build.done`, `join.right`, `counters.done`, `rule.say`) is over 12 words. Older screens only get a warning.
Tile-lite reference lesson: RATIO-9.01 (`lessons/RATIO-9.01.screens.json`, 17 screens).
Also: worked examples use single digits only (ask Stiano first if a topic truly needs more); at least 4 examples (the lesson example, one the learner builds alone, one with letters, one where the rule breaks); predict before every reveal; include spot-the-mistake; wrong choices come from the mistake map and each says why. Fonts: Lexend instruction, Baloo 2 exercise, Caveat notes and rule, Encode Sans buttons.

## Reading-first pilot: lure and twin screens (28 Nov 2026)
Source: handover/learner-solutions-g7-9.md ranks 1 to 5. POW-9.04 is the pilot lesson (19 screens, 4 lure/twin pairs plus one explain-why check).
11. Every `lure: true` screen has exactly one screen with `twinOf` pointing at it. The twin asks the same kind of thing in plain words with no lure (put the twin first so the log has a plain baseline). Duplicate ids, a `twinOf` that is not a lure screen, `choice.lure` on a right answer or on a non-lure screen, and a lure screen with no lure choice all fail the export.
12. A lure is fair: the instruction really says what to do (for example "Pick the one that is NOT right"), and the lure choice is true for the plain version of the question. Keep the instruction to about 8 words (hard limit 12), use the same vocabulary as the twin, and vary only the sentence shape.
13. Wrong-choice `why` lines are kind and short: say what is true, never "wrong" or a count. The player adds "A mistake shows us what to practise." itself.
14. What the player does with them (browser only, no server): key words in an instruction (NOT, each, same, different, base, simplify and a few more, list in `ReadAid.tsx`) can be tapped for a one-line note; every instruction has an optional tap-to-hear button (browser speech, never autoplay); after a lure answer the top line is gently highlighted with "Read the top line again." (not scored, counted in the log). Per screen it logs the screen id, lure or twin, time to the first meaningful tap, first answer (correct, lure or other wrong), how often the re-read fired, hear and key-word taps, and whether the "I'm helping today" switch was on. Reviewers open the table with `#readlog` after the player address (for example `/learner/player/POW-9.04#readlog`) and can export it as JSON. A slow wrong answer is never labelled rushing, and timing is ignored after a slow load or when the page was in the background.
