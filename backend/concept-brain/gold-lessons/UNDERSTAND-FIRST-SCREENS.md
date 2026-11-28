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
| `big` | Rows of big text. A row is a list of parts `{ "t": "2", "role": "base" }`. Powers are written with ^ (2^3) and shown raised. |
| `tap` | `{ role, done }`. Every part with that role must be tapped; then `done` is shown. Next is locked until then. |
| `reveal` | Steps `{ button, rows?, lines? }`. Each button press adds a card (unfold, join, work out, test). All must be pressed. |
| `check` | `{ question, choices: [{ t, ok?, why }] }`. Exactly one `ok`. Every choice has a `why`. Wrong choice shows "Not quite" plus why, then retry. Next locked until right. Wrong choices come from the mistake map. |
| `mistake` | `{ wrong, note }` crossed-out mistake. On a check screen it appears only after the right answer. |

## Rules (what the export checks, and what the author must also do)
1. 6 or more screens, at least one check. Every screen has an instruction line. Every You do and We do item has an instruction line.
2. Start from zero: look at the question first, then name and mark its parts (tap), then check the meaning of one part.
3. Show why things are the same or different, then let the learner find the rule (a check) before the rule is stated.
4. The rule screen comes after the discovery; calculation is last.
5. Include one "when the rule does NOT apply" screen and one spot-the-mistake check.
6. Check the arithmetic with a script. Code-drawn text only; no mascots, no Grade 1 to 3 material.
