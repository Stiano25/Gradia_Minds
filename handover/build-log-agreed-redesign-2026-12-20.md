# Build log: agreed redesign (2026-12-20)

## Profiles, login, states
Presentation only. New shared stylesheet frontend/src/styles/stage.css (classes gs-*), new frontend/src/components/stage/DarkStage.tsx. Errors stay red (#FF6B73 on dark).
- LoginParent.tsx: dark stage, "Welcome back", 56px dark fields, "Sign in" fixed at bottom, error red under the password field. Login logic untouched. No "Forgot password" (no route exists).
- ProfilePicker.tsx: avatars on the stage (no tiles), parent's initial far right in the top bar, locked child dimmed with lock badge and real wait from lockedUntil ("Try again in N minutes"), plan ended = dimmed avatars + yellow line + "Renew plan", dashed "+ Add child" avatar, error = red line + "Try again" button. Learner PIN view left as it was (PIN is another helper's).
- SubscriptionRequired.tsx: avatar, "Your lessons are paused", "Ask your parent to renew the plan.", ghost back buttons.
- SharedPhoneGuard.tsx: full dark "Still there?" with countdown ring round the avatar, "I'm here", ghost "Not me" (calls the same sign-out as Done). NotMeSheet.tsx: dark bottom sheet with the child's avatar.
- States.tsx + states.css + App.tsx PageFallback + learner-states.css (.ls-fb): errors on dark stage with red line and one green button; offline strip thin yellow "You're offline. Your answers are saved." (true: answers queue in localStorage, answerQueue.ts), "Back online" green for 2 s; empty = title, Shantell note with arrow, button; page loading = logo mark, "Still loading..." after 3 s. NotFound.tsx on the dark stage.
- Open: Shantell Sans font is not loaded (falls back to Caveat); "Not me" sheet shows only the child's avatar, not other family avatars (needs data the sheet does not get).

## Settings, My progress, Recommendations

Presentation only. Build passes (`cd frontend && npm run build`). Not checked in a browser.

- `frontend/src/pages/parent/ParentSettings.tsx`: the rail and panels are replaced by one dark list page with groups Children, Parent PIN, Plan, Account. Rows sit on 1px lines, with no cards. Handlers, API calls and state are unchanged.
  - Children rows (avatar, name, grade) open a child screen: Edit name and grade, Reset PIN, Gradia ID with a Copy button, and "Remove child" last in yellow, confirmed by the parent PIN.
  - Parent PIN, Plan and payments each open a short screen. Account holds Log out, then Delete account last in yellow (password confirm).
  - The modals became inline screens driven by the same state variables. ParentModal is no longer imported here.
  - The WhatsApp section is hidden behind `SHOW_WHATSAPP = false`; its code and API load are kept.
  - Toasts: success is green, error is red (Stiano override). Warnings are yellow.
- `frontend/src/styles/parent-settings.css` (new, `gs-` classes).
- `frontend/src/components/learner/progress/PageFrame.tsx`: adds the `ls-dark` class and imports `frontend/src/styles/learner-progress-dark.css` (new). This restyles My progress and Recommendations as a dark stage with flat rows and 1px lines. Print reverts to light. `LearnerProgress.tsx`, `Recommendations.tsx`, `learner-states.css` and `StatePanel` are untouched.
- Left as is: PinBoxes (the 4-box PIN input) is still used for PINs in settings; the one-PIN-design swap is a separate item. The bottom bar was not changed (waiting for the coordinator's answer on Home and Lessons).

## Parent home, walk-through, report

Routes: `/parent` (home), `/parent/child/:childId/subject/:subject` (subject), `.../stuck?lesson=N` (walk-through), `.../report` (printable per-subject report). Dev-only preview with made-up data: add `?sample=1` (development builds only).

New files
- `frontend/src/pages/parent/ParentHome.tsx`: home (avatar row with J, one message, subjects tray, one fixed button).
- `frontend/src/pages/parent/ParentSubject.tsx`: subject screen (Needs help / On its way / Mastered, walk-through button, report link).
- `frontend/src/pages/parent/ParentStuckWalkthrough.tsx`: 5-step walk-through plus end screen.
- `frontend/src/pages/parent/ParentSubjectReport.tsx`: design B report, white A4 pages, Print > Save as PDF.
- `frontend/src/pages/parent/home/parentHomeData.ts`: loads existing parent APIs only (children, profiles for avatars, weekly report, lesson catalog), builds subjects, picks the home message.
- `frontend/src/pages/parent/home/parentParts.tsx`: dark stage, fixed Dock button, loading and error states, `useChildHome`.
- `frontend/src/pages/parent/home/parentSample.ts`: dev-only sample data.
- `frontend/src/styles/parent-home.css`: `ph-` and `rp-` styles.

Edited files
- `frontend/src/App.tsx`: `/parent` now renders `ParentHome`; three new routes. `ParentDashboard.tsx` is left on disk, unused.
- `frontend/src/components/layout/Shell.tsx` (StaffShell): `/parent` and `/parent/child/*` skip the green band frame so they can be full-screen dark. Settings and Plans still use the frame.

Stubs and data gaps (all labelled in the UI)
- Walk-through question, working, fix, practice questions: no parent endpoint. Real parents get 2 screens (lesson, one ask); full 5 steps only with `?sample=1`.
- "Away" uses "no practice this week" (no days-since-practice signal). Back, Unstuck, Mastered-this-week moments and the tries / new-lessons counts are not built (no data).
- Subject for grades 7 to 9 is assumed Maths (lesson list has no subject field).
- Which lessons are in "Needs help" comes from the weekly report's gapSkills; "On its way" and "Mastered" come from the lesson list (no dates).
- "Remind me later" and Together time not built (needs WhatsApp, parked). No WhatsApp entry on these screens.
- Shantell Sans is not in the app; notes use Caveat (existing hand font).

## Fonts, dark parent shell, log out

Presentation only. Build passes. Not checked in a browser.
- Shantell Sans: installed `@fontsource/shantell-sans` (frontend/package.json), copied latin 400/600/700 woff2 into `frontend/public/fonts/`, `@font-face` in `src/styles/globals.css`, and `--font-hand` now starts with Shantell Sans (Caveat is fallback). Caveat names switched in learner-home.css, learner-states.css, login-flow.css, parent.css, parent-home.css, celebrations.css, tile.css, player.css, auth-ui.css. Font sizes were lowered (Shantell is wider); eyeball them. Landing/marketing untouched.
- Dark parent shell: `ParentFrame` root in `components/layout/Shell.tsx` gets `gp-dark`; overrides at the end of `src/styles/parent.css` turn the band, sheet, dock, panels, plan cards, inputs, buttons and notices dark. Settings and Plans now sit on the stage gradient. `Plans.tsx` and `SubscriptionBanner.tsx`: colour classes only (banner yellow for grace/expired/expiring, no red; Plans current-access box yellow when not active; errors stay red).
- Log out: `Stage` in `pages/parent/home/parentParts.tsx` now shows a small ghost "Log out" at top right (same `logout()` then `/login` as Settings), covering ParentHome, ParentSubject, walk-through and report (hidden when printing). Settings and Plans keep their frame/Settings log out.

## Walk-through endpoint (not built, feasible without schema change)
Real parents still get the 2-step walk-through. A read-only GET under `backend/parent/routes` can assemble it with no schema change: check `parent_links`; read the latest wrong row from `learner_node_answers` (grades 7-9: question_prompt, typed_answer, mistake_id, failing_step_id; migration_learner_node_answers.sql:3-30) or `skill_attempts` (question_id, selected_option_index, misconception_key); fix lines from the node template mistakes (`question-generation/templates/RATIO-8.01.js:17-40`) and `ratioq.js:86-90`; practice items from the question bank by grade and sub-strand. Not built because still unverified: whether question_id matches question_bank_entries.id for grades 4-6, whether misconception_key/response_value are populated, and where the correct answer sits in the bank JSON. Needs a read of real rows first.

## What to look at on localhost (Stiano)
1. Start backend :3000 and frontend :5173 (`cd frontend && npm i` if needed). In backend/: `npm run questions:build && npm run questions:validate && npm run player:export` for the "with and" wording.
2. Lesson: miss several questions (go back a step, names the step); "Try again" label; finish a round (1A/1B/1C rotate by round); earned card then deck-complete; mastered; bottom bar Home and Lessons.
3. Learner home: stuck card shows "Helps with <stuck lesson>".
4. Parent: /login/parent, /profiles (locked child, plan ended), /parent home, subject, walk-through (add ?sample=1 in dev for all 5 steps), report (Print > Save as PDF), /parent/settings, /parent/plans, Log out top right.
5. Shared phone "Still there?", "Not me", offline strip, 404, loading.
6. Shantell Sans sizes (cut ~25-30% from Caveat sizes): check every handwritten note and arrow.
7. Waiting for OK: handover/pending-critical-changes-2026-12-20.md.
