# Gradia Minds project notes

Short briefing for anyone (human or helper) starting work. Last updated: 11 Nov 2026.
Items marked **Q:** are open questions for Stiano, not facts.

## What Gradia Minds is

An adaptive learning platform for Kenyan children, built around the CBC curriculum. Children do short lessons and quizzes; the app tracks how well they know each skill and adapts what comes next. Parents see a summary of their child's progress. Admins build the curriculum and generate lesson content with AI.

Current focus (proposed in the 8 Nov audits): parents as buyers, children as users, Grades 1 to 3, maths first.

## How it is built

- `frontend/`: React + TypeScript + Vite + Tailwind. Pages under `src/pages/` for `learner`, `parent`, `admin`, `landing`.
- `backend/`: Node + Express, Supabase (Postgres) database. Split into `admin/`, `learner/`, `parent/`, each with routes, controllers, services. SQL migrations in `backend/database/`.
- AI content: providers in `backend/providers/` (Claude, DeepSeek, Gemini). Lesson generation lives in `backend/admin/services/lessonGenerationService.js` (very large; read by line range).
- Curriculum: subject > strand > sub-strand > unit > lesson, plus a prerequisite graph.
- Knowledge bank: curriculum PDFs are parsed and chunked so generation can draw on them.
- Question bank: generated questions that admins review and approve.
- Adaptive quiz: `backend/learner/services/adaptiveQuizService.js`. Mastery uses BKT (Bayesian Knowledge Tracing).
- Deploy: Vercel (`vercel.json`, `api/`).
- Tests: `cd backend && npm test` (Node test runner, `backend/test/`). Many manual `verify-*.js` scripts in `backend/scripts/`.

## Key decisions so far, and why

- **BKT for mastery, retuned (PR #2).** Start estimate 0.15, learning rate 0.1. "Mastered" = p(Know) at least 0.95 with at least 4 answers. Guess chance depends on format (typed 5%, drag 10%, multiple choice 1/options). Reason: the old values called skills mastered after 2 correct answers.
- **Retry-round answers don't count as evidence**, since the child has seen the answer.
- **Twin questions keep their operation.** Fixed correct subtraction answers being marked wrong.
- **Stop after 3 misses in a row on a skill**, show a worked example, move on. Reason: avoid frustrating a child.
- **Retakes keep the best score**, so a retake never re-locks the next lesson.
- **Parent dashboard shows only real data** via `parent_links` and `GET /api/parent/children`. Parent accounts are stored as role "learner" and detected at login by email or name (database doesn't allow a 'parent' role).
- **New brand tokens** (purple `#5B3FA8`, sun `#F5A524`, ink `#1E1B2E`; Outfit and Lexend fonts) in `frontend/src/styles/globals.css`.
- **Admin portal redesigned** (11 Nov), and CBC/KICD compliance wording removed because it can't be backed up.

Sources: `EDUVIBE-STATUS-2026-11-09.md` (local folder) and git history.

## Still to do

Before real families use it:
- Remove remaining fake content: notifications, starting streak/XP, "Class Discussion", sign-up testimonials, teacher-focused landing copy, parent menu links to learner pages.
- Remove the one-click admin/parent demo login from the public login page.
- Children's data and consent (Kenya Data Protection Act 2019); likely solved by a parent-first account model.
- Get GitHub Actions tests running (blocked by Actions billing/minutes, not code).
- Re-check that the final quiz score matches the answers (audit item C2).

Open product decisions:
- Account model: parent account with child profiles and a PIN.
- Brand: pick one logo concept, confirm the name, pick a mascot.
- One design system (four colour systems still exist side by side).
- Lesson model: show, try together, practise, checkpoint.
- Pass bands (below 60 / 60 to 79 / 80+), placement game.
- Audio and broader Kiswahili coverage, offline PWA, business model.

## Questions for Stiano

- **Q:** The 9 Nov status says retakes, the 3-miss rule and the real parent dashboard were on PR #3 (not merged). `main` now has PR #4 with similar commits. Is everything from PR #3 now on `main`, and is PR #3 closed?
- **Q:** Has a logo, mascot or account model been chosen since 9 Nov?
- **Q:** Should `brand-2026-11-08/` and `ui-audit-2026-11-08/` (local only) be kept out of the repo on purpose?
- **Q:** Any decisions made in chat that aren't written in the repo?

## New lesson model (13 Nov 2026, branch claude/project-thread-8e8cy0, not merged to main: Stiano said wait)

- Design doc: "Gradia Minds lesson model (new)". Skill map approved: docs/skill-map-g1-3-numbers.md (96 steps, G1-3 Numbers).
- Show me = the lesson; the system (not the child) decides when it plays: new step or struggling. No mode buttons in the new player.
- Code: backend/engine/skillMap (steps), backend/engine/rules/path.js (rules engine, no AI: next activity, step back after 3 misses, adaptive review intervals 1h-60d set by the engine, using a skill in a later step counts as practice), rules/activity.js (builds engine items), learner/services/stepPathService.js, routes /api/learner/path/*. Player: frontend /learner/learn (LearnPath.tsx).
- Generation: DeepSeek writes only words per step (Show me intro/lines, Kenyan story settings, why explanation); engine owns numbers and validates; admin approves at /admin/step-content. Tables: learner_step_state, step_content (created in the evmvru Supabase project; the new SQL has no FK to users).
- Lesson generation refuses subjects outside the engine (Grade 1-3 maths Numbers).
- 13 Nov: all 114 demo lessons, their progress/answers/signals, the question bank, its serve log and lesson pictures were deleted at Stiano's request (no backup; all demos).
- 13 Nov (branch claude/project-thread-9gn7kp): move on and tell the parent. A step with no step-back left parks for 1 day (PARK_MS) after 3 fresh wrong rounds; the path picks another step (or stays if none), and the parent dashboard shows a "needs a little help" note until it is finished. Picture tap targets now at least 44px; wrong-answer messages use pale sun, not red.
- Open: Grade 2/3 test children (waiting for "make them"); Learn rounds don't update BKT skill scores yet; old Lessons page still uses the old generator and refills the question bank; daily plan across subjects; characters parked.
- 15 Nov done: step 1C0 "find the one the same" added as first Grade 1 skill (step-back for 1C1, 1C2, 1C5); steps have a one-line `summary` (separate from official `outcome`); `stepBackTo` routes regrouping steps (2A3 2A6 2S5 to 2W2, 2W3; 3A2 3A5 3S2 to 3W2, 3W3); wrong-answer distractors come from named mistakes (frontend/src/engine/core/mistakes.ts); thousand piece in base ten and place value chart (3W2, 1000-4999); divide_ways tool for 2D3. Decisions in decisions/DECISIONS.md.
- Open (15 Nov): record the mistake label as the evidence error kind; bundles and the column board don't know the thousand yet (column board stops at 999); 1C0 reuses compare_match and needs a real same/different task; 1C7 needs a "needs audio" mark; the new visuals (thousand cube, divide tool) have not been seen in a browser.

## Teaching ways data (Grade 1)
`backend/engine/skillMap/waysGrade1.js` holds the three ways, hard ladder, step-back list and wrong-answer meanings for the 35 Grade 1 steps (1C0 has none: not in the doc). Not wired into `ways` on steps yet: the lesson UI must report a `way` per round first, or steps could never finish. Grades 2 and 3 loaded the same way in `waysGrade2.js` (32 steps) and `waysGrade3.js` (28 steps); `waysForStep` in the skill map index looks across all three. Template and mode per way were picked by keyword from the doc text, so skim them when the templates thread lands. `ways` is still off on steps.

## Landing page rebuild (23 Nov 2026, branch claude/project-thread-dnoi3s)
- All old landing sections deleted and rebuilt (`frontend/src/pages/landing/sections/`, styles in `home.css`). Login and sign-up were not redesigned; public demo-account shortcuts have since been removed.
- Hero (revised after Duolingo comparison): Kai cluster (live Kai plus four outfit Kais from the locked outfit set in public/kai/outfits), the subline as the main centred text, stacked 3D "Get started" and outlined "I have an account". Navbar is just the centred logo. Phone budget at 385x629: logo 60, cluster about 240, text about 120, buttons 52+12+52. Other sections: see below.
- Hero H1 goes well above the 72px spec on purpose (up to 168px fitted). "I have an account" appears once (navbar), per the coordinator's note, not in the footer.
- Not checked on a real phone. Screenshots were taken in a headless browser at 1440, 768 and 390.

## Rebrand to Gradia Minds (Nov 2026)
- The product is now **Gradia Minds** (was EduVibe). Palette: green `#05BE55`, deep `#038A43`, mint `#E7F9EE`, ink `#14111F`, yellow `#FFC81E`, greys (tokens `--color-gradia-*` in `frontend/src/styles/globals.css`). Fonts follow `design/brand/gradia/guidelines/gradia-brand-guidelines.html`.
- Use `<Logo variant tone>` from `frontend/src/components/brand/Logo.tsx` for the logo; do not hard-code logo file paths.
- Mascots (Vibe, Kai, Remy) are retired; remove mascot elements and speaker text when found.
- Not renamed on purpose (could break running config): `admin@eduvibe.com` / `parent@eduvibe.com` / `john@eduvibe.com` accounts, `eduvibe_quiz_sound` localStorage key, `eduvibe_backup_*` backup file names, `eduvibe-session-signing` signing fallback, `'eduvibe'` art-source tag in `engine/things/catalog.ts`.

## Learner recommender (30 Nov 2026)
- Agreed: the learner dashboard shows one recommended lesson for Grades 1–3 too, replacing the guided journey board there. The lesson picker remains available; `/learner/learn` stays accessible from Learn.
- Implemented first slice: continue a started, unfinished lesson before selecting the first unlocked lesson in current CBC order. Mastery/attempt history no longer auto-skips lessons.
- Still open: real school-week sequence across families (CBC fallback still gates by family); gap detection/remediation and return-to-stuck lesson; lesson refresh scheduling; background-only level check; evidence signals and learner check-ins. Do not treat these as implemented.

## Database lesson chooser (30 Nov 2026)
- `/learner/lessons` now lists approved lessons by the learner's grade by default, with earlier/next grade navigation, family grouping, ladder order, and Recommended / Continue / Mastered marks only. Grades are derived from approved lesson data.
- Lesson cards remain open. Unfinished hard prerequisites trigger a warning with “Do that first” / “Start anyway”; each choice is recorded. The selected lesson opens at `/learner/lessons/:id` in the database lesson player.
- The player exposes no answer keys on GET, records answers and mastery evidence, and updates lesson progress. Family certificates are downloadable SVGs and are offered only after every lesson in that family is mastered.
- Apply `backend/database/migration_learner_lesson_picker.sql` manually in Supabase before using the catalog/player; do not assume the tables exist until it is applied.
- Open: there is no school-week ordering field yet, so family order uses existing CBC ordering; agree on the source/field with Stiano before claiming school order. No reliable school-year boundary/trigger exists, so end-of-year grade accomplishments remain unimplemented.

## Parent weekly report (30 Nov 2026)
- `/parent` shows one alphabetically ordered weekly report per linked child, with English/Kiswahili toggle, family status dots paired with words, likely gaps named, and practice days against a four-day target.
- The week is Monday–Sunday in `Africa/Nairobi`. A child’s one action is selected from a likely gap, or the most recently practised family when there is no likely gap. `shown_at`, the parent’s `we_did_it` / `not_yet` response, and `tapped_at` are stored once per parent/child/week.
- After `we_did_it`, the report compares eligible attempts after the tap with the saved baseline; retry, guided, and twist attempts are excluded. This is a practice comparison, not proof that the parent action caused a change.
- Apply `backend/database/migration_parent_weekly_actions.sql` manually after `migration_parent_child_links.sql`. The report also reads existing `skill_attempts`, `skill_mastery`, and `learner_step_state` data; ensure their migrations, including attempt-evidence and twin-consistency columns, are applied.
- Not verified against live Supabase data. English labels and common Kiswahili family/topic labels are provided locally; unrecognized stored skill names may still appear in English.

## Subscription administration and reminders (16 Dec 2026)
- Admin Users shows parent access as pilot, active, trial, grace, expired, or no plan; admins can grant/remove pilot access with 

## ReaWap WhatsApp notifications (18 Dec 2026)
- Parents can opt in at signup or in Parent Settings; WhatsApp messages default to off. Parents can also opt out in settings or reply `STOP`, and `START` re-enables provider opt-in. Consent changes are audit-logged.
- The Vercel Cron endpoint runs daily at 08:00 Africa/Nairobi. It queues Monday parent learning reports and subscription notices 3 and 1 days before expiry and after the existing one-hour grace period. WhatsApp messages contain secure dashboard links rather than detailed child learning data.

## Show me breakdowns (branch feat/show-me-breakdown)
- After a round with a miss, "Show me question N / step k / again" takes a question apart tap by tap. Recipes in `backend/question-generation/breakdowns/`, checked output in `frontend/public/player-data/breakdowns/`. A question without a checked breakdown gets no button.
- Built: RATIO-8.05, FRAC-8.03, INT-8.03. To do: the other 79 lessons, after Stiano has seen these three and the question fixes (fix/lesson-mistakes, fix/deeper-lesson-check) are merged. Start from `handover/show-me/handoff-other-79-lessons.md`.
