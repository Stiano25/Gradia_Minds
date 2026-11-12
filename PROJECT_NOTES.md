# EduVibe project notes

Short briefing for anyone (human or helper) starting work. Last updated: 11 Nov 2026.
Items marked **Q:** are open questions for Stiano, not facts.

## What EduVibe is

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
- Pass bands (below 60 / 60 to 79 / 80+), placement game, weekly parent summary.
- Audio and Kiswahili, offline PWA, business model.

## Questions for Stiano

- **Q:** The 9 Nov status says retakes, the 3-miss rule and the real parent dashboard were on PR #3 (not merged). `main` now has PR #4 with similar commits. Is everything from PR #3 now on `main`, and is PR #3 closed?
- **Q:** Has a logo, mascot or account model been chosen since 9 Nov?
- **Q:** Should `brand-2026-11-08/` and `ui-audit-2026-11-08/` (local only) be kept out of the repo on purpose?
- **Q:** Any decisions made in chat that aren't written in the repo?
