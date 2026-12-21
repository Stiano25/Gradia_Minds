# Step 03: Lesson player (round 5), Lessons list as decks, Learned and Deck complete in the node player

Read first: `01-context.md`, `02-decisions.md` (section A rows "Lesson player layout", "Other lesson screens", "Lessons list = decks", "Learned card (2A) and Deck complete (3A)"), and `handover/handoff-lesson-player-decks-2026-12-21.md` (the previous builder's full handoff: what was built and the exact checks left).

## Goal
Bring the already-built branch `feat/lesson-player-decks` onto your work branch, verify every changed screen against its approved design at four widths, fix what differs, and leave the work committed on `feat/deepseek-build`.

What that branch contains (3 commits, built from a handoff, **never viewed in a real run**):
1. Lesson player re-skin to round 5: dark stage, white question card, answers and keypad in a bottom sheet, centred Shantell explainer replacing the other options, one green main button, "Try again" after a miss.
2. Lessons list rebuilt as deck cards, deck sheet, and the A2 "A lesson that may help first" sheet.
3. The approved Learned card (2A) and Deck complete (3A) wired into the Grade 7 to 9 node player; old sunburst win screens and the badge screen removed.

## Approved designs (open each one; they are the spec)
- Lesson layout: `app-concepts/round5/index.html`, `app-concepts/round5/i/v5-a.jpg` to `v5-g.jpg`. Ignore the words "similar one" in `v5-d`, `v5-e`: the button says **Try again**.
- Other lesson screens: `app-concepts/group2/index.html`, `app-concepts/group2/i/l1.jpg` to `l15.jpg`.
- Decks: `app-concepts/group1/i/c1.jpg` (deck grid), `c2.jpg` (deck sheet), `a2.jpg` (prerequisite sheet). Do NOT build `a1`, `b1`, `b2`.
- Learned and Deck complete: `app-concepts/finishing-moments/round3/learned-card.png`, `deck-complete.png`, and the live page `round3/index.html` (open it in a browser and play 2A and 3A).
- Generators for exact values: `app-concepts/src/v5.py`, `g1.py` (lines ~150 to 260), `g2.py`, `common.py`. Do NOT use `c1.py`.

## Files you may change
Frontend only:
- `frontend/src/components/learner/lessonplayer/*` (LessonPlayer.tsx, QuestionPaper.tsx, AnswerInput.tsx, IDoScreens.tsx, FeedbackSheet.tsx, Dock.tsx, Keypad.tsx, player.css and the other files in that folder)
- `frontend/src/pages/learner/LessonCatalog.tsx`, `frontend/src/styles/lesson-decks.css`, `frontend/src/components/learner/catalog/Sheet.tsx`
- `frontend/src/pages/learner/player/useLearnedMoment.tsx`, `LessonPlayerPage.tsx`, `useLessonPlayer.ts` (only to fix a defect found by a check)
- `frontend/src/components/learner/celebrations/CardMoments.tsx` and `finishing.css` (allowed now: the sibling thread that shared these is finished; log every edit in `handover/deepseek-build-log.md`)
- `frontend/src/components/learner/cards/*` (keep main's versions if both branches changed them)
- `frontend/src/App.tsx`, `frontend/src/lib/api.ts` (small edits only)

## Forbidden (stop and report)
Anything under `backend/`, auth, payments, schema, migrations, `LearnerFrame.tsx` and `learner-home.css` (the learner home and dark frame were just merged to main: keep main's version on any conflict). Do not change lesson content or lesson files.

## Steps
1. `git checkout main && git pull && git checkout -b feat/deepseek-build` (skip if it exists). Then `git merge origin/feat/lesson-player-decks`. On conflicts: **keep main's version** of `LearnerFrame.tsx`, `LearnerPage.tsx`, `QuestNextCard.tsx`, `Dashboard.tsx`, `homeData.ts`, `learner-home.css`, `Shell.tsx`; **keep the branch's version** of everything in `components/learner/lessonplayer/`, `LessonCatalog.tsx`, `lesson-decks.css`, `celebrations/Celebrations.tsx` and `celebrations.css` (old win screens removed), `useLearnedMoment.tsx`. In `PlayerPreview.tsx` and `App.tsx` keep both sides' intent (main removed the Cards route; the branch removed the unit-complete celebration route/uses). `cd frontend && npm run build` must pass.
2. Start `cd frontend && npx vite --port 5199`. Use `handover/render-scripts-2026-12-21/` (`shot2.js` for the player, `decks.js` for the lessons list, `learned.js` for the Learned moment) with a mocked learner (Grade 8). Render at 360x800, 390x844, 768x1024, 1280x800 (see "Not yet viewed" list below).
3. Compare each render with the approved image and fix differences. Order: round 5 screens (tap, quick check, right, not yet, We do typed, reveal, We do miss); then group 2 screens; then deck list, deck sheet, prerequisite sheet; then Learned and Deck complete.
4. Fix, in `CardMoments.tsx`/`finishing.css`: the Learned card's step rows overflow (first row clipped at the top, long labels cut), and the Deck complete cards sit in a wrapped grid instead of the concept's fan (see `round3/deck-complete.png`).
5. The page paints its own dark background for the Lessons list with a `::before` layer tuned to the old frame. The frame is now dark (main). Remove the layer if the frame already provides the stage, otherwise re-tune the offset; there must be no seam or hairline at the frame's rounded corner at 1280.
6. Confirm `/learner/lessons` reads the router state `{ justLearned, deckComplete }` that the player sends after "Add to my deck" and plays the card landing on its deck. If it does not, add it (frontend only).
7. Logic you cannot test against the real backend: with mocked API responses drive these paths and note which you could not drive: lesson flips to learned within the 3 catalog retries; lesson already learned (no card); catalog fetch fails (round-done exits normally); step-back stop (`RoundStopStage`). A real-run check against Supabase is for Thursday: list it in the report.
8. Add to `handover/app-redesign-record-2026-12-18.md` (end of file) a short section "Lesson player, decks, Learned (21 Dec)" with the decisions in `02-decisions.md` section B, and delete the deck-verdict question from `handover/decisions-to-answer.md` if it is still listed. Commit: "Merge lesson player, decks and Learned moments; fix card moment overflow and deck frame seam".

## Not yet viewed by anyone (view and fix these first)
Round summary and round-stop screens inside the new dark player for all scores 5/5 to 0/5; the "So close" sheet; the We do fix-walk; counters, build and join screens at 768; intro at 768; press-to-reveal at 768; deck list, sheet and prerequisite sheet at 768 and 1280.

## Known deviations (accept unless they look wrong against the image)
Step chips hidden on question screens (the "Step n: ..." line stays); "Yes!/Not that one" bar and the green CorrectSheet headline hidden by the explainer; plain buttons have no arrow chip; no "1 of 2 tapped" counter (the app has no such text); a wrong quick-check choice needs a "Try again" tap before choosing again; the prerequisite sheet says "Maths" as a fixed label because nodes have no subject field.

## Checklist (tick each in your report)
- [ ] Dark ink stage, no green top band, no white sheet anywhere except the question card and the earned card.
- [ ] Question 30px and ratio 52px in Encode Sans on the card; answers only in the bottom sheet; one fixed green button 58px with ink text.
- [ ] Right: chosen option solid green and the card shows the converted result (e.g. 600 g : 2000 g in green); not yet: option yellow; **never red**.
- [ ] Explainer Shantell Sans 22px, centred, coloured to the result, replaces the other options; on a We do miss it replaces the keypad; the next step is "Try again" with the arrow chip.
- [ ] Typed answers: keypad in the sheet includes the "and" key; fraction answer uses the stacked slot.
- [ ] Deck grid, deck sheet with fixed "Start <lesson>" button, A2 prerequisite sheet with Shantell yellow line, "Do that first", and "Start anyway" link. No Cards tab anywhere.
- [ ] Learned card: pen inks the card, "Add to my deck"; Deck complete after the last lesson of a family; no sunburst screens left (`grep -r "Level up\|New badge\|Lesson done!" frontend/src` finds nothing in app code).
- [ ] 360, 390, 768, 1280 rendered; no sideways overflow; body text 14px or more.
- [ ] `npm run build` passes; no new console errors.

## Report format
Branch and last commit; a table: screen | approved design file | matches / differs / missing | fixed | widths checked; list of conflicts and how resolved; what you could not drive (needs real backend); files changed (path, one line each); anything left out and why. No whole-file or long diff pastes.
