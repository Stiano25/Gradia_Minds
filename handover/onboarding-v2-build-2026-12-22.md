# Parent onboarding v2: build note (22 Dec 2026)

Branch `feat/onboarding-v2`. Replaces the `/signup` form with the agreed one-thing-per-screen flow.

Order: child's name, grade, subject, pick a lesson, whole sample lesson, recap, parent name, email, M-Pesa phone (WhatsApp tick), password, Gradia ID, consent, then `register()`. "Skip and set up first" goes from subject to parent name.

## Files and why
- `frontend/src/pages/landing/Signup.tsx`: rewritten as the step flow. Register payload has the same keys and values as before. The draft also keeps child name, grade, lesson, Gradia ID; never passwords or ticks.
- `frontend/src/pages/landing/onboarding/` (new): `OnbFrame`, `ChildSteps`, `PickStep`, `SampleLesson`, `RecapStep`, `AccountSteps`, `GidStep`, `ConsentStep`, `Handover`, `prefill`, `onboarding.css`.
- `components/learner/lessonplayer/LessonPlayer.tsx`: optional `sample` prop (yellow chip, X back to lesson pick, no queues, no end-of-round screens).
- `pages/learner/player/useLessonPlayer.ts`: sample mode sends nothing and reads or writes nothing on the device.
- `pages/learner/player/useLearnedMoment.tsx`: `off` option. Needed because the hook reads the lesson catalog as soon as a lesson opens.
- `pages/auth-ui/LearnerWizard.tsx`: prefill after sign-up and the hand-over screen. Only new lines, apart from the sign-out handler.

## Fallback used for adding the child
Adding a child needs a parent profile token, which does not exist right after sign-up. So sign-up goes to `/profiles`, the parent sets a PIN, and the existing add-learner wizard starts filled in (`sessionStorage` key `gradia-onboard-child`, cleared once the child is added or on sign out).

## Left out or different from the pictures
- v2-08 and v2-09 (WhatsApp number and code) are replaced by the account fields.
- Removed: "Today only Mathematics is live, so this step is skipped", "Forgot sends it to your WhatsApp", "Finish the lesson first".
- The logo is the mark only (spec: `Logo variant="mark"`); the pictures also write "Gradia" beside it.
- The pictures show no progress bar; the written spec asks for one, so there is one.
- The avatar in the chip and on the hand-over screen is the fixed drawing from the pictures (`coder-f`).
- The lesson list shows every lesson of the grade, with at most five dots.
- The wizard still asks its own consent tick after the sign-up consent.

## Checks
`npm run build` passes. Playwright with a mocked API walked the whole flow including the whole `RATIO-8.01` lesson: no `/api` request and no `localStorage` write during the sample. Renders of each step at 360, 390, 768, 1280x800 and 1280x640 are in the project files, `handover/onboarding-v2-renders/`. Not run against a real backend. Only `RATIO-8.01` was played; lessons with drag screens were not tried in sample mode. No real phone.

## Single consent after sign-up (branch `fix/onboarding-single-consent`)

Replaces "The wizard still asks its own consent tick" and the prefilled wizard steps above.

- After sign-up and the parent PIN, the child is added from what onboarding collected (`consent: true` from the onboarding ticks), then the hand-over screen. No repeat screens.
- The consent mark is held in memory only and tied to the parent who registered; it is never stored. After a refresh, one screen asks for the tick again.
- A missing or taken Gradia ID asks for the ID only. A failed add shows "Try again"; the parent's children are checked first, so no second child is made.
- Adding a later child uses the full form as before. Birth month and year now start empty and are sent only if chosen (before, Jan 2012 was sent silently).
- `createChild` now sends `notice_version` from `frontend/src/lib/noticeVersion.ts` (before, the server recorded its default `2026-11-27`). No backend change.
- The child's name needs at least 2 characters on the first onboarding screen, as the server requires.
- Checked with a mocked API only. Renders: project files `handover/single-consent-renders/`.
