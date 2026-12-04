# Changes to Frank's code (approved by Stiano, 2026-12-04)

Log of every edit to files first committed by Frank (Nzemia). To undo any of them: `git checkout <commit-before> -- <file>` or `git revert` the commit named below.

## Future me avatars (branch feat/future-me-avatars)

| File | What changed | Why | How to revert |
|---|---|---|---|
| `frontend/src/components/auth/AvatarPicker.tsx` | The picker grid now lists the 12 drawn career avatars (`AVATARS` from `components/avatars`) instead of the 12 emoji presets. Tiles no longer scale or tilt on hover (only a small lift). Selected tile gets a green border and tick. `PRESET_AVATARS`, `AvatarOption` and `getAvatarEmoji` are untouched, because `ProfilePicker.tsx` still uses `getAvatarEmoji`. | Replace emoji with our own avatars. | Restore the file from `feat/pilot-round-1` (`git checkout feat/pilot-round-1 -- frontend/src/components/auth/AvatarPicker.tsx`). |
| `frontend/src/pages/parent/ParentSettings.tsx` | Child list shows `<Avatar id name size=52>` instead of the emoji span; imports `Avatar`; the edit default avatar is `engineer` instead of `lion`. `getAvatarEmoji` import removed. | Show drawn avatars; `lion` is no longer offered in the picker. | Restore from `feat/pilot-round-1` the same way. |

Notes
- Old ids (lion, owl, dolphin, fox, rocket, star) still render their drawn animal art through `<Avatar>`. Other old ids (cheetah, eagle, scholar, genius, spark, explorer) show the child's first letter on a green tile.
- `ProfilePicker.tsx` and `PinPad.tsx` were not touched. `ProfilePicker.tsx` still defaults new children to `lion` and still shows emojis; the profiles thread should switch it to `<Avatar>` and a career default.
- No backend or database change: only the id string is stored.

## Update: male and female looks (same branch)

- `AvatarPicker.tsx`: the picker is now grouped by career. Each career shows its `-m` and `-f` look side by side, so no career is locked to a gender. The selected tile is found with `resolveAvatarId`, so the old short ids (`engineer`) still highlight the right look.
- `ParentSettings.tsx`: the edit default is now empty (shows nothing picked) instead of `engineer`; the neutral "not picked yet" avatar renders for it.
- Revert both the same way as above.

New ids: `engineer-m/-f`, `doctor-m/-f`, `pilot-m/-f`, `astronaut-m/-f`, `coder-m/-f`, `scientist-m/-f`, `ranger-m/-f`, `architect-m/-f`, `runner-m/-f`, `musician-m/-f`, `artist-m/-f`, `marine-m/-f`, `parent-m/-f`, plus `neutral` (default, not shown in the picker).
Old ids map to the look first drawn: engineer, pilot, astronaut, coder, scientist, ranger, musician, marine, parent -> `-m`; doctor, architect, runner, artist -> `-f`.

## UI redesign (feat/ui-redesign)

| File | What changed | Why | How to revert |
|---|---|---|---|
| `frontend/src/pages/parent/ParentDashboard.tsx` | Markup and classes rebuilt in the Gradia look (one panel per child, 7-dot week strip, status icons, yellow "Sunny note" for the weekly action, EN / SW pill in the green band, empty/loading/error states). Page title and language switch are drawn in the shell band through `BandTitle` / `BandActions`. Added copy keys to `COPY` (no existing key changed). Added one best-effort `api.profiles.getProfiles()` read, only to get each child's avatar; a failure is ignored. Removed the unused `useAuthStore` import. All loading, report and action logic is unchanged. | Parent side redesign; the report data has no avatar. | `git checkout <commit before redesign> -- frontend/src/pages/parent/ParentDashboard.tsx` |
| `frontend/src/pages/parent/ParentSettings.tsx` | Markup rebuilt: section rail (Children, Parent PIN, Plan and payments, Account), avatar tiles, ink plan panel, payment list, quiet danger zone; the four modals now use `components/parent/ParentModal` (bottom sheet on phone, centred panel on laptop). A "Log out" button was added to the Account section (uses the same `logout()` + `navigate('/login')` as the old header). Warning emoji removed from the delete-child modal. All handlers, state and API calls are unchanged. | Parent side redesign. | Same checkout command for this file. |
| `frontend/src/pages/parent/Plans.tsx` | Markup rebuilt: plan tiles side by side with the biggest-saving plan raised and marked; feature lines are built only from plan data; "Choose" button per tile; pay form scrolls into view when a plan is chosen; confetti uses brand colours and is skipped under reduced motion; "EduVibe payments" changed to "Gradia payments". Plan load, status polling, STK start and trial activation are unchanged. | Parent side redesign and rename leftover. | Same checkout command for this file. |
| `frontend/src/components/auth/AvatarPicker.tsx` | Look only: colours, radius and selected tick use Gradia tokens; the heading is a `span` instead of an unlabelled `label`. Props, exports and behaviour are unchanged. | Match the new look. | Same checkout command for this file. |
| `frontend/src/components/learner/lessonplayer/LessonPlayer.tsx` | Player restyled: slim top bar (Lucide X exit, 12-segment grouped progress), question "paper" panel, green right-answer sheet with Next inside, ink and warm-yellow wrong panel (wording, lead, arrow and step pill unchanged), summary as a green sheet, Phosphor icons replaced by Lucide, digits in handwritten lines set in Lexend. State machine and answer saving untouched. (git author of the file is "Claude", logged because it is not Stiano25.) | Gradia look for Grades 7-9 player. | `git checkout <commit before redesign> -- frontend/src/components/learner/lessonplayer/LessonPlayer.tsx` |
| `frontend/src/components/learner/lessonplayer/Notes.tsx` | Notes are nudged clear of every maths part, tile, choice, input and other note (12px clearance), arrow tips stop 10px short of their target, notes re-place on content change as well as resize, note text uses `Hand` (Lexend digits). | Marks must never cover the numbers. | Same checkout command for this file. |
| `frontend/src/components/learner/lessonplayer/TileParts.tsx` | Circles are now a `Ring` component: SVG ellipse behind the digits, 14px/12px past the number. | Rings crossed digits. | Same checkout command for this file. |
| `frontend/src/components/learner/lessonplayer/tile.css` | Rings, underline gap, gentler shake (no tilt), straight answer tiles, Lexend instruction number tiles, calmer read-again and wrong notes; old matatu route line rules removed; `.tl-dg` Lexend digits. | Gradia look and mark placement. | Same checkout command for this file. |
| `frontend/src/components/learner/lessonplayer/AnswerInput.tsx`, `Keypad.tsx` | Large Lexend input, rounded-square keypad, yellow Check button with a Lucide icon, backspace as a Lucide icon; new optional `hideKeys` prop. Behaviour unchanged. | Gradia look. | Same checkout command for each file. |
| `frontend/src/components/learner/lessonplayer/RouteLine.tsx`, `StepBoxes.tsx` | RouteLine now draws the 12-segment grouped bar (props changed: `at`, `label`, `onJump`); StepBoxes uses straight squares. | Gradia look. | Same checkout command for each file. |
| `frontend/src/components/learner/lessonplayer/ReadAid.tsx` | Verb icons switched from Phosphor to Lucide. | Lucide only. | Same checkout command for this file. |
| `frontend/src/components/layout/LearnerFrame.tsx` | Rewritten as the green band frame: avatar, name and grade, Home / Learn / Badges menu with liquid motion (laptop yellow line, phone green chip), stars coin, sign out; compact band with page title on every route except `/learner`. Old sidebar, grade pill, bottom tab bar, search, badge count and account dropdown removed. Logout, stars store, nav targets and the Grades 1-3 engine prefetch kept. Styles in `src/styles/learner-home.css`. (git author of the file is "Kanainai".) | Approved learner home design. | `git checkout <commit before redesign> -- frontend/src/components/layout/LearnerFrame.tsx` |
| `frontend/src/components/auth/PinPad.tsx` | Only the fly-to-home target: new `homeSlot()` helper (laptop 40,34 size 76; phone 20,18 size 56, laptop from 900px wide) used in the one `transform` line instead of the literal 40/34/76. Nothing else changed. | Avatar lands on the real avatar spot of the new frame. | `git checkout <commit before redesign> -- frontend/src/components/auth/PinPad.tsx` |
