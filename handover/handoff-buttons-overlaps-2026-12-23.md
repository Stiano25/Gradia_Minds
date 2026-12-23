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
- Doubtful recap notes, content only, not changed: listed in project files `handover/show-me/content-errors.md` ("Doubtful recap notes").
- Not tried on a real phone or a live backend. The card shifts once as a tall recap is fitted.
- Add-learner wizard outside sign-up was not rendered.

## Later the same day (c6c71aa0, being merged into the review branch)
- Recap notes named by the coordinator now point at one line, and three lessons got new wording or examples (INT-8.02, FRAC-7.07, FRAC-8.01). DEC-7.04, DEC-8.07, RATIO-8.03 and WHL-7.16 were also corrected.
- Lesson data lives in two copies: `frontend/public/player-data/` and `backend/concept-brain/lessons/`. Change both.
- Wrapped and fraction highlights are fixed in `tile.css`.

## Files to read
`handover/log-buttons-unification-2026-12-22.md`, `handover/log-overlap-fixes-2026-12-22.md`; project files `handover/buttons-overlaps-renders/`.
