# Step 05: Parent onboarding v2 (replaces today's /signup form)

Run after step 03 (the sample lesson uses the round 5 player). Read `01-context.md` and `02-decisions.md` (section A row "Parent onboarding", section D items 1 and 2) first.

**This step reuses the earlier prompt `handover/deepseek-onboarding-rebuild-2026-12-21.md` as its base.** Read that file; everything in it applies **except** the changes listed under "Overrides" below. Where the two disagree, this file wins.

## Goal
The parent onboarding agreed on 18 Dec (screens v2-01 to v2-12) was never built: `frontend/src/pages/landing/Signup.tsx` is still the 14 Dec form recoloured dark. Build the flow as one thing per screen, dark stage, centred headings, green pill button fixed at the bottom.

## Approved designs (open each image, one by one; they are the spec)
`app-concepts/i/v2-01-name.jpg`, `v2-02-grade.jpg`, `v2-03-subject.jpg`, `v2-04-pick.jpg`, `v2-05-q.jpg`, `v2-06-right.jpg`, `v2-07-value.jpg`, `v2-08-whatsapp.jpg`, `v2-09-code.jpg`, `v2-10-id.jpg`, `v2-11-consent.jpg`, `v2-12-handover.jpg`. The older `c1-*`, `c2-*`, `c3-*` images and `auth-direction-final.html` are superseded: do not use them.

## The flow, with what each picture shows
1. v2-01: "What's your child's first name?" (handwritten-style name card above the field). First name only, no surname.
2. v2-02: grade 7, 8 or 9.
3. v2-03: subject picker. Mathematics is the only subject built so far; the other subjects show "Coming later" (use the subjects the picture shows, no others). "Skip and set up first" as ghost text.
4. v2-04: "Pick a lesson to try", swipeable **real** lessons of the chosen grade (cards with the family art, title, "Grade 8 · Maths"; use `components/learner/cards/FamilyArt.tsx` and `LearnerCard.tsx`, lessons from `frontend/public/player-data/index.json`). Button "Try <lesson>" with arrow chip.
5. v2-05, v2-06: the parent **plays the whole sample lesson as the child**, with a yellow "Playing as <name>" chip and the real lesson player and real lesson content. **Use the round 5 lesson layout (step 03), not the layout drawn in v2-05** (v2-05 puts the answers on the card, which was replaced by the round 5 card-and-sheet layout). v2-06 is the right-answer state.
6. v2-07: "<Name> would finish it like this" with the next steps of the lesson and a Shantell note with an arrow pointing at the step it explains; buttons "Set up <name>'s account" and ghost "Finish the lesson first".
7. **Account details** (see Overrides) in the place of v2-08/v2-09.
8. v2-10: choose <name>'s Gradia ID: live "Free" / "Taken" check, 3 to 20 letters or numbers, no surname. Check with the existing `api.profiles.gradiaLookup(id)` (found = taken, 404 = free; see `LearnerWizard.tsx` around line 143).
9. v2-11: consent, two ticks, the real wording already in `Signup.tsx` (18 or older and parent/guardian; agree that Gradia Minds records the child's progress as set out in the Privacy & Child Data Notice, link to `/privacy`). The button "Agree and continue" is disabled until both are ticked.
10. v2-12: "Now hand the phone to <name>". The child then sets their own PIN and picks their avatar on first login (already built at `/login/learner/setup`). Do not rebuild that.

## Overrides (these beat the older prompt and the pictures)
- **v2-08 and v2-09 (WhatsApp number, 6-digit code) and the line "No password to remember" are NOT approved.** Parent login is email and password (decided 20 Dec). Keep these existing fields from `Signup.tsx` and place them where v2-08/09 sit, one thing per step, in the v2 look: name, email, M-Pesa phone, password and confirm, 18+ tick (v2-11), privacy tick (v2-11), WhatsApp opt-in tick (keep the existing wording and keep it unticked by default). Never write "no password" or promise any login method.
- Errors: **red `#FF6B73`** under the field they belong to (not yellow; open item O1, `01-context.md`). Success green.
- The sample lesson needs no sign-in. `LessonPlayerPage.tsx` calls `api.payments.getSubscription()` (needs a signed-in user) and the player posts answers. Add an optional `sample` prop to `LessonPlayer.tsx` / `useLessonPlayer.ts` that **disables every network call except reading `/player-data/*.json`** (no answer posting, no resume store, no subscription check, no learned-moment fetch) and, at the end of the sample, calls an `onFinish` callback instead of showing round done. Build a new `frontend/src/pages/landing/onboarding/SampleLesson.tsx` that loads the node JSON itself and renders `LessonPlayer` in sample mode. If the player cannot be separated from auth in a small, frontend-only change, **stop and report exactly what is needed**.
- The parent finishes the **whole** sample lesson (rule 48), not a taster.

## Account and child creation (critical area: stop conditions)
- Do not change `backend/`, auth logic, `useAuthStore` `register()`, the register payload, the database, parent-child links, payments, or the child setup route.
- Keep the `sessionStorage` draft behaviour already in `Signup.tsx` (name, email, phone and step only; **never store passwords or consent ticks**). Add the child's first name, grade, chosen lesson and Gradia ID to the draft (not secret).
- After `register()` succeeds, create the child with the existing `api.profiles.createChild({ name, grade, consent: true, gradiaId })`. **If that call needs a parent profile token or parent PIN that does not exist right after register, do not work around it.** Fallback: navigate to `/profiles` and open the existing add-child wizard prefilled with the child's name, grade and Gradia ID (frontend-only prefill in `LearnerWizard.tsx`), and report that you used the fallback.
- No new backend endpoint. If something else needs auth or schema changes, stop and report.

## Files you may change
`frontend/src/pages/landing/Signup.tsx` (rewrite), new files under `frontend/src/pages/landing/onboarding/` (one per step plus `SampleLesson.tsx`), `frontend/src/pages/auth-ui/AuthFrame.tsx` and `auth-ui.css` (only as needed; reuse their classes, do not add one-off styles), `frontend/src/components/learner/lessonplayer/LessonPlayer.tsx`, `frontend/src/pages/learner/player/useLessonPlayer.ts` (only for the `sample` mode), `frontend/src/pages/auth-ui/LearnerWizard.tsx` (only the prefill fallback), `frontend/src/App.tsx` (route only if needed). Everything else is out of scope.

## Design details
Dark stage, headings Encode Sans 600 28px/1.15 centred, body Lexend 16px/1.5 (never under 14px), notes Shantell Sans anchored with an arrow that points at what it explains, main button one per screen fixed at the bottom 58px, thin progress bar at the top, back arrow top left, the real colour logo centred (`<Logo variant="mark" tone="dark" />`). Fields 56px. No cards around content that does not need them (the white lesson cards and the consent rows follow the pictures). Phone first, then adapt to 768 and 1280 as a centred column; never squeeze a desktop layout onto a phone.

## Checklist
- [ ] Each of the 10 steps matches its picture (consent matches v2-11; v2-08/09 replaced by the account fields) at 360, 390, 768, 1280; no sideways overflow.
- [ ] Dark ink stage on every step; no white sheet; logo is the real one.
- [ ] Sample lesson uses real content and the round 5 layout; the parent can finish it; no network write happens in sample mode (verify in the browser network tab or by mocking and failing every `/api/**` call).
- [ ] No sentence promises or denies any login method; "no password" appears nowhere (`grep -ri "no password" frontend/src` finds nothing).
- [ ] Register payload unchanged (diff `register(` call arguments: identical keys).
- [ ] Draft behaviour kept; passwords and consent never stored.
- [ ] Gradia ID check live, 3 to 20 letters or numbers.
- [ ] Copy follows the rules in `01-context.md` (no pronouns for the child, no stock lines, no "live").
- [ ] `npm run build` passes.

## Report format
Table: step | picture | matches / differs / missing | fixed. Which fallback you used for child creation. Every file changed (path, one line). Anything that needed auth or schema (stopped). Handover note `handover/onboarding-v2-build-2026-12-21.md` listing files changed and why.
