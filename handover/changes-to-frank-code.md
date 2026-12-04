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
