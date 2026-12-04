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
