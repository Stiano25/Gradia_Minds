# Critical changes prepared, NOT applied (waiting for Stiano's OK)

None of these are in the code. Each needs his yes.

## A. Child sets own PIN and avatar on first login (decisions 2, 3)
- Frontend: remove the PIN step from `LearnerWizard.tsx:159-179` and the "You set it" review copy (:389-390); avatar picker (:399-403) moves to the child's first login (approved screens v2-13 to v2-15).
- Server: `profileService.js:339-411` stops requiring `pin` on child create (:366-370) and sets avatar default `avatar1` until chosen. New child-authenticated route, e.g. `POST /family/child/setup` (pin + avatar), added in `family/routes/index.js` beside the parent-only routes (:36-39). `/gradia/login` (:27) returns `needsSetup: true` when `pin_hash` is null.
- Database: none planned. A child with no `pin_hash` counts as first login. Check `User.js:115-137, 214-237` allows null `pin_hash`; if not, a migration is needed (would need a separate OK).
- Not touched: passwords, `parent_id` links, lockout rules (3 free tries, then 30 s doubling to 15 min).

## B. One PIN design (decision 16)
- Replace the 4-box `PinPad.tsx` and `PinBoxes` (used in ParentSettings) with the dots and keypad of `LoginPinPad.tsx`. Frontend only, but it is in the auth path. Lock messages already match the server.

## C. Plans and M-Pesa (`Plans.tsx`, `SubscriptionBanner.tsx`)
- Plans as large selectable rows, prices from the API, "Pay KSh X with M-Pesa", full-screen "Check your phone" with confirmed / cancelled / timeout / failed outcomes; banner as a thin yellow strip (no red). Presentation only, but payment screens, so held.

## D. Deck-complete / Learned signal (finishing moments)
- Backend needs a "just reached Learned / level rose" signal and a per-lesson level. Today deck-complete uses `completed` and Mastered uses the catalog's `mastered` flag. Touches learner progress data, not auth.

## E. "Not me" behind the learner's picture (decision 10)
- Needs profile data passed into `NotMeSheet` through `LearnerFrame` (other family avatars). "Not me" signs the child out, so it is auth-adjacent.
