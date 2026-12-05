# Handoff: states and feedback, next steps

Branch: feat/answer-states (off feat/ui-redesign). Not merged, no PR yet.
Commits: e2344d7 (chunk 1 answer moments), a815012 (chunk 2 celebrations), 66721a1 (chunk 3 pages and system states), plus the overlapping-notes fix (see bottom).
Spec: handover/states-and-feedback-build-brief.md, decisions: handover/states-and-feedback.md, mockups: handover/mockups/states-feedback/src2.html and round1.html.
Preview states live in frontend/src/pages/dev/PlayerPreview.tsx. Screenshots: handover/ui-redesign/screens/states-c1-*, c2-*, c3-*.

## Not checked (do these first)
- Run the FULL fit-check (handover/ui-redesign/fit-check.mjs) on a quiet machine. The full run stalled in chunk 3; `right` at 360x640 failed twice then passed (suspected timing flake).
- Watch motion and timings against the board (screenshots only caught end states): star spin and falling symbols, countdown, wobble, line draw, strip lift, unlock burst.
- prefers-reduced-motion in a real browser (rules written, never run). Sounds (ding / hmm / thud) never heard.
- Real logged-in home page (test login timed out in chunk 3): check resume card, greeting bubble, loading build-up.
- Real error and empty pages inside the app frame (only preview versions seen). Open the captured states-c3-real-badges-* and states-c3-real-lessons-* shots.
- Unviewed shots: round-strong 360x640, round-mixed laptop, round-tough phone, round-ask laptop, win-nonext phone, lock-locked phone, lock-plan laptop, prob-offline phone, load-slow laptop, resume-plain phone, greet-ask laptop, empty-progress (both sizes), streak3/streak10/close-round/close-whole/wrong-plain/check-wrong.

## Not done (need data or a wiring decision from Stiano)
- So close: no close-answer detector exists (sign slip, rounding slip, slip position, hint, number-line picture). Preview only; whole answer circled when slip unknown.
- Why-line on right answers: no per-step why text; falls back to effort lines.
- Saving mark and "couldn't save" strip: built, but the answer queue gives no pending/failed signal, so only offline/back-online run live.
- Resume step: recommender gives no step, so `at` is always 0 (no segments). "Start again" exists only for lessons in the lesson player, none for database lessons.
- Empty pages: "0 of 1 lesson to your first badge" row only in preview (no real lessons-done count). No Quick round button on "all done" (no endpoint). Badges empty wording kept as "Finish every lesson in a unit to earn one." (badges are per unit).
- Level up, mastered, unlock row and plan card: preview only (no events, no mounted place). SubscriptionRequired left alone (payments-adjacent).
- Badge earned (UnitCompleteCelebration) is wired but not mounted anywhere.
- Next up row: no next-lesson data, so the bottom shows only "Back home".
- Round done: per-question results unavailable (discs show right first, then wrong, never close). "Practise step N" and "Strong round next step" just start another round; "Show me again" reloads the page (stopgap).
- Icons C: only StatusTile added (shown in the `icons` preview); step-pill icons not restyled.
- Wobble of the last loading piece only on the home card, player and preview; catalog pages only get the slow note.
- Phone player strip is in the page flow, so auto-fit shrinks content to make room.

## Cleanup
- Unused: CheckPop, Sparks, old .tl-sum* styles, .lp-state/.lp-err/.lp-empty rules, ignored props maxBand/missCounts on LessonPlayer.
- Tracked fit-*.png files are rewritten by the fit-check; do not commit them unless intended.

## Next steps
1. Full fit-check and the motion/reduced-motion review above.
2. Decide with Stiano which data gaps to fix (these touch lesson logic or backend, so ask first): close-answer detector, why-lines, answer-queue saving signal, resume step, next-lesson data, per-question round results.
3. Open the PR to feat/ui-redesign when Stiano approves.

## Notes overlap fix
Commits 9f977ec and 600fc8f (Notes.tsx): notes placed in the stage own pixels so auto-fit zoom cannot push them onto digits; later notes and arrows avoid earlier arrows. Re-check on real lessons (INT-9.02 screen 8) at 360x640, 385x629, 390x844 and 1280x800 in the next thread.

## Update (later thread)
- Done and pushed: answer-queue saving signal (mark while sending, strip when a send fails); real per-question round results in the star; next-lesson row on the database lesson win screen (catalog recommended lesson, else next unfinished in the family); unused code cleanup. Fit-check: 21 states passed, runner: handover/ui-redesign/run-fit-each.sh.
- Still waiting on decisions: so-close detector, why-lines, resume step. Notes fix on real INT-9.02 screen 8 still not checked (needs a signed-in browser and taps through screens 1 to 7).
- Not done: next-lesson row for the lesson player (lesson-player win has no next data), in-browser check of all of the above.

Final notes commits: da72002 (code) and 6dafa41 (69 notes-*.png). Not verified: notes that appear only after an interaction (tap notes, "flipped to plus!", recap), real phone / real DevTools zoom, INT-9.03 and INT-9.04 after the last fix, POW-9.04 at 1280x800 after the last fix, full fit-check at 360x640. INT-9.02 screen 8: "of -3" sits above the (-3) (no room below), short arrow stub, no overlap. CSS zoom also skews getBoundingClientRect in Counters.tsx and BuildJoin.tsx drag maths (untouched).
