# Overlap fixes: crossing, overlapping and hidden text in lessons

Branch: `fix/buttons-and-overlaps`. No lesson wording, buttons, feedback questions or round-done screens were changed.

## Fixed

| Fault | Fix |
| --- | --- |
| Recap arrows cross words and numbers | An arrow that would pass another row of maths is not drawn (the target stays highlighted). Arrows no longer arc into the highlight they point at. A group of more than three tiles takes one arrow. Raised numbers in recaps stand clear of their base. |
| Tiny text (long number in words, sentence row, raised-number tap screens) | Drawn rings no longer count as width, so sums are not shrunk to a speck. Rows written in words wrap instead of going below 18px. A tapped raised number gets the yellow marker, not a circle. |
| "inside" / "outside" notes (POW-9.06) | Each points at its own number, whatever the tap order. |
| Last line or newest note under the bottom sheet | The rule is scrolled into view after the last button; each new recap note, and what it points at, is scrolled clear of the sheet. |
| "Not that one" message covering words | It now takes the top line's place in the sheet. |
| "square the bottom too" pointed at the small 2 (POW-7.02 s15) | Note target changed to the fraction (both copies of the lesson data). |
| Result card heading left-aligned | Centred. |
| Price or worded sum splitting across lines | "KSh 600" and "digit × place value" are kept together. |

## Detector counts (geometry hits, all 82 lessons, 1,203 screens)

Same walker on the code before this work and after. "Arrow long" is a length warning, not a crossing.

| Width | Before, all | Before, without long-arrow warnings | After, all | After, without long-arrow warnings |
| --- | --- | --- | --- | --- |
| 360 | 81 | 62 | 7 | 7 |
| 390 | 28 | 11 | 0 | 0 |
| 768 | 51 | 18 | 13 | 3 |
| 1280 | 39 | 7 | 23 | 0 |

The hits left at 360 and 768 are words or arrows that are scrolled under the bottom sheet on a tall card, not crossings on the card.

13 screens (quick checks and counter builds) are not finished by the walker at any width, so their end state was not measured.

## Still open

- Tall recaps (three notes on two rows, for example FRAC-8.03 s13) scroll on a phone or tablet.
- `git merge-tree` with `origin/fix/remove-confidence-question` (27142aa) conflicts on one import line in `LessonPlayer.tsx`. It was there before the centring change. Resolution: the merged import keeps neither `Play` nor `Star`.

## Sheets

In the project files, `handover/buttons-overlaps-renders/overlaps/`: `sheet-recap-arrows-*`, `sheet-sheet-last-line-*`, `sheet-notes-and-labels-*` for 360, 390, 768 and 1280.

- tile.css: a power after a bracketed fraction now sits at the top of the bracket (POW-7.02 s15 read as "times 2").

## Follow-up, 23 December

- The walker now finishes every screen it could not drive before: 4 quick checks, 7 counter screens, 2 builds, and 7 "tap the small number" screens. It was a fault in the walker, not in the lessons. All 20 were looked at at 360, 390, 768 and 1280; no overlap, crossing or hidden text, so no layout change. One tight spot: on INT-9.02 s8 and INT-9.03 s6 at 390, before the flip, the "of −3" / "of −2" note sits against the right edge of the card.
- POW-8.01 s17 recap: the two yellow boxes on 43.7 and its small 2 now stand apart, and the arrow goes up to the 2 without running under 43.7. Changes: `player.css` (space between the boxes) and `Notes.tsx` (arrows keep clear of that box). Both only apply where a recap highlights a base and its raised number (7 screens, all looked at).
- Walker counts over all 84 recap screens, four widths, before and after: text on text unchanged (FRAC-8.03 s13 at 360, under the sheet); long-arrow warnings 35 to 31.
- Tall recaps: measured only, see `buttons-overlaps-renders/overlaps/tall-recaps.md` and `sheet-tall-recaps.png` in the project files.
- Sheets: `sheet-end-states-*`, `sheet-recap-pow801-*`, `sheet-recap-raised-numbers-*`.

- A power after a closing bracket is raised, and the bracket has room after a raised number (POW-9.06).

- Recap follow-up: stacked fractions sit inside their highlight and line up with the signs; the tight short-screen spacing now starts at 740px high; a finished recap rests at the top so the title is not cut off; a tapped top number keeps rounded corners. Checked on all recap screens at 360x640, 360x740, 390x844 and 768x1024: nothing hidden, no title cut off, no highlight a fraction sticks out of.

## Checked (84 recaps, 1ad77448 vs after): notes whose arrow lines differ from the data
| Size | Before | After |
| --- | --- | --- |
| 360x640 | 60 | 0 |
| 360x740 | 58 | 0 |
| 390x844 | 52 | 0 |
| 768x1024 | 51 | 0 |

- After: hidden 0, "More below" 0, title cut 0, no text on text, no arrow through text or a note, no crossing arrows.
- Arrows over 190px at 768x1024: 9 before, 9 after.
- Some cards are now taller, so the phone auto-fit shows them slightly smaller (seen on RATIO-9.01 and POW-9.08 at 360x740).
- Details: `buttons-overlaps-renders/overlaps/note-targets.md` and `sheet-note-targets-{360x640,360x740,768x1024}.png`.

## Recap note content, 23 December

Every change is in both copies: `frontend/public/player-data/<lesson>.json` and `backend/concept-brain/lessons/<lesson>.screens.json`. All are on the lesson's last screen (the recap). "Line 2 now shown at this note" means `show: 1` moved from the third note to the second, so the note does not point at a line that has not appeared yet.

| Lesson, screen | Before → after | Why |
| --- | --- | --- |
| INT-8.01 s19 | "size = the gap between the numbers": both lines → 2 − 5 = −3; line 2 now shown at this note | Not true of the temperature line |
| INT-8.03 s17 | "add a negative: move left": both lines → 2 + (−5) = −3 | (−5) + 3 adds a positive |
| INT-8.02 s16 | "compare −8 and −2: −2 is greater" on both lines → "compare −3 and −1: −1 is greater" on the "in order" line; line 2 now shown at this note | −8 and −2 are on neither line |
| WHL-7.06 s13 | "even + odd = odd": both lines → 1,248 + 1,375; line 2 now shown at this note | 6,513 is not a sum |
| WHL-7.16 s13 | "together again, next time: LCM": both lines → the LCM line; line 2 now shown at this note | The other line is GCD |
| WHL-7.16 s13 | Line 1 "... 72, 108: 36" → "... 72, 108: 36 bracelets" | "answer in words with the unit" pointed at an answer with no unit; bracelets is the unit on s3 and s9 |
| POW-8.02 s16 | "round only at the end": = 13 and √50 = 7.07 → √50 = 7.07 | 13 is not rounded |
| RATIO-9.01 s17 | "direct turns them up: new ÷ old": × 3 and × 8/10 → × 3 | 8/10 is an indirect factor |
| FRAC-7.07 s13 | Line 2 "3/8 × 8/3 = 1" → "4/1 × 1/4 = 1"; "whole numbers: write over 1, then swap": both lines → line 2; line 2 now shown at this note | Neither line had a whole number |
| FRAC-8.01 s14 | Line 1 "3/4 ↔ 4/3 : product 1" → "5 = 5/1 : reciprocal 1/5"; "whole numbers go over 1 first": both lines → line 1 | Neither line had a whole number |
| DEC-7.04 s13 | Line 2 "7.56 ÷ 4 = 1.89" → "9.3 ÷ 6 = 1.55" (s7) | "left over? add a zero and carry on": 7.56 ÷ 4 needs no zero |
| DEC-8.07 s13 | Line 1 "3.6 + 2.4 ÷ 0.4 = 9.6" → "2.5 × (4.2 − 1.7) = 6.25" (s5) | "brackets first": neither line had brackets. This is also the first practice question |
| RATIO-8.03 s16 | "write the order asked for": "→ /84" → the 48/84 < 63/84 < 70/84 line | "→ /84" is not an order |

Drawing: a highlight on a line of words that wraps now covers the first line too (`tile.css`). One-line highlights are sized as before.

### Doubtful, not changed

| Lesson | Note | Doubt |
| --- | --- | --- |
| DEC-7.01 | "a later digit can be worth more" | In 4.0753 the 7 is worth more than the 0 only |
| DEC-8.07 | "round only at the end" | Nothing on the line is rounded |
| FRAC-7.01 | "rewrite both, then compare the tops" | Line 2 has three fractions, not two |
| FRAC-7.10 | "cancel, multiply, then simplify" | Nothing cancels in 3/4 × 5/2 |
| POW-7.01 | "not times 2, not add 2" | Points at "7 × 2 = 14", which is not marked as wrong |
| POW-9.05 | "keep the base; divide the numbers in front" | p^7 ÷ p^3 has no numbers in front |
| RATIO-R.01 | "per cent means out of 100" | Points at 10 (30/100 already simplified) |
| WHL-7.02 | "join the groups with commas" | Line shows the groups split with bars |
| WHL-7.07 | "rule out 2, then test 3, 5 and 7" | Points at 29, where testing stops before 7 |
| WHL-7.08 | "move up or down to the first number that passes" | Line shows the result, no moving |
| RATIO-9.01 | "indirect turns the days down" | True where it points, but 8/10 now has no note |

Checked on all 84 recaps at 360x640, 360x740, 390x844 and 768x1024: each note's arrows land on its data lines, nothing hidden, no title cut off, no text on text, no crossings. Long-arrow warnings at 768: two new (FRAC-7.07, INT-8.01).
Screens: `buttons-overlaps-renders/overlaps/sheet-note-content-{1,2,3,4}.png`.
