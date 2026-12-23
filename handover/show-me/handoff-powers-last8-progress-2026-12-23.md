# Show me, last 8 powers lessons: where it stands (23 Dec 2026)

Branch feat/show-me-all-lessons, last commit 30406c3, pushed. Not merged into the review version.
If the usage limit stops the thread: after it resets, only report done and left, and wait for Stiano to review.

## Done
- Three drawing fixes (units, cube labels, missing bracket).
- POW-9.03 to 9.10 built; every screen rendered at 390 wide and looked at; faults found were fixed.
- Coordinator's five tile and ending fixes.
- Bare command words now say "Tap the word that says what to do."
- WHL-7.03 later parts start from the answer to (a); the millions place is named.
- All breakdown checks 0 failures; checker tests 82/82.

## Left
- GCD/LCM in breakdown screens of WHL-7.14 to 7.16 (full name once; question prompts unchanged).
- WHL-7.16 ribbon short form ("16 m ribbon and a 24 m.").
- Round done: "2304 m" for an m² area, unstacked "1 1/4", step name hidden behind the button at 360.
- handover/show-me/content-errors.md rows.
- Merge newest origin/feat/app-redesign-review, rebuild, run checker, tests, frontend type check.
- Sheets for all 8 and changed screens, at most 6 screens across; re-render after the last fixes.
- Log shared-code changes in handover/log-showme-powers-2026-12-23.md.

## Rendering
Vite: `npx vite --port 5199` in frontend/. Tools were in /tmp/w (jobs.js, run.sh, real.js = scripts/real-pow.js, sheet.js, pack.sh).
