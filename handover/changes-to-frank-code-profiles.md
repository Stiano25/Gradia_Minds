# Changes to Frank's code: profiles page restyle (2026-12-04)

Spec: handover/spec-profiles-page-final.md. Visual change only; all handlers and data flow are unchanged.
To revert either file: `git checkout -- <file>` (nothing is committed yet).

## frontend/src/pages/profiles/ProfilePicker.tsx
- What: Whole render restyled to the green stage design: logo mark top-left, large "Sign out" top-right, new heading, parent tile, vertical or horizontal line, learner tiles with drawn avatars, dashed "Add child" tile, outline "Manage profiles" button. Parent PIN setup and Add child dialogs restyled (white panels, 56px X close, green buttons, lucide icons, no emoji, no indigo).
- What (small non-visual edits): default child avatar is `DEFAULT_AVATAR_ID` instead of `'lion'`; imports changed (removed `Link`, `Settings`, `GraduationCap`, `getAvatarEmoji`; added `Avatar`, `DEFAULT_AVATAR_ID`, `Logo`, `Pencil`, `X`, `AlertTriangle`); new derived values `parent`, `learners`, `noLearners`, `canAddChild` and a `renderTile` helper inside the component.
- Removed on purpose (per spec: no header bar, no footer): the top bar, the footer (with the Privacy Notice link and "Maths Pilot Only"), the "Select your profile..." helper line, the "PIN Secured / Set PIN" line on tiles. The "Parent Settings" button became "Manage profiles" with the same handler (`setSelectedProfile(parentProfile)`, shown only when the parent has a PIN).
- PinPad calls keep the same props; emoji removed from the profileName text. The PIN overlay behind it uses the new ink colour.
- Why: approved final design.

## frontend/src/components/auth/PinPad.tsx
- Not changed. A new PIN design is coming later. ProfilePicker.tsx still passes the same props as before (title, profileName, isLocked, lockedUntil, onComplete, onCancel); only the emoji were removed from the profileName strings.
