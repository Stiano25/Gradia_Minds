# Decision: learner and parent login (Gradia Minds)

Agreed with Stiano on 2026-12-11. This is a brainstorm only, no code was changed. Auth is a critical area, so **nothing may be built without Stiano's explicit go.**

## Goal
Let a child get in fast, especially on a parent's phone, without letting siblings do each other's work. The parent should rarely have to log in again.

## Agreed flow
**Login screen (any phone)** has two doors:
- "I'm a learner" (big, first)
- "I'm a parent" (smaller)

**Learner door:**
1. One box, "Your Gradia ID" (short username, e.g. `amani7`), then Next.
2. The child's name and picture show ("Hi Amani"), with a 4-digit PIN pad.
3. The learner home opens.

No email, no password and no OTP for children.

**Parent door:** phone or email plus password. SMS is used only for "forgot password". It costs about KES 0.40 to 0.60 per SMS ([source](https://techweez.com/2025/03/18/cheapest-bulk-sms-service-provider-in-kenya/)).

**Parent's phone (remembered):** the app opens straight on "Who's learning?". The child taps their face and types the PIN, with no ID to type. The parent stays signed in long-term.

**Someone else's phone (e.g. a teacher's):** nothing is remembered. There is a "Done" button and an idle auto-logout.

**The child's "Sign out" becomes "Not me".** It goes back to the picker and the parent stays signed in. "Not me" must never open the parent area without the parent's PIN or password.

**Where the ID comes from:** the parent sets it when adding a child. The parent's app always shows it and can reset the PIN. An optional "login card" goes in the child's exercise book.

## Decisions
- **The child's PIN stays.** It stops siblings doing each other's work. PIN sharing between siblings is accepted; the parent report shows odd patterns.
- **No QR codes.** A child can't scan a code on the same phone.
- **No OTP for kids.** It fails when the parent is busy.
- **Teachers come later.** A class code with a name picker will come with teacher accounts.
- **Don't depend on PWA install.** About 95% of Kenyan phones run Android ([StatCounter](https://gs.statcounter.com/os-market-share/mobile/kenya)), so Safari's 7-day storage wipe is minor.

## Current code facts (checked)
- `/` (Landing) never redirects a signed-in parent. Only `/login` sends them to `/profiles` (`frontend/src/pages/landing/Login.tsx:33-35`).
- The learner "Sign out" (`frontend/src/components/layout/LearnerFrame.tsx:159-161, 243-245, 266-271`) calls `logout()`, which clears the parent account token too.
- `switchProfile` (`frontend/src/store/useAuthStore.ts:235-237`) is defined but never called.
- Tokens: the account token lasts 30 days (localStorage). The profile token lasts 12 hours (sessionStorage). See `backend/utils/jwt.js:4-6`.
- PIN lockout: 5 wrong tries locks the profile for 15 minutes (`backend/family/services/profileService.js:144-151`). **Change this to a growing cooldown**, because a hard lock lets a classmate lock someone out on purpose.
- `authLimiter` allows 15 requests per IP per 15 minutes (`backend/middleware/rateLimiter.js:83-87`). A class on one phone or school wifi would hit it. Limits need to be per account and per device.
- There is no OTP in the code. There is no username field on users today; a Gradia ID needs a new column, which is a **schema change that needs Stiano's OK**.

## Next step
1. Draw the screens as phone mock-ups: login with two doors, Gradia ID, the PIN pad with "Hi Amani", "Who's learning?", and "Not me".
2. Then write a build plan.

The visual style of the existing login and signup design is in `/mnt/project-files/auth-direction-final.html` (Nov 22). Check it against the current design decisions before reusing it.

## Build log: backend

Branch feat/gradia-id-login. Backend only. The migration was NOT run. Nothing committed.

- `backend/database/migration_gradia_id.sql` (new): nullable `users.gradia_id text` plus a unique index on `lower(gradia_id)` where not null. Idempotent. Needs Stiano's OK before running.
- `backend/models/User.js`: `gradiaId` in `mapToModel` and `create`; new `findByGradiaId` (lowercases input, exact match on the lowercase column).
- `backend/family/services/profileService.js`: `gradiaId` added to `publicProfileUser`; new `normalizeGradiaId`, `generateGradiaId`, `lookupGradiaId`, `loginWithGradiaId`, `cooldownSecondsForFailures`; `createChildProfile` and `updateChildProfile` accept `gradiaId`. Pre-existing code changed: `enterProfile` lock check and PIN verify were refactored into shared `lockedResult` and `verifyPinAttempt`. The hard 5-fails/15-min lock is replaced by the growing cooldown (3 free, then 30s doubling, cap 15 min). Locked responses now include `retryAfterSeconds`; wrong-PIN `remainingAttempts` now counts free attempts (was out of 5) and the messages changed.
- `backend/family/controllers/profileController.js`: `gradiaLookupHandler`, `gradiaLoginHandler` (200, 401, 423, 404 for lookup).
- `backend/family/routes/index.js`: public `POST /api/profiles/gradia/lookup` and `/gradia/login`, registered before the `/:id` routes, behind `gradiaLoginLimiter`.
- `backend/middleware/rateLimiter.js`: `createRateLimiter` gets an optional `keyGenerator` (default unchanged); new `gradiaLoginLimiter` (30 per 15 min, key IP + lowercased gradiaId). `authLimiter` untouched.
- `backend/test/family-profiles.test.js`: old 5-attempt lockout test rewritten for the growing cooldown; create-child test now mocks `User.findByGradiaId`; four new Gradia ID tests.

## Build log: frontend

Not type-checked, built or screenshotted: `frontend/node_modules` is missing and packages may not be installed without approval. Only a syntax check (TypeScript transpile) of every changed file passed.

- `frontend/src/styles/login-flow.css` (new): all styles for the new screens (`lg-*` classes), taken from `/mnt/project-files/login-design/login-screens.html`.
- `frontend/src/components/auth/LoginPinPad.tsx` (new): reusable dots + custom pad, auto-submit on 4th digit, shake/clear on wrong PIN, cooldown countdown from `retryAfterSeconds`.
- `frontend/src/pages/landing/LoginParts.tsx` (new): phone column, brand, back button, and `useSignedInRedirect` (remembered parent goes to /profiles, admin to /admin).
- `frontend/src/pages/landing/Login.tsx`: now the two-door screen.
- `frontend/src/pages/landing/LoginParent.tsx` (new): old email + password flow, restyled, same `login()` call.
- `frontend/src/pages/landing/LoginLearnerId.tsx`, `LoginLearnerPin.tsx` (new): Gradia ID lookup (404 shows a kind message) and "Hi {name}" PIN screen.
- `frontend/src/App.tsx`: routes `/login/learner`, `/login/learner/pin`, `/login/parent`; `/` redirects to /profiles (admin to /admin) when an account token exists.
- `frontend/src/store/useAuthStore.ts`: `notMe()` (clears only profile session keys), `loginWithGradiaId()` (profile token, no account session); `enterProfile` now also passes `retryAfterSeconds`. `logout()` untouched.
- `frontend/src/lib/api.ts`: `profiles.gradiaLookup`, `profiles.gradiaLogin`, `gradiaId` on `createChild`; errors now carry `retryAfterSeconds`.
- `frontend/src/types/index.ts`: `gradiaId` on `FamilyProfile`.
- `frontend/src/pages/profiles/ProfilePicker.tsx`: restyled as "Who's learning?"; learner PIN uses the new pad; parent/admin still use the old PIN modal via a "Parent area" chip; optional Gradia ID field in add-child; kept sign out as "Not your phone? Sign out".
- `frontend/src/pages/parent/ParentSettings.tsx`: small "Gradia ID" line on each child tile.
- `frontend/src/components/layout/LearnerFrame.tsx`: "Sign out" became "Not me" (confirm sheet); account token -> `notMe()` then /profiles; no account token -> `logout()` then /login/learner.
- `frontend/src/components/layout/NotMeSheet.tsx`, `SharedPhoneGuard.tsx` (new): confirm sheet; "Done" button + 5-minute idle warning with 30s countdown (only when no account token).

Deviations: no forgot-password link exists today, so none was added. Parent "Print login card" and "Reset PIN" rows from screen 9 not added (Reset PIN already exists as a key button in ParentSettings).
