# DeepSeek prompt: rebuild parent onboarding to the agreed design (2026-12-21)

Paste everything below the line into DeepSeek, with the file scope attached. Branch: feat/onboarding-rebuild. Review the result before committing.

---

## Why this exists
The parent onboarding agreed on 18 Dec (screens v2-01 to v2-12 in project files app-concepts/i/) was never built. frontend/src/pages/landing/Signup.tsx is still the 14 Dec form (name, email, M-Pesa number, password, consent), only recoloured dark. Rebuild the flow to the agreed screens.

## Read first (do not skip)
- handover/app-redesign-record-2026-12-18.md, section "Parent onboarding"
- handover/design-instructions-remaining-screens-2026-12-20.md, section 0 (the design system) and section 4
- handover/build-log-agreed-redesign-2026-12-20.md (what the learner side already does)
- Look at the images app-concepts/i/v2-01-name.jpg to v2-12-handover.jpg, one by one. They are the spec.

## The agreed flow (one thing per screen, dark stage, centred headings, green pill button fixed at the bottom)
1. v2-01 Child's first name ("What's your child's first name?", handwritten-style name card above).
2. v2-02 Grade 7, 8 or 9.
3. v2-03 Subject picker. Mathematics is the only live one; English and Science show "Coming later". "Skip and set up first" as ghost text.
4. v2-04 "Pick a lesson to try": swipeable real Grade lessons (cards with art, title, grade). Button "Try <lesson>".
5. v2-05, v2-06 The parent plays the sample lesson as the child ("Playing as <name>" chip). The parent finishes the whole sample lesson (record rule 48), using the real lesson player and real lesson content, not a mock.
6. v2-07 "<Name> would finish it like this": what the parent just saw, with a note (Shantell Sans, arrow pointing at the thing it explains). Buttons "Set up <name>'s account" and ghost "Finish the lesson first".
7. Parent account details (see the conflict below).
8. v2-10 Choose <name>'s Gradia ID (live "Free" / taken check, 3 to 20 letters or numbers, no surname).
9. v2-11 Consent: two ticks with the real consent wording already in Signup.tsx and the Privacy & Child Data Notice link. Button stays disabled until both ticked.
10. v2-12 "Now hand the phone to <name>". The child then sets their own PIN and picks their avatar on first login (already built: /login/learner/setup). Do not rebuild that.

## Conflicts with the older screens. Follow THESE, not the pictures
- v2-08 and v2-09 (WhatsApp number, 6-digit code) and the line "No password to remember" are NOT approved. Stiano decided on 20 Dec: parent login is email and password for now, WhatsApp is parked. Keep the existing fields from Signup.tsx (name, email, M-Pesa phone, password and confirm, 18+ tick, privacy tick, WhatsApp opt-in tick) and place them where v2-08/09 sit, one thing per step, in the v2 look. Never write "no password" anywhere.
- No red. Errors are yellow (#FFC81E), under the field they belong to.

## Hard limits (critical area)
- Change presentation and flow only. Do NOT change: backend/, auth logic, useAuthStore register(), the register payload, database or migrations, parent-child links, payments, the child setup route.
- Keep the sessionStorage draft behaviour (never store passwords or consent).
- The child's profile is created after the account exists, as today. If the sample lesson needs data that exists only after sign-in (the player may need a token or a child profile), STOP and report exactly what is needed instead of changing auth. A read-only sample route is allowed only if it already exists; do not add backend endpoints.
- If anything else needs auth or schema changes, stop and report.

## Design system (fixed)
- Background: radial-gradient(120% 70% at 20% 0%, #2A2540 0%, #18151F 55%, #100E16 100%). Text #F3F2F7, secondary #B9B6C6.
- Headings Encode Sans 600, 28px/1.15, centred. Body Lexend 16px/1.5, never under 14px on phones. Notes: Shantell Sans.
- Main button: one per screen, fixed at the bottom, 58px, fully rounded, green gradient #14D466 to #04AE4D, ink #14111F text; arrow chip only on forward actions. Fields 56px, #221F2C, 1.5px #4a4659 line, green line on focus.
- Thin progress bar at the top; back arrow top left; the real Gradia colour logo centred at the top.
- Reuse AuthFrame / auth-ui.css where they fit; do not add one-off styles. No cards around content that does not need them.

## Files in scope
frontend/src/pages/landing/Signup.tsx (rewrite), frontend/src/pages/auth-ui/AuthFrame.tsx and auth-ui.css (only as needed), new files under frontend/src/pages/landing/onboarding/ for the steps, frontend/src/App.tsx (route only if needed). Everything else is out of scope.

## Done means
- npm run build passes.
- Every step rendered at 360, 390, 768 and 1280 wide, no sideways overflow, compared with its v2 picture.
- A table: screen, v2 picture, matches / differs / missing, fixed.
- A short handover note in handover/ listing every file changed and why. Report anything left out.
