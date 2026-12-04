# Spec: profiles page, final design (approved by Stiano 2026-12-04)

Mockup: handover/mockups/profiles/index.html (artifact "Profiles Page Build", https://claude.ai/artifact/KgYTq6hhByY6Ed1Ln7QRcn).
Choices: 1B green stage, 2B logo icon, 5B parent apart + Manage profiles, 6A ghost add tile + lock badge. Details: Green to deep stage, a few big logo squares, bigger white logo icon at the TOP LEFT, thin line, outline Manage button, ink lock badge, lift + white frame hover, pop-up PIN. Sign out text and icon and the PIN close icon made bigger.

Visual only. All handlers and data flow in ProfilePicker.tsx stay the same (load profiles, tile click, PIN submit and navigation, parent PIN setup, create child, sign out, Parent Settings opening the parent PIN).

## Page (ProfilePicker.tsx)
- Full screen stage, white text: `background: radial-gradient(120% 90% at 50% 0%, #05BE55 0%, #038A43 75%)`, relative, overflow hidden. No white header bar and no footer.
- Background: about 5 big rounded squares (white, opacity .13, radius 26%, rotated -14deg, 120 to 210px), absolutely placed near the edges, pointer-events none, aria-hidden.
- Logo: `<Logo variant="mark" tone="white" />` top-left (top/left 28px desktop, 16px mobile), height 72px desktop, 36px mobile.
- Sign out: top-right, LogOut icon (1.25em) + "Sign out", 22px semibold desktop / 18px mobile, padding 10px 16px, radius 14px, hover bg white/14. Same handler as now.
- Heading: "Who is learning today?" Encode Sans (font-brand) 600, letter-spacing -0.02em, line-height 1.05, centred, 52px desktop / 30px mobile. When there are no learner profiles: "Welcome! Add your first learner."
- Layout desktop (md and up): content centred vertically, gap 44px. People row: parent group, then a 2px white/45 vertical line, then the learners row (learners + ghost tile). Gaps 40px. Tiles 140px.
- Layout mobile: padding-top about 96px, gap 24px. Parent centred, then a 2px white/45 horizontal line (55% width), then learners in a 2-column grid with the ghost tile. Tiles 104px. With no learners, the ghost sits centred alone.
- Profile tile = a button: `<Avatar id={profile.avatar} size={140|104} />` (from components/avatars, which handles legacy ids and the neutral default), drop-shadow 0 10px 14px rgba(0,0,0,.2). Under it the name (Encode 600, 22px / 18px) and "Grade N" or "Parent" (17px / 15px, opacity .9).
- Hover and focus-visible: whole tile lifts 8px (200ms) and the avatar gets a 4px white ring. Respect prefers-reduced-motion.
- Locked: badge at the avatar's bottom-right (32% of tile, offset -7%), ink #14111F circle, white Lock icon, 3px white border. Replaces the dark overlay.
- Ghost add tile (same rule as now: fewer than 6 learners): dashed 3px white/75 border, same size and radius as a tile, Plus icon, "Add child". When there are no learners: "Add your first child" with "Grades 7 to 9" under it. Same handler as now.
- Manage profiles: under the row, outline pill (2px white/85), Pencil icon + "Manage profiles", 17px semibold, padding 12px 22px. Uses the existing Parent Settings handler (opens the parent PIN, then parent settings).
- New children default to `DEFAULT_AVATAR_ID` from components/avatars, not 'lion'.

## PIN pop-up (PinPad.tsx, used only here)
- Overlay rgba(20,17,31,.55). White panel radius 28px, padding 32px 28px 28px, max-width 380px, ink text, centred.
- Top: the profile's avatar at 92px (add an optional `avatarId` prop), name in Encode 600 26px, sub line 16px #4A465C ("Grade 7 · Enter your PIN" or "Enter your parent PIN"; when locked, the existing locked text).
- 4 dots 16px, ink filled when entered, ring #C9C6D6 when empty.
- Keypad 3×4: 1 to 9, Delete (lucide Delete icon), 0, Enter (lucide ArrowRight). Keys 60px tall, radius 20px, bg #F2F1F6, box-shadow 0 4px 0 #E2E0EC, Encode 600 26px, pressed state moves down 3px. Enter key bg #FFC81E, shadow 0 4px 0 #C99A00.
- Close: X icon, 56px round button, 30px icon, top-right, hover bg #F2F1F6.
- Errors: AlertTriangle icon + text #A8232F on #FDE8EA (no emoji).
- Keyboard input and all existing logic stay as they are.

## Other dialogs in ProfilePicker.tsx (parent PIN setup, Add child)
- Same panel style (white, radius 28, ink text). Lucide icons instead of every emoji. Close is the 56px X. Primary buttons green #05BE55 with shadow 0 5px 0 #038A43, radius 20px, white text. The selected grade is green. Consent wording unchanged. Indigo is removed everywhere.

## Log
- Every change to Frank's files (ProfilePicker.tsx, PinPad.tsx) goes in handover/changes-to-frank-code-profiles.md: file, what changed, why, how to revert.
