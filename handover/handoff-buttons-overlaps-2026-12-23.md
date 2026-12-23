# Handoff: matching buttons and fixing overlaps (23 December 2026)

## Goal (done)
One approved button everywhere, and no overlapping text or crossing arrows in the lessons.

## Branch
`fix/buttons-and-overlaps`, pushed. The coordinator arranges the merge.

## Decisions
- One shared button: `frontend/src/components/ui/MainButton.tsx` with `main-button.css`. Use it for any new main, ghost or back button.
- Recap notes point at every line the lesson's `targets` name, at every size.
- Short screens: recaps tighten to fit above the sheet (`Notes.tsx` `fitRecap`). A "More below" cue shows only if one still cannot.
- Layout code only; lesson wording and data were left alone, except one arrow target in POW-7.02.

## Open
- Notes whose lesson targets name a line the words do not seem to fit (content question, not changed): INT-8.01 s19 "size = the gap between the numbers"; INT-8.03 s17 "add a negative: move left"; INT-8.02 s16 "compare −8 and −2"; FRAC-8.01 s14 "whole numbers go over 1 first"; FRAC-7.07 s13 "whole numbers: write over 1, then swap".
- Not tried on a real phone or a live backend. The card shifts once as a tall recap is fitted.
- Add-learner wizard outside sign-up was not rendered.

## Files to read
`handover/log-buttons-unification-2026-12-22.md`, `handover/log-overlap-fixes-2026-12-22.md`; project files `handover/buttons-overlaps-renders/`.
