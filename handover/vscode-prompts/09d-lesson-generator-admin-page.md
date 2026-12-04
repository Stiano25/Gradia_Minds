# Task 9d: Lesson generator, part 4 of 5: admin backend routes, the generator page, menu change (as patches)

Read `handover/vscode-prompts/09-admin-lesson-generator.md` first (shared rules, who may edit what) and `handover/admin-lesson-generator-plan.md` sections 3, 4 and 7. Needs 09a, 09b and 09c done: `git switch feat/admin-lesson-generator`, check `git log -1`.

## Goal
An admin can open "Lesson generator" under Content, pick grade, family and node, press Generate, watch the steps run, and read the draft with all its check results. Approve, make live and the player preview come in 09e. Hide "Step content" and "Engine" from the menu (flag only). Files with Nzemia (Frank) commits are NOT edited: their changes go in patch files.

## Read first
`backend/admin/controllers/stepContentController.js`, `backend/admin/routes/stepContent.js`, `backend/admin/routes/index.js` (read only), `frontend/src/pages/admin/StepContent.tsx` (page conventions and the admin UI kit in `frontend/src/components/admin/ui/`), `frontend/src/config/adminNav.ts`, `frontend/src/App.tsx` (admin routes, ~lines 209 to 316; read only), `frontend/src/lib/api.ts` (how requests and the auth token are made; read only), and your 09a to 09c files.

## Backend (new files, yours)
- `backend/admin/controllers/lessonGeneratorController.js` with a factory `createLessonGeneratorController({ store, ai, now })` (defaults to the real store and the real AI wrapper) so tests inject fakes. `backend/admin/routes/lessonGenerator.js` exports an Express router built from it. Everything is behind the existing admin guard (the parent router already applies `authenticate, requireRole('admin')`); do not add auth code.
- Endpoints (relative to the router; it will be mounted at `/lesson-generator`):
  - `GET /status`: `{ enabled }` from the `LESSON_GENERATOR_ENABLED` flag, and which AI providers have keys set (booleans only, never values).
  - `GET /families?grade=7|8|9`: families that have nodes in that grade, with counts of nodes by state.
  - `GET /nodes?grade=&familyId=&filter=no-lesson|all`: nodes from `concept-brain` with `{ nodeId, name, level, familyId, playable (in player-data/index.json), gold (locked), latestStatus, versions, hasLiveLesson }`. Default filter is `no-lesson` (not playable and not gold). Order by node order.
  - `GET /nodes/:nodeId/drafts`: versions of one node without the heavy fields.
  - `GET /drafts/:id`: the full row.
  - `POST /drafts` body `{ nodeId, note? }`: `startDraft`; returns the row.
  - `POST /drafts/:id/advance`: `runNextStage`; returns `{ id, status, stage, attempts, lastError, usage }` (small). If another advance for this draft is running, return 409 `BUSY`.
  - `POST /drafts/:id/regenerate` body `{ note }`: new version through `startDraft` with the note carried into the next prompts; respects the regeneration cap.
  - `POST /drafts/:id/reject` body `{ reason }` and `PUT /drafts/:id/note` body `{ note }`.
  - `GET /usage`: totals (calls, tokens, known cost or "price not set") across all drafts, and per node.
- Validate every id and body: node ids against `nodes.json` (reject with 404 `NODE_NOT_FOUND`), draft ids as UUIDs, lengths of text fields capped from `config.js`. `LessonGeneratorError` maps to its HTTP status and `{ error, code }`. Unknown errors give a generic 500 without leaking details or keys.
- Tests (`node --test`, fake store, fake AI, no network, no database): each endpoint's happy path and its error codes; generate refused with `GENERATOR_DISABLED` when the flag is off; gold node refused; BUSY on concurrent advance; regeneration cap; the `nodes` list marks the 6 gold nodes locked and never lists them under `no-lesson`; responses never contain provider keys.

## Frontend (new files, yours)
- `frontend/src/lib/lessonGeneratorApi.ts`: typed calls for the endpoints above. Reuse the same request helper and auth token handling that `api.ts` uses. If `api.ts` does not export what you need, do NOT edit `api.ts` (it has Nzemia commits): write a minimal helper in this new file that reads the token the same way, and say how in your report.
- `frontend/src/pages/admin/LessonGenerator.tsx` (lazy-loadable default or named export, match how other admin pages are exported) plus parts in `frontend/src/components/admin/lessonGenerator/`:
  - Header with a plain-words status line: "Generator is switched off" when `enabled` is false (the page still works for reading old drafts), missing provider keys, running token total.
  - Pick bar: grade tabs 7, 8, 9; family select; "Show only nodes without a lesson" switch (on by default); node list with a status chip per node (No lesson, Generating, Failed checks, Needs review, Approved, Live, Gold locked) and a Generate button per node. Short plain labels, no jargon.
  - Progress panel: when generating, the page loops `POST /drafts/:id/advance` one call at a time until the status leaves `generating`, shows the steps (Lesson text, Screens, Questions, Second AI checks the answers, Build lesson, Teaching review) with a tick for each finished stage, a clear message on failure, and survives a page reload (open drafts in `generating` show a Resume button). Stop the loop when the page unmounts.
  - Draft detail: tabs or sections for Lesson text, Screens (one line per screen: number, instruction, what it asks), Mistake map, Questions (table: band, kind, question, our answer, second AI's answer, agree or not), Checks (green and red list with the code, where, message), Teaching review (verdict and items), Usage (calls, tokens, cost or "price not set"). Buttons: Regenerate with note, Reject with reason, and a reviewer note field. Approve, Make live and Preview in the player are NOT here yet (09e) — leave a clearly disabled "coming next" area out of the UI; do not render dead buttons.
  - Follow the visual conventions of `StepContent.tsx` and the admin UI kit. Handwriting font and learner styling are for the learner player only; do not use them here. Accessible labels, keyboard usable.
- Frontend tests if the project has a runner for components; otherwise a typecheck is the minimum: `npm run build` in `frontend` must pass.

## The patch files (do NOT apply them)
Create ONE file `handover/admin-lesson-generator-patch-nav.md` for Stiano's OK with these hunks, each as a `git diff`-style block against the REAL current file, each checked with `git apply --check` (copy the hunk into a temp patch file and check it from the repo root; put the check results in the note). Then also try them together on a throwaway copy (for example `git worktree add` outside the repo, apply, run `npm run build` in `frontend` and `npm test` in `backend`, then remove the worktree). If the throwaway cannot be built (for example no node_modules there), say so and what you checked instead.
1. `frontend/src/config/adminNav.ts` (Nzemia has commits): add the item `Lesson generator`, path `/admin/lesson-generator`, a suitable icon from `@phosphor-icons/react` already used in the project or one that exists in the installed package, description "Draft, check and publish Grade 7 to 9 lessons", placed first in the Content group; add an optional `hidden?: boolean` to `AdminNavItem`; set `hidden: true` on `Engine` and `Step content`; keep the full list as `allAdminNavGroups` and export `adminNavGroups` as that list with hidden items removed (and empty groups dropped), so `AdminShell.tsx` needs no change; replace the workflow step "Approve step content" with "Generate and check lessons" linking to `/admin/lesson-generator`. Nothing is deleted: only flags and one filter. Say clearly in the note which existing lines change and why (this part allows that for this file only).
2. `frontend/src/App.tsx` (Nzemia has commits): a lazy import of the new page and a route `/admin/lesson-generator` wrapped in `<ProtectedRoute requiredRole="admin">` exactly like the neighbouring admin routes. The routes `/admin/step-content` and `/admin/engine` stay as they are.
3. `backend/admin/routes/index.js` (Nzemia has commits): the import and `router.use('/lesson-generator', lessonGeneratorRouter)` placed after the existing guard line so the guard applies. Lines added only.
End the note with "What is left waiting" and a plain list for Stiano: apply order, and that after applying the page works only once `migration_lesson_drafts.sql` has been run and `LESSON_GENERATOR_ENABLED=true` is set.

## Do not
- Do not edit `adminNav.ts`, `App.tsx`, `api.ts`, `admin/routes/index.js`, `AdminShell.tsx` (check its authors too; if it has no Nzemia commit you still do not need to touch it), or any file with an Nzemia commit. Do not run SQL or call a real AI. Do not delete the Step content or Engine pages, routes or services. Do not change auth.
- Do not write lessons into `concept-brain/lessons/`, `gold-lessons/` or `frontend/public/player-data/` from the page or the API.

## Done when
`npm test` (backend) and `npm run build` (frontend) pass; the patch note exists and each hunk passed `git apply --check`; one commit for the code (patch note included): e.g. `Lesson generator: admin routes, generator page, nav and route patches for approval (not applied)`.

## Report back
As in the overview. Also paste only the `git apply --check` results, not the patches, and list what changes for an admin once the patches are applied.
