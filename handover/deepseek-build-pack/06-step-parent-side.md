# Step 06: Parent side, fix it to the approved redesign

Read `01-context.md` and `02-decisions.md` first (section A rows for parent home, all subjects, walk-through, report, settings/plans/profiles, subject screen; section C items O2, O5, O7, O8; section D).

## Where this comes from
On 21 Dec DeepSeek audited the built parent side against the approved prototypes (branch `feat/onboarding-rebuild`, HEAD `999e33d`; the original audit prompt is `handover/deepseek-parent-side-audit.md`). The audit is **already done**; its findings are the fix list below with file and line. Lines move as you edit: search the quoted strings. Do not redo the whole audit; re-read only the files you change.

Verdicts from the audit: parent home, pace and all-subjects **match** (with copy deviations below); guided subject view **missing**; walk-through and report **missing real data** (dashed STUB boxes show to real parents); Settings, Plans, banner, old tabs **never approved in the new language, only re-skinned**.

## Approved designs (the spec)
- Home, pace, all subjects, moments, Together button: `app-concepts/parent-home-sentence-v2/index.html` (open it, tap everything), `tpl.html`, `home0-390.png`, `home1-390.png`, `all-390.png`, `pace-390.png`, `zuri-390.png`, `m*-390.png`; message lines `handover/parent-experience/parent-home-lines-v1.md`.
- Walk-through: `app-concepts/parent-home-sentence-v2/walk-v1/index.html`, `walkthrough-390-sheet.png`, `walk-v1/shots/`; plan `handover/parent-experience/stuck-lesson-walkthrough-plan-v1.md`.
- Report: `app-concepts/parent-download-report/v2/index.html`, `m1.jpg` to `m10.jpg`; plan `handover/parent-experience/download-report-plan-v1.md`.
- Settings, Plans, banner, Profiles, parent PIN, Who's learning, plan ended, shared phone, states: no mock-ups; spec = `handover/design-instructions-remaining-screens-2026-12-20.md` sections 1 to 8 and 11.
- Subject screen: no prototype (open item O2); intent in `handover/handoff-parent-home-overview-2026-12-20.md` ("Agreed in the thread").

## Files you may change
`frontend/src/pages/parent/*` (ParentHome, ParentPace, ParentSubjects, ParentSubject, ParentStuckWalkthrough, ParentSubjectReport, ParentSettings, Plans, `home/*`), `frontend/src/components/parent/SubscriptionBanner.tsx`, `frontend/src/components/layout/Shell.tsx` (parent branches only), `frontend/src/pages/profiles/ProfilePicker.tsx`, `frontend/src/components/profiles/*`, `frontend/src/styles/{parent.css,parent-home.css,parent-settings.css,stage.css}`, `frontend/src/App.tsx` (routes only).

## Forbidden (stop and report)
Login routing and who lands where (open item O8), `useAuthStore`, backend, payments logic (change the look of `Plans.tsx` only, never the payment calls), schema. No new backend endpoint in this step.

## Fixes, in this order
**F1. Navigation: no old tabs, no dock of four.** `Shell.tsx` still shows Dashboard / Progress / Recommendations / Settings in the band and the phone dock (about lines 31-36, 123, 156-172). On every parent route (home, pace, subjects, subject, stuck, report, settings, plans) remove them. No parent bottom bar (decided 19 Dec). Navigation is: back button, the parent's initial at the top right opens Settings, child avatars row where the design has it. On laptop (1280) the same screens sit in a centred phone-width column on the dark stage.

**F2. One parent shell.** Settings and Plans are re-skinned old `gp-*` pages with the dark stage switched off (`parent.css` near line 590, `Plans.tsx` `.pl-pay`, `.gp-trial`, `BandTitle` "Choose a family plan" / "Gradia payments"). Rebuild both on the same `Stage` and `Dock` components the new home uses (`pages/parent/home/parentParts.tsx`), per spec sections 5 and 6: Settings = one list page with groups Children, Parent PIN, Plan, Account, rows on 1px lines, no cards, each row opens a short screen, WhatsApp group stays hidden (`SHOW_WHATSAPP = false`), Remove child and Delete account last in yellow text, confirmed by PIN/password as today; Plans = large selectable rows, green ring on the chosen one, yellow "Best value" note anchored to its row, fixed bottom button "Pay KSh X with M-Pesa" above the dock (price from the API, never hard-coded). Keep every handler and API call unchanged.

**F3. Subscription banner.** `SubscriptionBanner.tsx` is old `.pl-strip` markup rendered by `Shell.tsx` above every old page. Make it one thin tappable strip at the top of the new `Stage` (all parent screens), yellow for grace and ended, ink for no plan and renew early, tap goes to `/parent/plans`. Remove the old placement.

**F4. Home copy and tray to match the prototype** (`parentHomeData.ts`, `ParentHome.tsx`, `parentParts.tsx`):
- The subjects tray lists **only subjects that need attention** (max 3). When none: the line "Nothing needs help this week." (prototype `index.html` line ~466). Do not fill the tray with on-track subjects (`parentHomeData.ts` near lines 120-122).
- "All N subjects" row **always shows** (prototype ~467), not only above three subjects (`ParentHome.tsx` near line 129).
- Sentences: use the exact lines of `parent-home-lines-v1.md` and the prototype wording, with the child's real name, grade and subject from data (never a hard-coded "Maths" where the subject is known). The on-pace line is the prototype's ("About 8 rounds a week keeps Grade 7 Maths on time." form, see `home0-390.png`). Replace the count-only lines "N rounds this week. 8 keeps the year on time." and "Practised on 4 days this week." (`parentHomeData.ts` near 280-283 and 308-310) with the prototype/lines-v1 wording; if a needed number is not in the data, show the heading alone.
- The pace track on the home **stays as drawn in `home0-390.png`** (open item: two older notes say it was removed; the latest prototype and the 21 Dec build have it).
- Home heading tag may stay `h1`.

**F5. Pace screen** (`ParentPace.tsx`): years = ceil(8 / rounds), word "year" singular when 1, "nearly N school years" otherwise (the prototype's `Math.round` gives "nearly 1 school years", a sample bug; do not copy it). The footnote must not hard-code 111: use the real planned lesson count of the child's grade if the lesson data has it (Grade 7 134, Grade 8 94, Grade 9 105 are the planned Maths counts in the record), else leave the number out. Keep the approved "Pick a time together" ending button **only after step 07 exists**; until then keep "Back to {name}" and put a comment `// OPEN: Together time (step 07)`. Idle case ("12 days without practice. ...") needs a last-practice signal that does not exist: do not invent it; leave the existing no-practice sentence.

**F6. Subject screen** (`ParentSubject.tsx`, open item O2, "approved intent, prototype unclear"). Today it is a flat lesson list by state and a count line "N lessons started, M mastered.". Rebuild to the agreed intent: opens on the **most urgent lesson** (stuck or needs refresh), its **mistakes grouped** ("added first ×6", most common first, from the report's `recentMistakes` data if the endpoint already sends them; never a flat list), **one action** (the button to the walk-through), **Next** to the next issue, then topics going well; the 2 weeks / month / term choice sits here. Groups are Needs help / On its way / Mastered. Replace the count line with a line that says what it means for the child. If the report data the intent needs is not in an existing endpoint, build only what the data supports and list the rest as "missing data" in your report; **do not add an endpoint**.

**F7. Walk-through** (`ParentStuckWalkthrough.tsx`): real families currently get 2 steps and dashed "STUB" boxes (`loadWalkthrough` returns null outside `?sample=1`). Do not print STUB boxes to a real parent: render only the steps that have real data, and end as the prototype does (buttons "Next: {lesson}" or "See the rest of {subject}", plus "Back to {name}", `walk-v1/index.html` near 501-502). The dev sample (`?sample=1`) keeps all 5 steps. **Remove the banned phrase "one step at a time"** (intro line "Ask {name} to say out loud how they work out a {lesson} question, one step at a time.") and write: "Ask {name} to say out loud how they work out a {lesson} question." Handwritten notes keep an arrow that points at the thing they explain; check the direction in a render.

**F8. Report** (`ParentSubjectReport.tsx`): compare every page with `parent-download-report/v2/m1.jpg` to `m10.jpg` (white A4, design B). Omit sections whose real data is missing instead of printing dashed STUB boxes (wins by date, question/working/fix, practice questions, lesson-covered questions); say in your report which sections are omitted. **Remove "one step at a time"** (do-together page) the same way as F7. **Delete the sentence "It stands beside school work and does not compare with a class."** (teacher page): it sets Gradia against school (rule 18). Replace the count line "N lessons started, M mastered." with an implication line. Text must be readable when printed; no dark page.

**F9. Grade default.** `ParentSettings.tsx` defaults a missing grade to 7 (near lines 462 and 601). Show nothing and require a choice; never a made-up number.

**F10. Who's learning / profiles** (`ProfilePicker.tsx`): check against spec section 2: avatars on the stage with names under (no tiles; remove `gs-who` tile styling if it still draws tiles), the parent's initial far right instead of a "Parent area" chip, locked child dimmed with a lock badge and the real wait text, plan ended = dimmed avatars + one yellow line + "Renew plan", dashed "+ Add child" avatar. Who's learning stays the first screen after parent login (decided 19 Dec).

**F11. Add child wizard** (`LearnerWizard.tsx`): steps are the parent's PIN check, child's name, Gradia ID (optional), grade, consent. No avatar and no PIN for the child (the child sets both on first login). No subject step (only Maths exists).

**F12. Dead and leftover code.** `pages/parent/ParentDashboard.tsx` has no route: if nothing imports it, delete it and the CSS only it used; log the deletion. Remove the old mini-card-fan, 7-dot strip, stacked report cards if any still exist on a parent route. Leave learner "My progress" and "Recommendations" restyled and routed (open item O6). `/learner/badges` keeps redirecting to the learner home (no Cards).

**F13. Parent login** (`LoginParent.tsx`): spec section 1: heading "Welcome back", two 56px fields, "Sign in" fixed at the bottom, "Forgot password" ghost text only if a route exists (none today: do not add one), errors red under the field.

## Report only (do not build)
Entry/landing (A11, O8); the "Back", "Unstuck" and "Mastered" moments (need a last-practice gap and stuck history that no endpoint sends); a read-only endpoint for real walk-through and report data (feasible design is in `handover/build-log-agreed-redesign-2026-12-20.md`, section "Walk-through endpoint"; it needs a read of real rows first); the first-login security gap (O11).

## Checklist
- [ ] Every parent screen dark stage, no gp-* light page, no four tabs, no bottom bar, no old banner placement.
- [ ] Home, All subjects, Pace match `home0-390.png`, `all-390.png`, `pace-390.png` at 360, 390, 768, 1280 (render and compare each); home fits a 360x800 phone without scrolling.
- [ ] No STUB or dashed placeholder box reachable by a real parent; `?sample=1` still works in dev.
- [ ] `grep -rn "one step at a time" frontend/src` finds nothing; no "does not compare with a class"; no hard-coded grade 7; no hard-coded 111.
- [ ] Every line states what it means for the child; no count-only line.
- [ ] Settings and Plans follow spec sections 5 and 6; payment calls untouched (diff shows only markup/CSS).
- [ ] Shantell notes: arrow direction verified in render.
- [ ] `npm run build` passes.

## Report format
Table per fix: F1 to F13 | done / partly / not done | file(s) | notes. Then the screen table (screen | approved design | matches / differs / missing | fixed | widths). Then "Assumed picks" (open items you used) and "Missing data" list.
