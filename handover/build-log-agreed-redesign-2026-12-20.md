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

## Plans and M-Pesa look, Learned signal

Frontend build passes. Not seen in a browser.
- `frontend/src/pages/parent/Plans.tsx`: plans are large selectable rows (price big, period under, green ring when chosen, yellow "Best value" note on its row); price still from the API. Phone field below; fixed bottom button "Pay KSh X with M-Pesa" (X = plan price times children covered). Waiting is a full-screen "Check your phone" with a drawn phone and a notification that pulses twice. Outcomes: confirmed (confetti, green), cancelled and timeout (yellow), failed (red) with "Try again". Payment calls and state flow unchanged; one added state `failure` only picks the wording. Free-trial block kept.
- `frontend/src/components/parent/SubscriptionBanner.tsx`: one thin tappable strip to /parent/plans; yellow for grace and ended, ink for no plan and renew early.
- `frontend/src/styles/parent.css` (end of file): `pl-` styles.
- Learned signal: `backend/learner/services/lessonChooserLogic.js` `lessonLevel` (0 not learned, 1 Learned = lesson completed, 5 Mastered = every outcome mastered; levels 2-4 are time based and not derived). `lessonPlayerService.js` answer response now adds `justLearned`, `levelBefore`, `levelAfter`, `levelRose` from lesson progress and skill_mastery read before and after the answer. No schema change. Test added in `backend/test/lessonChooserLogic.test.js`.
- `frontend/src/lib/api.ts` types; `DatabaseLessonPlayer.tsx` card moment and deck-complete now fire from `result.justLearned`; Mastered kind also from `levelAfter === 5`. Deck-complete still needs the other lessons of the family completed from the catalog.
- Backend `npm test`: 13 failures, same 13 with and without my change (auth, consent, payments, whatsapp, node tests, question pools); lessonChooserLogic tests pass.

## Auth: child PIN and avatar, one PIN design, Not me

Approved by Stiano. No database migration (users.pin_hash is already nullable TEXT: migration_family_profiles.sql:4; User.js maps null). Backend tests could NOT be run here (backend/node_modules is missing, so bcrypt cannot load); `node --check` passes on every changed backend file. Frontend `npm run build` passes.

Backend
- `backend/family/services/profileService.js`: createChildProfile no longer needs or stores a PIN (pinHash null) and defaults the picture to `neutral`. New `setupChildPinAndAvatar` (child sets PIN + picture once; 409 PIN_ALREADY_SET if a PIN exists; hashed with the same bcrypt rounds; resets failed-PIN counters). `loginWithGradiaId` with no PIN on a child with no PIN returns `needsSetup: true` plus a setup token (no normal token), still honouring the plan gate. `lookupGradiaId` now also finds children with no PIN and says `needsSetup: true`. `enterProfile` (profile picker) does the same for a child with no PIN, instead of failing "Profile has no PIN set". Lockout rules, passwords, parent_id links unchanged.
- `backend/models/User.js`: new `updateIfNoPin` (update only `where pin_hash is null`) so two quick requests can never overwrite a PIN.
- `backend/utils/jwt.js`: `signSetupToken` (15 minutes, claim `setupOnly`).
- `backend/middleware/auth.js`: `authenticate` now rejects setup-only tokens everywhere (403); new `authenticateSetup` accepts only them.
- `backend/family/routes/index.js`, `controllers/profileController.js`: `POST /api/profiles/child/setup` (rate limited with the Gradia login limiter, setup token only).
- `backend/test/family-profiles.test.js`: removed the "PIN must be 4 digits" create check, create now expects hasPin false and avatar neutral, lookup of a no-PIN child expects needsSetup; new tests for needsSetup, setup-token isolation, one-time set, no overwrite (409, hash unchanged), plan gate, and picker needsSetup.

Frontend
- `components/auth/PinKeypad.tsx` (new): `PinDots` (true dots) and `PinKeypad` (controlled dots + keypad for forms). `LoginPinPad.tsx`: dots instead of boxes, "That's not it. 2 tries left." from the server's remainingAttempts, "Wait 30 seconds, then try again" counting down, optional `lockedUntil` for an already-locked profile. `PinScreen.tsx` and `PinCreate.tsx` (new): avatar above dots, heading says whose PIN, type-twice flow.
- `pages/profiles/ProfilePicker.tsx`: learner, parent and admin PINs, "create parent PIN" and the add-child parent PIN check all use the one design (full screen, no more modals). A child with no PIN is sent to first login. Reads `location.state.pickProfileId` (from Not me).
- `pages/parent/ParentSettings.tsx`: reset PIN (twice) and remove-child PIN use `PinKeypad`.
- `pages/auth-ui/LearnerWizard.tsx`: removed the learner PIN step and the picture pick; parent PIN steps use `PinKeypad`; copy says the child picks their own picture and PIN. `NewLearner` no longer has pin or avatar.
- `pages/landing/LoginLearnerSetup.tsx` (new) and route `/login/learner/setup` in `App.tsx`: first login, picture (12 picks, v2-13), then PIN twice (v2-14), with a thin progress bar. The "first card" screen (v2-15) is not built; the child lands on the learner home. `LoginLearnerId.tsx`: when lookup says needsSetup it gets the setup token and goes there. `LoginLearnerPin.tsx`: heading "<Name>'s PIN", passes tries left.
- `store/useAuthStore.ts`, `lib/api.ts`: `completeChildSetup`, `childSetup`, `needsSetup`/`setupToken` types, createChild no longer sends pin; api errors now carry `remainingAttempts`, `locked`, `lockedUntil` (before, the wrong-PIN count never reached the screen).
- `components/layout/LearnerFrame.tsx`, `NotMeSheet.tsx`, `styles/learner-home.css`: the learner's picture is now the "Not me" button (header on laptop; "Me" in the phone bar). The sheet lists the family's other learners (existing profiles API, only when the parent's account session exists) and lets the child pick one (goes to /profiles with that profile's PIN pad open) or leave (back to who's learning, or sign out on a Gradia ID session).
- Deleted `components/auth/PinPad.tsx` and `PinBoxes.tsx` (nothing imports them now). `styles/login-flow.css`: dots, keypad-in-forms, progress bar, picture grid.

Risks and open points
- A child with no PIN can be started by anyone who knows their Gradia ID (they get a 15-minute setup-only token and can choose the PIN). Same exposure the ID lookup already had, but now it grants the first PIN. Mitigation idea: parent confirms first login, or a one-time code.
- Setup is not rate limited per child beyond the IP limiter.
- Existing children keep their PINs and pictures. Parents who forget to let the child finish setup see a child with a neutral picture.

- Child first-login setup (`LoginLearnerSetup.tsx`, `PinCreate`, `PinScreen`) moved to the dark stage via an opt-in `dark` prop and `.lg-dark` in `styles/login-flow.css` (gradient, centred 28px heading, thin progress bar, green pill Next fixed at bottom, red errors). Other PIN uses (ProfilePicker, ParentSettings, LearnerWizard) unchanged. Build passes.

## DeepSeek results reviewed and committed (2026-12-21)
- We do wrong-answer lines: 10 files in `handover/wedo-lines-out/` (DEC-7.01 to DEC-8.06). Reviewed: every wrong answer and quoted calculation re-checked by hand across all files (e.g. 0.16 x 6 = 0.96, 80 / 11 = 7 r 3, 16 / 9 = 1.78). Not yet wired into the app (no lesson-file field exists); they sit as data. Known gaps are in each file's `problems` list.
- Missing worked steps: 8 templates changed (FRAC-8.01, INT-8.02, POW-7.01, POW-9.08, WHL-7.04, WHL-7.05, WHL-7.07, WHL-7.16), pools and player-data rebuilt here. Verified: only `why` changed in those pools, no existing why line edited, questionGeneration tests pass (6/6), validator 0 errors. RATIO-8.01/02/03/05 pools also rebuilt (prompt wording "with and", from the earlier template change).
- Known gaps left on purpose: FRAC-8.01 q09 s4 and q10(b) s4 show improper fractions while the stored answer is mixed; INT-8.02 ordering parts name only smallest and largest; 11 FRAC-8.01, 8 WHL-7.04, 5 WHL-7.07, 1 WHL-7.05 parts skipped by design (no step to explain).

## Branch
Work is on `feat/agreed-app-redesign` (renamed from the platform-assigned working branch name per the no-"claude"-in-branch-names rule). Open the PR from this branch.

## PIN screens all dark (2026-12-21)
- `PinScreen` and `PinCreate` now default `dark` to true, so ProfilePicker (learner, parent, admin, create parent PIN, add-child check) is on the dark stage.
- `AuthFrame` has a new `forceDark` prop (ignores system theme). Passed from `LoginLearnerPin`, `LoginLearnerId` and both frames in `LearnerWizard` (PIN step and all steps).
- `styles/login-flow.css`: the dark variables and keypad, dots, message, ghost, field and progress rules now also apply to `.gs-stage` (ParentSettings keypads, which had no PIN colours at all) and `.st-sheet.lg-root` (shared-phone "Type your PIN" sheet).
- Still light by design (not PIN screens): `LgPhone` (unused), SharedPhoneGuard Done button/idle overlay, Login, Signup and LoginParent (follow system theme).
- Build passes. Not checked in a browser.
- Dark stage always: `AuthFrame` is dark by default (`forceDark ?? true`, no system-theme check), so Login, Signup, learner Gradia ID/PIN and LearnerWizard are always dark; `auth-ui.css` adds the stage gradient. LearnerWizard (class `ax-wiz`) main button is the fixed bottom green gradient pill, 58px. `.lg-done` (SharedPhoneGuard) is the gradient pill; its idle overlay and LoginParent already use the always-dark `.gs` stage. `.st-sheet.lg-root` no longer gets min-height 100dvh (shared-phone PIN sheet is now content height). Build passes; not checked in a browser.
