# Handoff: verify and fix the app redesign screen by screen (2026-12-21)

Goal: every screen in app-screen-inventory-2026-12-18.md rendered at phone size (390x844, 360x800), compared with its approved design, fixed where it differs, and reported to the coordinator as a table (screen, matches / differs, fixed) before Stiano is told it is done.

## State
- Repo EduVibe-Ke, branch main = GitHub main, last commit 507cdc3. Feature branch feat/agreed-app-redesign has the same history. Stiano's PC (E:\EduVibe Ke) is on 507cdc3, backend :3000 and frontend :5173 running (use Remote Control to pull/restart).
- Full change log: handover/build-log-agreed-redesign-2026-12-20.md. Critical changes list: handover/pending-critical-changes-2026-12-20.md (all five were approved and built).

## What was NOT verified (the honest gap Stiano found)
- Only the public login screens and PIN screens were ever rendered. Everything else was built by helpers from written handoffs and checked with `npm run build` only, never opened in a browser.
- Parent home, subject screen, stuck walk-through and report (frontend/src/pages/parent/ParentHome.tsx, ParentSubject.tsx, ParentStuckWalkthrough.tsx, ParentSubjectReport.tsx, pages/parent/home/*, styles/parent-home.css) were built from handoffs, not from the approved sentence-first prototype and walk-through of Dec 20. Stiano says it looks restyled, and the logo differs from the one used in the redesign. Compare against the approved prototypes in handover/parent-experience/ (home-prototype-spec-v1.md, sentence-first-redesign-plan-v1.md, stuck-lesson-walkthrough-plan-v1.md) and the app-concepts/ files in project files; use the same logo as the redesign.
- Payment page (Plans.tsx): after starting the free trial the main button is hidden under the bottom nav bar. Fix (fixed button needs bottom padding / sits above the dock, check parent.css pl- styles).
- Walk-through shows only 2 steps for real parents (no data endpoint). Feasible endpoint design is in the build log.
- Not rendered at all: finishing moments (round done 1A/1B/1C, earned card, deck complete), go back a step, No next lesson, Mastered, Settings, My progress, Recommendations, ProfilePicker, shared phone, states, first-login setup, Not me sheet, Shantell Sans note sizes (cut 25-30% by eye-less estimate).

## How to render
- `cd frontend && npx vite --port 5199`, Playwright (preinstalled, `NODE_PATH=$(npm root -g)`), mock API with page.route or use a temporary preview entry like the pinprev.html approach (delete it after). Real flows need backend + Supabase env which the cloud container does not have; for logged-in screens either mock the API responses or use Remote Control on Stiano's PC.
- Dev preview `?sample=1` shows the full 5-step walk-through with sample data (dev builds only).

## Rules to keep
Project rules 38-58, 69-81 (no boxing, dark ink background everywhere, errors red, success toasts green, expired-plan banner yellow, no WhatsApp, Shantell Sans for notes, one PIN design). Never put "claude" in branch names. Stiano never runs commands: use Remote Control. Doubts to the coordinator.

## Open items for Stiano
- Security gap: child first-PIN claim by anyone who knows an unset Gradia ID (15-minute setup token); one-time code or parent confirmation would close it.
- Backend tests could not run in the cloud container (no Supabase env): run npm test on his PC, especially family-profiles.test.js.

## Scope (Stiano, 2026-12-21): ALL screens
Every screen in the app, not only the inventory file: learner, parent, admin-facing and payment included. Render each one, compare with its approved design, fix what differs, then send the coordinator the table.
