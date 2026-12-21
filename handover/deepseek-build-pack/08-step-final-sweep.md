# Step 08: Final sweep of every screen (rule 82), then report

Run last. Read `01-context.md`, `handover/verification-table-2026-12-21.md` (the earlier sweep and what it left open) and `handover/handoff-redesign-verification-pass-2026-12-21.md`.

## Goal
Every screen in the app, learner, parent, payment and shared states (admin only for overflow), rendered at 360, 390, 768 and 1280, compared with its approved design file in `02-decisions.md` section A, fixed where it differs, and reported in one table. "The build passes" is never "done".

## Screens to render (mock the API with `page.route`; see `handover/render-scripts-2026-12-21/`)
- Public: `/login`, `/login/parent`, `/login/learner`, `/login/learner/pin`, `/login/learner/setup`, `/signup` (all onboarding steps), `/profiles` (normal, locked child, plan ended, add child), PIN screens, `/subscription-required`, 404 (the app's, on the dark stage), loading, error, offline strip, "Still there?" shared-phone screen, "Not me" sheet.
- Learner: home (all reasons), Lessons list (deck grid, deck sheet, prerequisite sheet), the player (every screen type in `02-decisions.md` rows "Lesson player layout" and "Other lesson screens"), round done 1A/1B/1C at all scores, go back a step, Learned, Deck complete, Mastered, No next lesson, My progress, Recommendations.
- Parent: home (every moment you can drive), pace, all subjects, subject, walk-through, report pages, Together time, Settings and each sub-screen, Plans (all outcomes), banner states.
- Admin: 15 pages, overflow only (admin was not redesigned).
Skip the marketing site (landing, about, blog, privacy).

## What to check on each
Dark ink stage (no white sheet except the question card, earned card and report paper); logo is the real one; Shantell notes with arrows pointing at their target; no red on learner answers; red errors elsewhere; one green 58px button; text 14px or more; no sideways overflow; no old components (four tabs, 4-box PIN, sunburst, Cards tab); copy rules in `01-context.md` section 4 (search the code for "one step at a time", "no password", "Level up", "New badge", "Lesson done!", "does not compare with a class").

## Output
1. `handover/deepseek-output/final-sweep-table.md`: screen | approved design file | matches / differs / missing | fixed | widths checked. Every screen in `handover/app-screen-inventory-2026-12-18.md` must have a row.
2. Screens only partly checked because the real backend is needed: list them.
3. A short "still open for Stiano" list (copy from `02-decisions.md` section C only what you hit).
4. Save the renders in `handover/deepseek-output/renders/<screen>-<width>.png` (keep them small; skip duplicates).
5. Fix what differs; do not start new work.
