# Show me, last 8 powers lessons: where it stands (23 Dec 2026, paused)

PAUSED: Stiano asked to review before any more work. Do not restart without the go-ahead.
Branch feat/show-me-all-lessons. Last code commit 67f343d, pushed (only this note comes after it). Not merged into the review version.

## Done and pushed
- Three drawing fixes (units, cube labels, missing bracket).
- POW-9.03 to 9.10 built; screens rendered at 390 wide and looked at.
- Coordinator's five tile and ending fixes, and the seven wording points on 9.05 to 9.10.
- Command words say "Tap the word that says what to do."; WHL-7.03 later parts start from (a); GCD/LCM in WHL-7.14 to 7.16 screens; WHL-7.16 ribbon short question.
- All breakdown checks 0 failures, checker tests 83/83.

## Left
- Sheets in renders-pow-v4/ show the eight lessons BEFORE the seven wording points and GCD/LCM: re-render, and send sheets for the changed "Left" screens too.
- Round done (no code changed yet):
  - "the 2304 m question": in celebrations/questionName.ts units are matched before "^2"/"^3" (also "8,000 m" for m^3). Turn m^2, m^3 into m², m³ first.
  - "1 1/4" unstacked: RoundMoments.tsx prints question names as plain text (voice tip about line 530, list about line 649); use <Fx>.
  - Step name hidden behind the button at 360: not reproduced. Likely .fm-voice .fm-cap (finishing.css line 69) on short screens; check at 360x560.
- handover/show-me/content-errors.md rows.
- Merge newest origin/feat/app-redesign-review, rebuild, run checker, tests, frontend type check.
- Log shared-code changes (checker, settle, export-player, ShowMe components) in handover/log-showme-powers-2026-12-23.md.
