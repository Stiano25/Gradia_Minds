# Understand-first I do: screen format and rules for the generator (28 Nov 2026)

Decision: handover/decision-g9-11-node-generation.md ("teach for understanding"). Model: handover/player-test/understand-first-storyboard.md.
Each lesson has `<NODE>.screens.json` beside its `<NODE>.md`. `npm run player:export` (backend/) copies it into the player bundle and **fails the export** if the rules below are broken. A lesson without this file still plays the old watch-only I do and the export prints a warning.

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
| `notes` | `[{ text, targets: [part ids], side: above/below/right/left, tone: plum/green/red, tilt?, dist? }]`. A handwritten note with one arrow per target, drawn to the target's real position. Targets must be part ids on the same screen (`tiles` and `tile-last` are allowed on build and join screens). |
| `highlights` | `[{ targets, tone: yellow/red }]`. Marker swipe over the parts. |
| `result` | Parts that replace the `big` row after a right `check` (the raised part can have `rollTo`, so `^3+2` rolls to `5`). |
| `rule` | `{ text, say? }`. The rule written by hand (green, `\n` for a new line) with a self-drawing underline. Shown after the check on the screen is right. Replaces any card. |
| `recap` | Last screen only. Exactly 3 checkpoints `{ text, targets, highlight?, tone?, side?, tilt?, show? }`, written one by one as notes on the maths in `big`, each highlighting its parts (`highlight` defaults to `targets`; `tone: red` gives a red highlight). `show` is the row of `big` that fades in first. |

## Rules (what the export checks, and what the author must also do)
1. 6 or more screens, at least one check. Every screen has an instruction line. Every You do and We do item has an instruction line.
2. Start from zero: look at the question first, then name and mark its parts (tap), then check the meaning of one part.
3. Show why things are the same or different, then let the learner find the rule (a check) before the rule is stated.
4. The rule screen comes after the discovery; calculation is last.
5. Include one "when the rule does NOT apply" screen and one spot-the-mistake check.
6. Check the arithmetic with a script. Code-drawn text only; no mascots, no Grade 1 to 3 material.

## Tile style rules (28 Nov 2026, handover/handoff-interactive-lesson-style.md)
A lesson is "tile style" once any screen uses `build`, `join`, `notes`, `highlights`, `rule`, `result` or `recap`. For those lessons `npm run player:export` **fails** unless:
7. Every `note`, `highlight` and `recap` target is a part id on the same screen (reserved: `tiles`, `tile-last` on build and join screens).
8. There is exactly one `recap` screen and it is the last screen, with exactly 3 checkpoints.
9. There is at least one `build` or `join` screen.
10. No instruction line (or other on-screen line such as `build.done`, `join.right`, `rule.say`) is over 12 words. Older screens only get a warning.
Also: worked examples use single digits only (ask Stiano first if a topic truly needs more); at least 4 examples (the lesson example, one the learner builds alone, one with letters, one where the rule breaks); predict before every reveal; include spot-the-mistake; wrong choices come from the mistake map and each says why. Fonts: Lexend instruction, Baloo 2 exercise, Caveat notes and rule, Encode Sans buttons.
