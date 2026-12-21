# DeepSeek prompt: audit the built parent side against the approved redesign (REPORT ONLY)

Paste everything below the line into DeepSeek. Run it from the repo root (`E:\EduVibe Ke`) with the files below readable. DeepSeek must NOT change any file. A fix prompt comes later, after Stiano reads the report.

---

## Your job

You are auditing a React/TypeScript front end. Compare the PARENT SIDE as it is built in `frontend/src` with the approved redesign described below, and report where it differs. **Report only. Do not edit, create or delete any file in the repo. Do not suggest code fixes.** Describe differences in plain words that a non-developer can follow.

Product: Gradia Minds, a learning platform (Maths is the first subject; more will follow). Nothing is live; this is a build in progress. (The repo still says "EduVibe" in folder and code names; ignore that.) Do not call anything "live".

## Why this audit exists

Stiano (the owner) found that the parent side is inconsistent: parts were only **restyled** (new colours on the old layout and old components) instead of **redesigned** (a new way of working). Parts were never designed at all (for example a Tips page and the current Settings). Your report must say, screen by screen, which of the three it is.

Use these three words exactly:
- **matches**: the built screen has the approved structure, components, copy logic and behaviour.
- **restyle-only**: the old screen's structure and components are still there, with new colours, fonts or spacing. This is a failure.
- **missing**: the approved screen or feature is not built, or only a stub/link exists.
- **never approved**: the built screen has no approved design at all. Flag it for redesign.

## The targets (the parent side must satisfy all of them)

1. **One dark experience.** Every static parent screen uses the app's dark ink background. Only animated moments may differ. The one exception, decided by Stiano: the downloadable report pages are white paper. Logo, fonts (Lexend, Encode Sans, Shantell Sans for handwritten explainer notes), the 58px green pill button and colour meanings (yellow = look at this, green = working/main action, ink = structure) are constants.
2. **One-screen home.** The parent home says everything essential on one screen on a 360x800 phone, with no scrolling to the bottom. Depth comes from tapping into short screens, with smooth navigation.
3. **Depth by tapping.** Home gives the overview; tapping a subject opens a guided flow (most urgent lesson first, grouped mistakes, one action, then Next). Mistakes are never a flat list (grouped, for example "added first x6"). Two levels at most, no long pages.
4. **Our own mastery levels, never school grades.** Per lesson: Learned, Remembering, Holding, Strong, Mastered (plus Stuck and Needs refresh). Parent groups: Needs help, On its way, Mastered. No KNEC, school-grade or CBE levels. No comparing with classmates. No ability labels like "weak in". The check schedule (`nextCheckAt`) must never be sent to or shown in the app.
5. **Every line states what it means for the child**, not a count. "Practised 3 days" alone fails. A line like "a quiet week for Amani, a little on most days keeps lessons fresh" passes. A box whose purpose is not obvious fails.
6. **Built for a year in.** Many subjects, many lessons (about 60+), some mastered, some stuck. A parent chooses the subject. No scaffolding for subjects that are not live (do not promise "every subject"). No Maths-only hard-coding where the layer should hold more subjects.
7. **Parents are tired and may have low literacy or weak English.** Few words, one sentence they can retell. No jargon.
8. **No boxing for its own sake.** A container must do a job. Stacked cards, generic checkmark lists, tips for kids/parents that explain nothing, and long lists are failures.
9. **Parent-only guard.** The parent area is guarded by a parent PIN (decided). Login method is passwords for now.

## Approved screens and features (with the prototype that defines each)

Prototype and record paths are inside the project files folder; in the repo they may sit under `app-concepts/` and `handover/`. If a file is missing, say so and continue.

| # | Approved screen / feature | Defined by |
|---|---|---|
| A1 | **Parent home, "sentence first"**: avatar row on top (big ringed current child, other child beside it, names under), one sentence that talks to the parent in moments (Away, Back, Unstuck, Mastered, Stuck, Quiet, Good; most specific wins; heading plus a small line), one raised subjects tray (2 to 3 subjects needing attention with what is wrong in each, plus "All N subjects"), mastery pips, one green button that names the lesson ("Sit with X on Y"). The pace track and rounds were REMOVED from the home. | `app-concepts/parent-home-sentence-v2/index.html` (+ `tpl.html`, screenshots `home0-390.png`, `home1-390.png`, `all-390.png`, `zuri-390.png`); `handover/parent-experience/parent-home-lines-v1.md`; `handover/handoff-parent-home-redesign-2026-12-20.md`; `handover/handoff-parent-home-overview-2026-12-20.md` |
| A2 | **Child switcher**: one row of avatars at the top of every parent screen; tap one and everything below becomes that child. Not stacked reports, not separate pickers per page. | `handover/parent-experience/target-v1.md`; `handover/handoff-parent-flow-and-components-2026-12-20.md` |
| A3 | **All subjects** screen ("Amani's subjects") with the colour legend, built for many subjects. | `app-concepts/parent-home-sentence-v2/all-390.png`, `index.html` |
| A4 | **Subject view, guided**: opens on the most urgent lesson, grouped mistakes, one action, Next to the next issue, then topics going well. Where the 2 weeks / month / term choice lives. Lesson strip past about 60 lessons: one tick per lesson, then group by topic. NOTE: no approved prototype file was found for this exact screen; the intent is in the overview handoff and decisions-to-answer.md. Mark it "approved intent, prototype unclear". | `handover/handoff-parent-home-overview-2026-12-20.md`; `handover/decisions-to-answer.md` (section D) |
| A5 | **Stuck-lesson walk-through**: 5 steps (the step, fractions drawn stacked, Shantell Sans handwritten note with a physical arrow pointing at its target, tap-the-part check), then "With <child>", then "<child> redoes it in the next lesson". Replaces the old stuck-lesson card (text card with We did it / Not yet). | `app-concepts/parent-home-sentence-v2/walk-v1/index.html`; `handover/handoff-parent-stuck-walkthrough-2026-12-20.md`; `handover/parent-experience/stuck-lesson-walkthrough-plan-v1.md` |
| A6 | **Together time**: a weekly shared moment, with an hour : 15-minute : am/pm time wheel (any time, e.g. 3:30, 4:15), day circles, and a note on the child's own card afterwards. Needs reminders/storage not yet built, so "missing" is expected; report how the built home handles the button. | `app-concepts/parent-home-sentence-v2/tog-390.png`, `index.html`; `handover/parent-experience/target-v1.md` item 6 |
| A7 | **Downloadable subject report (design B, "one page, one big thing")**: one PDF per subject downloaded from that subject's screen; white A4 paper; every lesson needing help gets a step-by-step page and a "do together" page; every lesson covered is shown with one real question; a teacher page in plain words (Gets it right on own / Still right weeks later / Working on it now / Revising). Today's report is the browser print of the weekly report. | `app-concepts/parent-download-report/v2/index.html` (+ `m1.jpg` to `m10.jpg`); `handover/handoff-parent-download-report-v2-2026-12-20.md`; `handover/parent-experience/download-report-plan-v1.md` |
| A8 | **Parent bottom bar / navigation**: the old four tabs (Dashboard, Child performance, Recommendations, Settings) are REPLACED by one child page in layers plus a short bar. The exact bar (Home / Together / Settings, or This week / Cards / Settings) is still an open decision; flag whatever is built and whether the laptop top nav still shows the old four tabs. | `handover/parent-experience/target-v1.md` (conversion 3); `handover/decisions-to-answer.md` item 15 |
| A9 | **Profiles / "Who's learning" / parent PIN**: ONE PIN design (dots plus keypad) for every PIN screen; lock message matches the server (3 tries, then a growing wait). The "Who's learning" door is approved; profiles, parent PIN and add-child were NOT redrawn after the rejected pass. | `handover/screens-left-and-open-decisions-2026-12-20.md`; `handover/app-screen-inventory-2026-12-18.md` item 22 |
| A10 | **Adding a second child later**: reuse the onboarding steps (child's name, grade, subject, avatar, PIN). | `handover/app-screen-inventory-2026-12-18.md` item 23; `handover/app-redesign-record-2026-12-18.md` |
| A11 | **Parent entry**: parent home opens first on the parent's own phone, with a reminder link that skips "Who's learning" when already signed in (PIN if set). Login routing is a critical area: report only. | `handover/parent-experience/target-v1.md` conversion 1; `handover/decisions-to-answer.md` |

## Never approved: flag every one of these for REDESIGN (not restyle)

- **Parent Settings** (`/parent/settings`): today a desktop-style side rail of five sections (Children, Parent PIN, WhatsApp, Plan and payments, Account) with child tiles. Stiano did not approve it. The intended direction (a proposal, not approved): children first (open a child to edit, reset PIN, remove), then a short list for WhatsApp, plan and account.
- **Plans and payment** (`/parent/plans`) and the subscription banner.
- **Tips**: any "tips" content or page for parents or kids. Tips were never part of the redesign. The separate parent Progress and Tips pages are to be removed (decided yes in principle).
- **Recommendations** and **Child performance** pages on the parent side (the old tabs), if still reachable.
- **ParentDashboard.tsx** (the old weekly report page with the 7-dot strip, status list by family and summary sentence): replaced by A1 to A5.
- Any parent-side component that is a **leftover old component** (mini card fan, subject list rows, stacked report cards, dot strips used as the only element, rings or gauges as the main read, "x of 9 lessons" counts).
- Any screen that shows "Mathematics" hard-coded where a subject layer should be.
- Shared parent states (loading, errors, offline, empty): approved only as "drawn once and reused"; report whether parent screens use a shared dark version.

Also check the rules these screens must obey: no tick inside a right-answer button; centred headings and instructions in the app; Shantell Sans for explainer notes with an arrow physically pointing at the target (check the arrow direction in the code, not just that an arrow exists); no promise of details a setting controls (for example a fixed report day); no "no password" or login-method promise; no stock phrasing like "one step at a time"; no line that sets Gradia against school or blames teachers.

## Files to read (frontend scope; read-only)

Parent pages:
- `frontend/src/pages/parent/ParentHome.tsx`
- `frontend/src/pages/parent/ParentSubjects.tsx`
- `frontend/src/pages/parent/ParentSubject.tsx`
- `frontend/src/pages/parent/ParentPace.tsx`
- `frontend/src/pages/parent/ParentStuckWalkthrough.tsx`
- `frontend/src/pages/parent/ParentSubjectReport.tsx`
- `frontend/src/pages/parent/ParentDashboard.tsx`
- `frontend/src/pages/parent/ParentSettings.tsx`
- `frontend/src/pages/parent/Plans.tsx`
- `frontend/src/pages/parent/home/parentHomeData.ts`, `parentParts.tsx`, `parentSample.ts`

Parent components and shell:
- `frontend/src/components/parent/` (all files: `BandSlots.tsx`, `ParentModal.tsx`, `SubscriptionBanner.tsx`, `useReportLanguage.ts`)
- `frontend/src/components/layout/Shell.tsx`, `Topbar.tsx`, `NotificationBell.tsx`, `SharedPhoneGuard.tsx`, `NotMeSheet.tsx` (only the parts the parent side uses)
- `frontend/src/components/profiles/ProfilesStage.tsx`
- `frontend/src/pages/profiles/ProfilePicker.tsx`
- `frontend/src/pages/landing/LoginParent.tsx`
- `frontend/src/App.tsx` (the `/parent*` routes, `ProtectedRoute`, role redirects, the remembered-parent skip)
- `frontend/src/components/auth/` (PIN pad components; check how many PIN designs exist: `PinPad` and `LoginPinPad`)
- Any parent-related files under `frontend/src/store/`, `frontend/src/hooks/`, `frontend/src/lib/` and `frontend/src/styles/` that `grep -ril "parent"` finds (list them, read the relevant parts only)

Do NOT read: admin pages, landing/marketing pages, learner lesson player, backend. Do not run the app.

Design records to read first (short; they hold the targets above): `handover/app-redesign-record-2026-12-18.md`, `handover/app-screen-inventory-2026-12-18.md`, `handover/verification-table-2026-12-21.md`, `handover/decisions-to-answer.md`, `handover/screens-left-and-open-decisions-2026-12-20.md`, `handover/parent-experience/target-v1.md`, `handover/parent-experience/parent-home-lines-v1.md`, `handover/parent-experience/design-rulebook-v1.md`.

## How to check each screen

For every parent screen/route you find in `App.tsx` and the files above:
1. Find the file and the component that renders it.
2. Find its approved design (A1 to A11) or decide it has none.
3. Compare in code: background colour token(s), layout structure, which components are used, copy strings (every user-visible line), what data each line uses, navigation (bottom bar, back, child switcher), animation, PIN handling.
4. Decide: matches / restyle-only / missing / never approved. Quote the exact file and line numbers for anything you claim, and quote the actual copy string for any line you criticise. If you cannot verify something from the code, write "cannot verify from code" and do not guess.

Known facts to check, not assume (from `verification-table-2026-12-21.md`): the home, all-subjects, pace and walk-through were rebuilt on 21 Dec (branch `feat/verify-all-screens`, now merged to main at 2d207b7, so the code you read includes it); the subject screen had no approved prototype; Together time is not built; parent Settings/Plans on laptop still show the old top nav (Dashboard / Child performance / Recommendations); the subject report was "not compared line by line". Confirm or contradict each against the code in front of you.

## Output format (exactly this)

1. **Branch and commit read** (run `git branch --show-current` and `git rev-parse --short HEAD`).
2. **Summary in 8 lines or fewer**: how many screens match, restyle-only, missing, never approved; the three biggest causes of the inconsistency.
3. **One table per parent screen or route**, with exactly these rows:

| Field | Answer |
|---|---|
| Screen / route | |
| File(s) and line range | |
| Approved design (A-number and prototype path) or "none" | |
| Verdict | matches / restyle-only / missing / never approved |
| Background and one-dark-experience check | |
| What differs from the approved design (specific; quote copy strings and line numbers) | |
| Old components still present (name them, with file:line) | |
| Lines that state only a count, not what it means for the child | |
| Hard-coded or fake data shown to real parents | |
| Navigation and child switcher behaviour | |

4. **Screens in the code with no approved design**, as a list: route, file, what it does today, "today it's X" in one sentence.
5. **Approved features not found in the code at all** (A1 to A11 items with no implementation).
6. **Cross-cutting problems** (for example: two PIN designs, old top nav on laptop, hard-coded "Mathematics", a navigation structure that still has the four old tabs, different background tokens between screens).
7. **Questions for Stiano**: anything you could not verify, or where the records disagree with each other. Do not answer them yourself.

Rules for your answer: be specific, quote file:line, keep each cell short, no code fixes, no rewriting of copy, no praise padding. If a record contradicts another, say which two and what each says.
