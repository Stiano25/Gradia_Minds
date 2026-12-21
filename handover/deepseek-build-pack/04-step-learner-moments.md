# Step 04: Learner moments (round done, go back a step, Mastered, no next lesson), learner home check, first card, We do lines

Run after step 03 (it needs the merged player). Read `01-context.md`, `02-decisions.md` (section A rows "Round done", "Learned card and Deck complete", "Go back a step", "No next lesson, Mastered", "Learner home"), then `handover/handoff-finishing-moments-build-2026-12-19.md` and `handover/target-go-back-a-step-2026-12-20.md`.

## Goal
Everything the learner sees at the end of a round, a stuck run, a mastered lesson and a first login is the approved design, verified in a render, not assumed. Several of these were built from written handoffs only and **never opened in a browser** (`handover/verification-table-2026-12-21.md`: "Round done: not compared with 1B/1C", "Mastered: not compared").

## Approved designs (the spec)
- Round done 1A chat, 1B voice note, 1C story, "Start round 2", and "Show me" breakdown screens: open `app-concepts/finishing-moments/round3/index.html` in a browser (live phones, with a score switch) and use `round3/round-done.png`, `showme-ratio-question2.png`, `showme-ratio-step3.png`, `showme-fractions-question2.png`, `showme-fractions-step3.png`, `showme-fractions-again.png`. Generator source: `app-concepts/finishing-moments/round3/src/` (`build.py`, `shot.js`, `walk.js`).
- Score lines for every score: the table in `handover/round-done-parent-brainstorm/round-done-lines-v1.md` and `RoundMoments.tsx` (`LINES`). No mastery claim after one round; no blame on a low score; a special line for a perfect score; lines rotate by round number.
- Learned (2A) and Deck complete (3A): `round3/learned-card.png`, `round3/deck-complete.png`.
- Go back a step: no mock-up. Spec = "Agreed" section of `handover/target-go-back-a-step-2026-12-20.md`.
- Mastered and No next lesson: reuse the Learned card moment; Mastered = the card's level row reaches the top (`CardMoments.tsx`, `kind: 'mastered'`).
- Learner home: `app-concepts/group1/i/h1.jpg` to `h9.jpg` (nine real states, one image each; open `app-concepts/group1/index.html` for the caption of each).
- First card after first login: `app-concepts/i/v2-15-first.jpg` (see open item O10).

## Files you may change
`frontend/src/components/learner/celebrations/{RoundMoments.tsx,CardMoments.tsx,finishing.css}`, `frontend/src/components/learner/lessonplayer/{LessonPlayer.tsx,RoundStopStage.tsx}`, `frontend/src/pages/learner/player/{useLessonPlayer.ts,useLearnedMoment.tsx,types.ts}`, `frontend/src/components/learner/QuestNextCard.tsx` and `home/homeData.ts` (only to fix a difference found against `h1` to `h9`), `frontend/src/pages/landing/LoginLearnerSetup.tsx` (+ new `LoginLearnerFirstCard.tsx`) and `App.tsx` route for the first card.

## Forbidden
`backend/`, auth logic, `useAuthStore`, `LearnerFrame.tsx` structure (bottom bar stays Home and Lessons), schema. Lesson files and content. If a "Show me" jump needs a data change, see part C.

## Part A: verify and fix (do first)
1. Round done: render the round-done moment for scores 5/5, 4/5, 3/5, 2/5, 1/5, 0/5 on RATIO-8.01 and FRAC-8.03 at 360, 390, 768, 1280 (mock the round; `handover/render-scripts-2026-12-21/shot2.js` shows the pattern). Compare to 1A/1B/1C. 1A "Start round 2" must **start round 2** (open the next round's first question), not just post a message. All three formats rotate by round number. Fix differences.
2. Go back a step: make three misses in a row (and three misses in one round). Check against the "Agreed" list: a pause inside the lesson, heading and buttons agree (no "Go back a step" heading with a "Keep practising" button), lead action "Open that lesson" when the earlier lesson exists else "Keep practising here"; the three copy problems fixed ("take a short break" with only one button; "X is coming soon" promise; stacked 4 buttons at round end); at round end it is one extra choice inside the round-done moment (`RoundStopStage.tsx`); the step that tripped them is named when the last miss matched a listed mistake (`lastMissStep`), a version without a step otherwise.
3. Mastered: when the lesson reaches Mastered (catalog flag `mastered`), show the Learned card moment with `kind: 'mastered'` in the node player, using the same hook as Learned (`useLearnedMoment.tsx`: detect the flip from not mastered to mastered in the catalog). No schema change; if the data needed is not in the node catalog, stop and report.
4. No next lesson: after a Learned moment with no unlearned lesson after it, the card's follow-up button is not shown and the learner returns to Lessons (already coded: "Start the next lesson only if an unlearned lesson follows"). Render it.
5. Learner home: render the real states (the reasons are `continue`, `fix_gap` with "Helps with <stuck lesson>", `refresh`, `next_new`, `none` in `homeData.ts`; plus loading) at four widths and compare with `h1` to `h9`. Home is already built on main (commit 740a0a0); fix only differences. Bottom bar is Home and Lessons; "Not me" behind the learner's picture.
6. First card (O10): build `v2-15-first.jpg` as the screen after the child's PIN setup in `/login/learner/setup`: logo, the lesson card as a pencil sketch (`components/learner/cards/LearnerCard.tsx`, `FamilyArt.tsx`), heading "Your first card", the line "It's a sketch for now. Finish the 3 steps and it's coloured in and yours." (check the step count is real: use the real lesson's step count, else drop the number), green button "Start the lesson" with the arrow chip. **Drop the sentence about Forgot ID and WhatsApp** (parked). Lesson shown = the child's recommended first lesson from the existing home endpoint; if none, skip the screen and go to the home. Do not change auth.

## Part B: We do wrong-answer lines (optional, only after A is done and verified)
`handover/wedo-lines-out/*.json` (10 files, DEC-7.01 to DEC-8.06) hold, per We do item, the wrong answers, the failing step and a one-line explainer. The approved layout shows that line as the centred Shantell explainer on a We do miss (screen `v5-g.jpg`). Today the player has no field for them.
- Allowed: read the JSON in the export script `backend/question-generation/export-player.js` and write the lines into `frontend/public/player-data/<NODE>.json` as an optional field on each We do item; read it in `useLessonPlayer.ts`/`types.ts` and show it in the explainer when the learner's typed answer matches a listed wrong answer; otherwise use the item's `fallback` line, otherwise the existing text.
- Allowed backend file: only `backend/question-generation/export-player.js` (a build script, not runtime). Run `cd backend && npm run player:export` and commit the regenerated `frontend/public/player-data/*.json` for the 10 lessons only; `git diff --stat` must show no other lesson changed.
- If it needs a change to a lesson `.md`, `.screens.json`, the database or anything else, **stop and report**.

## Part C: "Show me" breakdown (report only unless trivial)
The approved "Show me question N / step k / again" breakdown screens (one idea per screen) are **not built**: today `onShowMe` is `window.location.reload()` (`LessonPlayer.tsx:309` and `:868`). Jumping to step k needs `stepId` on every iDo screen in `backend/concept-brain/lessons/*.screens.json` (1,203 screens, 76 lessons + 6 gold), which is a bulk content job. Do **not** edit those files. In your report: state how big the job is (count screens without `stepId`), whether `useLessonPlayer.ts` can start the Show me screens from the top without a reload, and make that small change if it is frontend-only ("Show me again" replays the lesson's Show me from the first screen without reloading the page). The rest stays open for Thursday.

## Checklist
- [ ] 6 scores x 2 lessons rendered at 4 widths; each matches 1A/1B/1C; no mastery claim after one round; low-score lines are marked draft in the report.
- [ ] "Start round 2" opens round 2 question 1.
- [ ] Go back a step matches the Agreed list; one render of the mid-round pause and one of the round-end version.
- [ ] Mastered shows the card's level row reaching the top; no next lesson shows no dead button.
- [ ] Learner home states match `h1` to `h9`; no Cards tab.
- [ ] First card screen built without the WhatsApp sentence; dark stage; Shantell font only for notes.
- [ ] Part B: only if A is verified; 10 lessons changed, no others.
- [ ] Dark stage everywhere; no red on any learner answer; 14px minimum text; no tick inside a right-answer button.
- [ ] `npm run build` passes (frontend); `cd backend && npm test` not made worse (report the count of failures before and after; the repo already has 13 failures that need Supabase).

## Report format
Table: screen | approved design file | matches / differs / missing | fixed | widths checked. Then: files changed (path, one line); what you could not verify (needs real backend); Part B and C results; "Assumed picks" (anything from open items you used).
