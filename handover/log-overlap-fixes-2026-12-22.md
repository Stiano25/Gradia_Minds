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
