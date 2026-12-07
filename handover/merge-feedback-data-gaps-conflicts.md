# Merge of feat/feedback-data-gaps into main: how the 3 clashes were resolved (7 Dec 2026)

Merge branch: `merge/feedback-data-gaps` (main + feat/feedback-data-gaps, includes the answer-states work, which was not in main yet).

Clashes were all restyles of the login/profile screens: main (28 Nov, Gradia Minds admin look) vs branch (4 Dec, green stage, Future me look).

- `frontend/src/components/auth/PinPad.tsx`: took the branch's version (code boxes, shake, fly-to-home).
- `frontend/src/components/auth/AvatarPicker.tsx`: took the branch's version (career groups, male/female looks).
- `frontend/src/pages/profiles/ProfilePicker.tsx`: took the branch's layout, then put back main's behaviour that the branch had dropped:
  - `isAdminProfile`: admin accounts go to `/admin` after the PIN (`handlePinSuccess`), their card says "Admin", the PIN setup says "admin PIN", no Add Child and no parent-settings button for admin.
  - Add Child asks for the parent PIN first (`handleAddChildClick`, `handleParentPinForChild`, the "Enter Parent PIN" modal), keeps the parent profile token (`parentUnlockToken`) and sends it with `api.profiles.createChild(..., token)`; an expired token (401/403) asks for the PIN again.

Checked: front-end `tsc --noEmit` clean, backend `npm test` 650 pass 0 fail (needs backend/.env). Not clicked through in a browser.
