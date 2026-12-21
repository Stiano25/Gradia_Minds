# 01 Context: what you are building and the rules that never change

Read this whole file before any step. It is the only place the fixed rules live; the step files refer back to it.

## 1. The product
- **Gradia Minds** is a learning platform for all subjects. Maths is only the first subject being built. Never describe it as a maths app in any copy.
- It is for Kenyan learners in **Grades 7 to 9** (maths first), their parents, and the team (admin).
- **Nothing is live.** The website, the app and the ads are not launched. Never write "live", "on the site today" or "what we promise users". In notes say "the draft copy in the repo".
- **The repo, folders and code still say "EduVibe".** The product name in any text a user reads is **Gradia Minds**. Do not rename folders, packages or files.
- The owner is **Stiano**. He does not run commands. His Claude tokens are used up until Thursday, so you build alone; he and Claude review together on Thursday (see `99-review-checklist.md`).

## 2. Stack and folders (checked in the repo)
- `frontend/`: React + TypeScript + Vite + Tailwind. Pages in `frontend/src/pages/{learner,parent,landing,profiles,admin,auth-ui}`, components in `frontend/src/components/**`, styles in `frontend/src/styles/*.css` and per-component `.css`. Routes are in `frontend/src/App.tsx`. API client is `frontend/src/lib/api.ts`. Auth state is `frontend/src/store/useAuthStore.ts`.
- `backend/`: Node + Express + Supabase (Postgres). Areas: `backend/{admin,learner,parent,family,whatsapp}`, tests in `backend/test/` (`cd backend && npm test`), SQL in `backend/database/`.
- Lessons for Grades 7 to 9 are files in `backend/concept-brain/lessons/` (`<NODE>.md`, `<NODE>.screens.json`). Question pools come from `backend/question-generation/` (`npm run questions:build`, `questions:validate`, `player:export` in `backend/`). The node player reads `frontend/public/player-data/<NODE>.json`.
- Learner player for Grades 7 to 9 is at `/learner/player/:nodeId` (`frontend/src/pages/learner/player/LessonPlayerPage.tsx`, `useLessonPlayer.ts`, UI in `frontend/src/components/learner/lessonplayer/`). `OldPlayerGate.tsx` sends Grades 7 to 9 away from the old `DatabaseLessonPlayer`.
- Build check: `cd frontend && npm run build` (must pass). Dev servers: backend :3000, frontend :5173 (`cd frontend && npx vite --port 5199` is fine for your own renders).
- Rendering for checks: Playwright is installed on the machine. Mock the API with `page.route('**/api/**', ...)`; examples are in `handover/render-scripts-2026-12-21/` (`shot.js`, `shot2.js`, `decks.js`, `learned.js`). Real logged-in flows need Supabase, which you may not have: say so in your report instead of guessing.

## 3. Fixed constants (the same on every screen; never changed by a step)
**Background.** Every static screen, learner and parent, uses the dark ink stage:
`radial-gradient(120% 70% at 20% 0%, #2A2540 0%, #18151F 55%, #100E16 100%)`. Text `#F3F2F7`, secondary text `#B9B6C6`. Source of truth: `app-concepts/src/v5.py` line 4 and the approved images. Exceptions, and only these:
- the lesson **question card** and the **earned card** are white paper (`#FFFFFF` to `#F7F6F2`);
- the **downloadable parent report** pages are white A4 (Stiano decided this on 20 Dec);
- animated celebration moments may use their own background;
- the marketing website (landing, about, blog, privacy) has its own identity and is **out of scope** here.
No white sheets, no light-grey panels, no mint/green top band on any app screen.

**Logo.** Always the real logo through `frontend/src/components/brand/Logo.tsx` (`<Logo variant="mark" tone="dark" />` on dark stages; files in `frontend/public/brand/gradia/`). Never draw a stand-in, never hard-code a logo path.

**Fonts.** Lexend = body (never under 14px on phones). Encode Sans 600 = headings and maths (headings 28px/1.15, letter-spacing -0.02em, **centred**). **Shantell Sans = every handwritten explainer note** (it replaced Caveat; Caveat is only the CSS fallback). All three are already loaded (`frontend/public/fonts/`, `frontend/src/styles/globals.css`).

**Main button.** One per screen, fixed at the bottom, 58px tall, fully rounded (pill), green gradient `#14D466` to `#04AE4D`, **ink text `#14111F`** (white on green fails contrast). The small arrow chip appears only on forward actions (Next, Start, Try again), never on Check or Set. Second action = ghost text button. Third = outline button. **No tick inside a right-answer button.**

**Fields.** 56px high, `#221F2C`, 1.5px `#4a4659` line, green line on focus.

**Colour meanings.** Green `#05BE55` = working, right, the main action. Yellow `#FFC81E` = look at this, "not yet", warnings, the expired-plan strip. Ink `#14111F` = structure. A **learner's answer is never red**: a miss is yellow. Use green and yellow with restraint; never splash them.

**Errors and toasts (Stiano's override, recorded in `handover/build-log-agreed-redesign-2026-12-20.md`).** Form and system errors are **red `#FF6B73`** on the dark stage, shown under the field or in the centre of the screen with one fixing button. Success toasts are **green**. Warnings (plan ended, grace period) are yellow. `design-instructions-remaining-screens-2026-12-20.md` and `deepseek-onboarding-rebuild-2026-12-21.md` say "no red anywhere / errors yellow": **they are older, the red-error rule wins** (see open item O1 in `02-decisions.md`; Stiano confirms on Thursday).

**Handwritten notes (Shantell Sans).** Every note is anchored to what it explains with a small arrow that physically points at that thing, in whatever direction it needs (never a default down arrow). Check the arrow direction in every render.

**Bottom bar for the learner.** Home and Lessons only. There is **no Cards tab** and no `/learner/cards` route (dropped by Stiano on 20 Dec). Earned cards live on their decks in the Lessons tab.

**PIN.** One PIN design everywhere: four dots plus a number keypad (`frontend/src/components/auth/PinKeypad.tsx`, `LoginPinPad.tsx`). Never bring back the four-box PIN.

**Mastery levels.** Our own, never school or KNEC grades: Learned, Remembering, Holding, Strong, Mastered (plus Stuck and Needs refresh). Parent groups: Needs help, On its way, Mastered. The check schedule (`nextCheckAt`) is never sent to or shown in the app.

## 4. Design rules in plain form (project rules 38 to 82)
1. **Do not box content.** A container must do a job. No stacked cards, no box inside a box, no generic checkmark lists.
2. **Real system, real content.** Real avatars (`frontend/src/components/avatars/careers.ts`, 24 careers), real lesson text, real consent wording. Never placeholder text in a shipped screen. A missing data field is reported, not invented.
3. **Centre headings and instructions** in the app.
4. **Copy.** Talk like across a table: who it is for, what they get. No hooks, metaphors, slogans, "X, Y." shape, filler such as "one step at a time". No line sets Gradia against school or implies teachers failed. Never stereotype an audience. Never promise what is not built (for example "every subject"). Never promise "no password" or any login method. Do not promise a fixed report day. Do not repeat the brand name in a headline.
5. **Every line says what it means for the child.** "Practised 3 days" alone fails; say the implication.
6. **Hierarchy.** One moving thing per calm screen, on the most important item. Celebrations may use several moving parts. Motion must show, not decorate: no looping "breathing" pops on calm screens.
7. **No ability labels** ("weak in"), no comparing with classmates.
8. **Parents are tired and may have weak English.** Few words; one sentence they can retell. No scrolling to the bottom of long pages: depth comes from tapping into short screens.
9. **Parent views are built for a year in:** many subjects, many lessons, parent chooses the subject, levels are ours. Do not hard-code "Maths" where a subject layer belongs.
10. **Times a parent picks are flexible** (any time, 15-minute steps such as 3:30, 4:15), never a few fixed options.
11. **Teaching style: understand first.** One idea per screen, Next to move on, quick checks answered before moving on, every task screen has a clear instruction. Lesson content stays exactly as in the lesson files; only presentation changes.
12. **Typography lean on mobile.** Few words, sized to read comfortably, never crowded. Check 360px wide carefully.
13. **Build exactly what was approved first**; do not swap in your own idea. Where the approved design leaves something open, reuse an existing pattern from the same screen family; never add a one-off style.
14. **Do not remove an approved element** (Shantell notes, arrows) and do not add elements the design does not show.
15. **A build is done only when verified** (rule 82): render every touched screen at **360, 390, 768 and 1280** wide, compare each with its approved design file, and report a table (screen, approved design, matches / differs / missing, fixed). "The build passes" is never "done".

## 5. Critical areas: STOP and report, do not change
Auth and login logic, payments, database schema and migrations, parent-child links, existing production data, deployment/cron config. If a step seems to need any of these, stop that step and write what is needed in your report. (Two steps are pre-approved with exact limits: the child first-login PIN/avatar, already built, and the Together time table in step 06.)

## 6. Git
- Never use the word "claude" in a branch name, commit message or PR text. Do not add Claude co-author lines.
- Work branch for the whole pack: `feat/deepseek-build` (from `main`). One commit per step with a message that says specifically what changed.
- If your tool cannot run git, say so in the report and leave the files changed; Stiano's Claude session will commit.
- Every change to code another person wrote is logged in `handover/deepseek-build-log.md` (file, what changed, why).
- Keep your tool output short: do not paste whole files or long diffs in reports; point to paths.
