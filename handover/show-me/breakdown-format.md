# Show me breakdowns: data format

One file per lesson: `frontend/public/player-data/breakdowns/<NODE>.json` (compact JSON, no indent). It is only
loaded when a round ends with a miss. A question that is not in `q` has no checked breakdown, so its button is hidden.

```ts
type Seg = string | { k: string; t: string; m: 'g' | 'y' | 'u' | 'n' };
// k tap key; t the words; m the mark after tapping: g green box (total, start, bracket), y yellow box (ratio, number
// added, outside the bracket), u green underline (what is asked), n a name (never tapped, dimmed after `dim`)

type Draw =
  | { bars: { n: number; c: 'g' | 'y' | 'w'; l?: string; lit?: 1; who?: string; solid?: 1; part?: number }[]; cap?: string }
     // n equal blocks, each showing l. c: 1st share g, 2nd y, 3rd w. solid: one block n units wide (done screen).
     // part: 0 to 1, a block only partly filled (the piece left over in a "how many full ..." question).
  | { lines: string[]; dim?: 1 }                       // worked lines
  | { line: { from: number; jumps: number; dir: 1 | -1 | 0; unit: number; land?: 1; arrow?: 1 }; cap?: string }
     // number line. dot at from; `arrow` shows only the direction; `jumps` arcs of size unit; land labels the last dot
  | { chart: { cols: number[]; rows: { n: string; d: string[]; tag?: string }[]; lit?: number[]; hide?: 'names' | 'digits' }; cap?: string };
     // place value chart (DEC-7.01 and DEC-R.01 only). cols: places after the point (0 ones, 1 tenths, -1 tens).
     // One digit or '' per column. Two rows: before and after × or ÷ by 10, 100, 1,000; the digits slide across.
     // hide 'names': places after the point show "?". hide 'digits': every digit shows "?".

type Screen =
  | { t: 'tap'; k: string; ins: string; after: string; dim?: 1 }
  | { t: 'check'; ins: string; o: string[]; r: number; ok: string; no: string; step?: number; draw?: Draw; only?: 1; is?: string; mine?: Mine; full?: 1; nonum?: 1 }
  | { t: 'work'; step?: number; ins: string; draw: Draw; after: string; ans?: string; mine?: Mine; only?: 1; nonum?: 1; rule?: string };
type Mine = Record<string, string>;   // learner's own wrong answer -> line said (yellow) in place of `after` / `no`

type Breakdown = { text: Seg[]; short?: Seg[]; s: Screen[]; done: { draw: Draw; sub: string }; ans: string };
type File = { node: string; steps: string[]; example: Breakdown; q: Record<string /* '<band>|<question id>', e.g. 'standard|RATIO-8.05/f1-01.1' */, Breakdown> };
```

- `short`: the question in its essentials, shown on check and work screens ("Write it as one sum" keeps the full
  one). Required when the joined `text` is over 110 characters; at most 90. Same tap keys and marks as `text`.
- Strings: `*bold*`, `[green answer]`. Fractions are plain text (`1 1/3`); the player stacks them. Minus is `−`, times `×`, divide `÷`.
- `only: 1`: a step's small question. Shown only when that step is the one that slipped (question), the one to
  practise (step example), or always when the whole example is shown again.
- `is`: a sum (`5`, `780 ÷ 6`) that must equal option `r`, so the checker can prove it. Leave out for word options.
- `full: 1` (check screens): show the whole question, because `short` writes what the check asks for.
- A part (b) question may have the stored part (a) question, word for word, in front of its own words.
- `breakdowns/settle.js` runs on every built breakdown: sets `full`, drops a check the question itself answers, shows the answer once (green in the drawing, no second `ans`), and moves each `mine` line to the step that slipped. It then applies the four rules below.
- `rule` (work screens): a method with no numbers, added before the first check that needs it (multiply, whole, addsub, rewrite, simplest, mixed, improper, flip), unless an earlier screen the same learner sees already worked it to a result.
- `nonum: 1`: this step is shown early (a lower-numbered step is still to come), so the player shows its name without "Step N".
- A sum in `ins` that is also in the question line and the drawing is taken out of `ins` ("What does this sum make?").
- A tapped phrase that says how to work or how to write the answer says so in `ins`, not "what the question asks for".
- The player adds the opening "read it" screen and the closing result screen itself. They are not in `s`.
- Question ids repeat across bands, so `q` keys carry the band. Served questions are `bands` plus `partners`.
- `ans` is the stored `answer` string of the served question, character for character. The player checks it.
- `step` is left out on a work screen that matches no lesson step (some (b) parts).
- One idea per screen. `ins` at most 9 words, `after`/`ok`/`no` at most 16 words. Plain words. No blame.
- No clue may give the answer of a check before it is answered (use `?` in the drawing).

## Checks (`npm run breakdowns:check`)

A breakdown is left out of the file if any of these fail:
1. Joined `text` equals the question as the player shows it (typing instructions removed, except "Type the two numbers of ... ratio", which says what is asked), and each tap key is in it once.
2. Every sum in every string is true, worked with exact fractions, by code that does not import the recipes.
3. The final `ans` equals the stored answer.
4. Every other number is in the question, comes out of a true sum in the breakdown, or is a wrong option in a check.
5. Bars hold the right number of blocks, and block values add up to the total; number lines land where the sum says.
6. Checks have one right option, no repeats, and `is` equals it.
7. A chart's digits read as its row's number, the columns skip no place, two rows are a move by 10, 100 or 1,000
   that the caption states, and a check never shows the place it asks or the move to come.
8. A later part shows what the earlier parts it uses asked. Two screens in a row never say the same line.
9. A long question has a `short` of at most 90 characters, with no unknown keys and no number out of nowhere.
10. No check screen shows its own answer: not in the question shown, the drawing, `ins`, the step name or a boxed phrase. (A "Check ..." screen may keep a number from the question boxed.)
11. The done screen's `sub` says the answer, names the person picked in a "Who" question, and names the rover in a "Which rover" question.
10. A `mine` line sits only on a screen of the step that wrong answer fails at (`failingStep`).
11. The answer is not written twice on a screen (drawing and `ans`). Number line labels are not counted.
12. A check that needs a fraction method comes after a screen that teaches or works it.
13. No sum is in `ins`, the question line and the drawing of one screen.
14. A phrase about how to work or write the answer is not tapped as what the question asks.
15. `nonum` is set exactly on the screens of a step shown early.

## Whole-number answers ("how many full plots")
The division is one screen, then a last screen counts only the full ones. Bars: whole blocks labelled 1, then one `part` block with the piece left over.
`cap` is the sum of the two. The check proves the whole part and the piece against the answer. When it divides exactly, the last line says nothing is left over.

## Rounded answers ("to 1 decimal place")
Write the whole line as `a ÷ b ≈ c` (`[c]` to show it green). The check proves c is a ÷ b rounded half up to c's decimal places, and refuses ≈ where the value is exact. A work screen may end on `≈ [answer]` in place of `ans`.
