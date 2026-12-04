# Changes to Frank's code: profiles page restyle (2026-12-04)

Spec: handover/spec-profiles-page-final.md. Visual change only; all handlers and data flow are unchanged.
To revert either file: `git checkout -- <file>` (nothing is committed yet).

## frontend/src/pages/profiles/ProfilePicker.tsx
- What: Whole render restyled to the green stage design: logo mark top-left, large "Sign out" top-right, new heading, parent tile, vertical or horizontal line, learner tiles with drawn avatars, dashed "Add child" tile, outline "Manage profiles" button. Parent PIN setup and Add child dialogs restyled (white panels, 56px X close, green buttons, lucide icons, no emoji, no indigo).
- What (small non-visual edits): default child avatar is `DEFAULT_AVATAR_ID` instead of `'lion'`; imports changed (removed `Link`, `Settings`, `GraduationCap`, `getAvatarEmoji`; added `Avatar`, `DEFAULT_AVATAR_ID`, `Logo`, `Pencil`, `X`, `AlertTriangle`); new derived values `parent`, `learners`, `noLearners`, `canAddChild` and a `renderTile` helper inside the component.
- Removed on purpose (per spec: no header bar, no footer): the top bar, the footer (with the Privacy Notice link and "Maths Pilot Only"), the "Select your profile..." helper line, the "PIN Secured / Set PIN" line on tiles. The "Parent Settings" button became "Manage profiles" with the same handler (`setSelectedProfile(parentProfile)`, shown only when the parent has a PIN).
- PinPad calls keep the same props; emoji removed from the profileName text. The PIN overlay behind it uses the new ink colour.
- Why: approved final design.

## frontend/src/components/auth/PinPad.tsx (changed 2026-12-04)
- What: Rewritten as the "Code boxes" PIN step: a full-screen green layer (fixed, z-50, on the new `ProfilesStage`) with Back button, the profile avatar, "Hi {name}, type your PIN", four boxes, "Use your keyboard", and a "Forgot your PIN? Ask a parent" line for learners. The on-screen keypad, Clear and Backspace buttons and the white modal are gone. Input is one hidden real `<input>` (numeric, max 4, autofocus); the old window keydown digit/backspace handler was removed so a digit is never counted twice (Escape to cancel is kept). Wrong PIN: boxes turn red, shake, a pill shows the message and remaining attempts, boxes clear after 1.4s and refocus. New optional props: `avatarId`, `name`, `isParent`.
- Unchanged: the `onComplete` call and result handling (success, message, locked, remainingAttempts), locked state and its message, `onCancel`, `title`, `subtitle`.
- Why: approved PIN design (option C).
- Revert: `git checkout -- frontend/src/components/auth/PinPad.tsx`.

## frontend/src/pages/profiles/ProfilePicker.tsx (changed again 2026-12-04)
- What: Page root now uses the new `components/profiles/ProfilesStage` (same gradient). The 5 rotated background squares and their `squares` array were deleted. The PIN step no longer sits inside the dark overlay div; PinPad is rendered directly, and receives `avatarId`, `name` and `isParent` from the clicked profile. The parent PIN setup PinPad is also rendered directly (it now fills the screen too).
- Unchanged: all handlers, navigation, add-child dialog.
- Why: approved design.
- Revert: `git checkout -- frontend/src/pages/profiles/ProfilePicker.tsx` (this also undoes the earlier restyle if uncommitted; delete `frontend/src/components/profiles/ProfilesStage.tsx` too).

### Addendum 2026-12-04 (ProfilePicker.tsx, same change set)
- What: loading spinner replaced by 4 shimmer placeholder tiles (same size as real tiles, white/14, light sweep, reduced-motion safe); loaded content wrapped in one div that fades in over .45s (`<>` became a `<div>`). Texture "Grain and glow" lives in the new ProfilesStage.tsx (yellow and mint glows plus grain.png overlay), so the page and PIN step both get it.
- Why: approved loading (L1) and texture (T2) choices.
- Revert: `git checkout -- frontend/src/pages/profiles/ProfilePicker.tsx`; delete ProfilesStage.tsx.

### Addendum 2026-12-04: success animation "Fly to home"
- PinPad.tsx: new optional prop `onSuccess`. When `onComplete` returns success and `onSuccess` is given, the boxes turn yellow in turn, the text fades, the avatar flies to the top-left (left 40px, top 34px, 76px; neither LearnerFrame nor the parent pages show an avatar there), a white layer fades in, and `onSuccess` runs at about 1.7s (at once with reduced motion). Failures never animate.
- ProfilePicker.tsx: the success branch of `handlePinSubmit` now just returns `{ success: true }`; the unchanged `setSelectedProfile(null)` and the same two `navigate(...)` calls moved into a new `handlePinSuccess`, passed as `onSuccess`. Same targets, only the timing moved.
- Revert: `git checkout -- frontend/src/components/auth/PinPad.tsx frontend/src/pages/profiles/ProfilePicker.tsx` (undoes all profiles-page edits if uncommitted), or move the three navigation lines back into the success branch of `handlePinSubmit` and drop the `onSuccess` prop.
