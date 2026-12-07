# Task 5b: Fix the review of task 5

Work on the existing local branch `feat/review-checkins-school-order` (check with `git branch --show-current`; if it is different, stop and tell me). Task 5 is `05-review-checkins-school-order.md`; all of its rules and its "Do NOT" list still apply. Do not run SQL, do not push, do not use `git add -A` or `git add .`. Do not change school order, the backend or the SQL file.

Files: `frontend/src/pages/learner/player/useLessonPlayer.ts`, `roundPlan.ts`, `roundPlan.check.mjs`, and `frontend/src/components/learner/lessonplayer/LessonPlayer.tsx`.

## Fix these

1. **Extras missing on a return visit.** Extra lessons are prefetched only by the summary-screen effect. A learner whose saved `roundCount` is 1 or more and starts a round with "skip to rounds" or after the You do check has an empty `extraNodes`, so every extra silently becomes a question from this lesson. Also prefetch the next round's extras before the round can start (on lesson open and during the intro, I do, You do, confirm and We do screens), once `index` and the user id are available. Use the same plan for prefetching and for `newRound` (same node ids). Never block or delay the lesson; do not fetch the same file repeatedly.

2. **Stuck blank screen after refresh.** In the extras-loading effect, when the CURRENT slot's file fails to load, the slot is changed to `node` first, so the `slot.kind !== 'node'` check is then false and `current` stays null for ever. Whenever `current` is null after loading (failed file or missing question id), pick a question from this lesson and add it to `asked` and `qs`.

3. **Extras lost after refresh outside the round screen.** That effect runs only when `phase === 'round'`. A refresh on `stepDown` or `practice` then drops the later extra questions. Load them in any phase that has a round, so the same 5 questions come back.

4. **Wrong total.** In a round, a first answer with the right value in the wrong form (`sameValue`) sets `attempt: 1` without adding to `total`, so the summary can read "3 out of 4" with no probe at all. A `node` or `review` question must always count once in the total; a second-try success still adds no score; a probe not right on the first try stays out of both.

5. **Step-down screen lost after question 5.** `next()` now finishes the round before checking the step-down condition. Before this branch, the step-down screen could also appear after question 5, and "Keep practising here" then showed the results. Restore that order, and make `proceed` call `finish` when there is no next slot.

6. **Extra questions change targeting.** Moving to an extra slot sets `lastMissStep: null`, so the next question from this lesson no longer targets the missed step. An extra slot must not change `lastMissStep` or `lastTemplate`. Make sure "Practise this step" never appears on an extra question and the extra walkthrough does not use this lesson's `lastMissStep`.

7. **Check-ins asked only once ever.** `confidenceAsked`, `roundCheckinAsked` and `tappedLine` are stored in the long-term lesson storage (`Saved`), so "How sure are you?" never returns on this device. And "How was this round?" uses `roundCount === 1`, which is true only on the first visit. Remove all three from `Saved` (ignore old stored values), keep them only in component state and the resume snapshot, and add a per-visit round counter (also in the resume snapshot) so the first round summary of every visit asks "How was this round?". Keep `round_number` in the saved check-in as the real `roundCount`.

8. **Typed answer disappears.** When the You do check waits for the stars, the input is cleared, so after a wrong answer the box is empty. Before task 5 the typed answer stayed. Keep it.

9. **Review date reset.** `markPractised` writes `lastReviewedAt: null`, so a lesson looks "never reviewed" each time a round is finished on it. Keep the existing `lastReviewedAt`.

Do not raise `RESUME_VERSION` unless the snapshot shape needs it; if you add a field, make it 3.

## Done when
- Put any new logic that can be pure (total scoring including the wrong-form first try, keeping `lastReviewedAt`) in `roundPlan.ts` and cover it in `roundPlan.check.mjs`.
- `npm test` in `backend` passes, `npm run build` in `frontend` is clean, every `*.check.mjs` in the player folder passes.
- For each of the 9 fixes, tell me in one line what you changed and where.
- One commit: `Lesson player: fix review slots, round total, resume and per-visit check-ins`. Do not push.
