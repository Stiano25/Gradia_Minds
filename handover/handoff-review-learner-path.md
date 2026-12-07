# Handoff: reviewing DeepSeek's learner path work

## Goal
Claude is the reviewer on Stiano's PC; DeepSeek (VS Code) writes the code. Review only: no code changes, commits or pushes. Run `npm test` in `backend/` and `npx tsc --noEmit` in `frontend/`.

## Decisions
- Stiano does the tasks in `handover/message-to-frank-2026-11-30.md` with DeepSeek (relayed by the coordinator).
- After a parent action: "Great, keep it up!" / "No problem, try it this week."

## State
- Task 1 (recommender): approved. `feat/recommender-nodes` at `b56eb15`, pushed.
- Task 2 (Learn area): `feat/learn-area-nodes` at `9065f5e`, approved; 531/531 tests, tsc clean.
- Migration `migration_lesson_selections_node_id.sql`: Stiano reported running it on Supabase (not checked by a reviewer).
- Task 3 (parent screen, `handover/vscode-prompts/03-parent-screen-fixes.md`): `feat/parent-screen-fixes` at `c727400` (from `main` `b6a98bc`), approved; 508/508 tests, tsc clean. A trial merge with Task 2 was run (see thread).

## Open
- Screen / Vercel preview check for Tasks 2 and 3.
- `GET /parent/children/:id/progress` still returns scores and counts; no screen calls it (older code, outside Task 3).
- Kiswahili family names are empty in `familyNamesSw.js`; they show only after Change 5.
- `Dashboard.tsx` recent lessons may still link Grade 7-9 learners to `/learner/lessons/...` (changes 1 and 2 of the brief).
- Change 5 (parent report reads new practice data) not started.
