# Plan: profiles page redesign (visual only)

Status: waiting for Stiano's OK. Branch when approved: `fix/profiles-page` off `feat/pilot-round-1`.

## Page
- Route `/profiles`, `frontend/src/pages/profiles/ProfilePicker.tsx`.
- Also restyles `frontend/src/components/auth/PinPad.tsx` (only used here) and `frontend/src/components/auth/AvatarPicker.tsx` (also used by Parent Settings, so the new avatars show there too).

## Brand to follow (Gradia Minds)
- Logo: `<Logo variant="horizontal" tone="light" />` from `components/brand/Logo.tsx`.
- Colours (`styles/globals.css` 58-74): green #05BE55, deep #038A43, mint #E7F9EE, ink #14111F, yellow #FFC81E (accent only, always with ink), greys #F2F1F6 / #E2E0EC / #4A465C, error #D93B4A.
- Type: Encode Sans 600 headings (tight tracking), Lexend body, 18px minimum body.
- Icons: lucide-react.
- Buttons: 20px radius, chunky bottom shadow `shadow-[0_5px_0_#038A43]` like LearnPath.

## Changes
1. Background: white, with a soft mint wash at the top. Drop #F0F7FF.
2. Header: new logo replaces the indigo graduation cap and "EduVibe" text. "Parent settings" and "Sign out" become quiet text buttons with lucide icons (Settings, LogOut) in ink/grey.
3. Heading "Who is learning today?" in Encode Sans 600, ink.
4. Profiles: no cards. Each profile is a large round avatar with the name under it and a small label ("Grade 7", or "Parent" with a lucide Users icon instead of the family emoji). Hover/focus: green ring and a small lift. Locked: small lock badge on the avatar corner instead of the dark overlay.
5. Add child: dashed grey circle with a Plus icon and "Add a child" under it (still hidden at 6 learners).
6. Avatars: emojis replaced (see decision). Stored avatar keys stay the same, so no data change.
7. Error box: Gradia error colours with an AlertCircle icon.
8. Footer: "© 2026 Gradia Minds · Pilot programme", "Maths pilot".
9. Dialogs (PIN entry, parent PIN setup, Add child): stay as dialogs (a dialog needs a panel), restyled: indigo to green/ink, emoji titles to lucide icons, ✕ to lucide X, ⚠️ to AlertTriangle, green primary buttons, selected grade in green. Consent wording unchanged.

## Not touched
- ProfilePicker logic lines 37-135 (loading profiles, PIN checks, create child, navigation), the Settings/Sign out handlers, `lib/api.ts`, `store/useAuthStore.ts`, `AccountRoute`, routes, backend.

## Open decision
- Avatar style: (A) initial letter on a brand-coloured circle, colour picked from the saved avatar key; or (B) a lucide icon per saved avatar key (rocket, star, owl/bird, compass, trophy, lightbulb...). Lucide has no lion, cheetah or dolphin, so some would change animal.

## Done means
- Page and dialogs show no emojis, no old logo, no indigo; profiles are not boxed in cards.
- Clicking a profile, PIN entry, parent settings, add child and sign out all work exactly as before.
- `npm run build` passes in frontend.
