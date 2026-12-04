# Task 9e: Lesson generator, part 5 of 5: preview in our player, approve, make live, take off, and live lessons for children

Read `handover/vscode-prompts/09-admin-lesson-generator.md` first (shared rules, who may edit what) and `handover/admin-lesson-generator-plan.md` sections 6 to 8. Needs 09a to 09d done: `git switch feat/admin-lesson-generator`, check `git log -1`.

## Goal
1. An admin can open any draft in the REAL lesson player (read only, nothing recorded).
2. An admin can Approve a draft that passed every check. Approve shows nothing to children.
3. A separate "Make live" step (with a "this goes to children" confirm) makes the lesson playable and recommendable for learners; "Take off" removes it.
4. The player and the recommender can use lessons that live in the database, while the 6 existing static lessons keep working exactly as now.
Files with Nzemia (Frank) commits are not edited: their changes go in a patch note.

## Read first
`frontend/src/pages/learner/player/LessonPlayerPage.tsx`, `useLessonPlayer.ts` (all `fetch` calls, every write to localStorage or the network, `loadIndex`), `types.ts`, `frontend/src/App.tsx` (the `/learner/player` routes, read only), `backend/learner/services/nodeRecommenderService.js` (how `playableNodeIds` and `getPlayableNodes` are used; find EVERY caller with a search), `backend/learner/routes/index.js` (read only), `backend/admin/controllers/lessonGeneratorController.js` and your 09a to 09d files. Check authors with `git log --format='%an' -- <file> | sort | uniq -c` for every file you want to edit; Nzemia means patch note, not edit.

## Backend: approve, make live, take off (extend the files you created in 09d)
- `POST /drafts/:id/approve` body `{ note? }`: allowed only when status is `needs_review`, `checks.passed` is true, `player_json` exists and `validateBundle(player_json)` passes again right now (do not trust the stored flag). Sets status `approved`, `approved_by` (the admin's id from `req.user`), `approved_at`. A draft with status `failed_checks`, or a locked gold node, gets a clear 409 with a code.
- `POST /drafts/:id/make-live` body `{ confirm: true }` (reject anything else with `CONFIRM_REQUIRED`): only from `approved` or `retired`; re-validate `player_json`; the node must not be gold and must not already be playable from the static index (`NODE_ALREADY_PLAYABLE`, so a generated lesson can never silently replace a static one; replacing a static lesson is a separate decision for Stiano). The store gets one method `makeLive(id, liveBy)` that retires the node's current live row and sets this one live in the right order so the one-live-row-per-node unique index is never violated, and puts the previous row back if the second step fails (supabase-js has no multi-statement transaction; document what you did). Set `live_by`, `live_at`. Write one log line with node id, draft id and admin id.
- `POST /drafts/:id/take-off`: live to `retired`. Making an older approved or retired version live again restores it.
- Draft records never delete anything. Every transition goes through `canMove` from 09a.
- Preview data: `GET /drafts/:id/player` returns the draft's `player_json` (admin only; 404 if absent).

## Backend: what children can read (new files, yours)
- `backend/learner/services/livePlayerLessons.js`: `getLiveLesson(nodeId)` returns `player_json` of the LIVE row only (never draft, approved or retired); `getLiveIndex()` returns entries shaped like `player-data/index.json` (`nodeId`, `title`, `prereqNodeId`, `prereqTitle`) for live rows. Store access through the 09a store (lazy import, fake in tests). A small cache with the TTL in a config file (default 60 seconds), clock injected for tests; on a database error it serves the last good cache or an empty list and never throws into a learner request.
- `backend/learner/routes/playerLessons.js`: an Express router, `GET /index` and `GET /:nodeId`, validating the node id against `nodes.json`, returning 404 when there is no live row. It does not do auth itself: it is mounted behind the learner router's existing guard. Do NOT wire it into `learner/routes/index.js` (Nzemia has commits): put the two wiring lines in the patch note.
- Recommender and Learn area: `nodeRecommenderService.js` imports `player-data/index.json` statically into the constant `playableNodeIds`. Keep that export unchanged for compatibility. Add `getPlayableNodeIdsNow()` (async: static ids plus live ids) and change the code paths that decide what is recommendable or openable to use it, by passing the id set in as a parameter with the static set as the default, so existing tests and pure functions keep working. Find every caller first and list them in your report. Edit only files without Nzemia commits; for any caller that has Nzemia commits, write the exact change in the patch note and leave it. Add tests: with a fake live store holding one live lesson for a node, the recommender can pick it; a node with only a draft, approved or retired row is never picked; the 6 static lessons behave as before; a database error leaves static behaviour untouched.

## Frontend: preview and the live player data
- `frontend/src/pages/learner/player/playerData.ts` (new): `fetchPlayerNode(nodeId)` tries the static `/player-data/<id>.json` FIRST (so the 6 existing lessons are untouched and need no login) and, only on a 404, the new learner API `GET /learner/player-lessons/<id>`; `fetchPlayerIndex()` merges the static index with the API index (an API failure leaves the static index). Use the same request helper and token handling as the rest of the learner app; do not edit `api.ts` (Nzemia has commits): put the calls in a new file `frontend/src/lib/playerLessonsApi.ts` (like in 09d).
- Change `LessonPlayerPage.tsx` and `useLessonPlayer.ts` (no Nzemia commits) to use these two functions in every place that now does `fetch('/player-data/...')`, including the prefetch of extra nodes and `loadIndex`. Behaviour for the 6 static lessons must be identical.
- Preview mode: split the page so the player view can be rendered with data passed in (`<LessonPlayerView node index preview />`). In preview mode the player must record NOTHING: audit every write in `useLessonPlayer.ts` and related files (localStorage keys such as practised/review state, any `api` call that posts attempts or mastery, the browser-only reading log) and gate each one behind the flag; list them all in your report. Review/probe slots in preview use only the draft's own node (no other nodes are fetched). Show a clear plain banner "Preview, nothing is saved" that does not cover the player.
- Admin pages (new files): `frontend/src/pages/admin/LessonGeneratorPreview.tsx` at `/admin/lesson-generator/preview/:draftId`, loading `GET /drafts/:id/player` through `lessonGeneratorApi.ts`, with a back link to the draft.
- Extend the draft detail from 09d with the buttons: Preview in the player, Approve (enabled only when checks passed, with the reviewer note), Make live (a clear confirm box in plain words: "This lesson will be shown to learners and can be recommended. Make it live?", and a typed or ticked confirmation so it cannot happen by one click), Take off, and the live status line ("Live since ..., made live by ..."). A gold or already-playable node shows "Cannot go live here".

## Patch note (do NOT apply): `handover/admin-lesson-generator-patch-live.md`
Hunks as `git diff`-style blocks, each checked with `git apply --check` against the real file, with the results in the note, and tried together on a throwaway worktree if possible (as in 09d):
1. `backend/learner/routes/index.js` (Nzemia has commits): import and `router.use('/player-lessons', playerLessonsRouter)` after the learner auth guard.
2. `frontend/src/App.tsx` (Nzemia has commits): the lazy import and the route `/admin/lesson-generator/preview/:draftId` in the admin route block, wrapped like its neighbours.
3. Any recommender caller you could not edit.
End with "What is left waiting" for Stiano: apply order after the 09d patch; run the migration; set `LESSON_GENERATOR_ENABLED`; play the first live lesson himself.

## Tests (`node --test`, fakes, no database, no network)
- Approve: allowed from `needs_review` with checks passed; refused for `failed_checks`, a stale or invalid `player_json`, a gold node.
- Make live: needs `confirm: true`; only from approved or retired; retires the previous live row; refused for a node already in the static index; failure on the second step restores the first; take off and restore.
- Learner reads: only live rows are served; draft, approved, retired and missing give 404; invalid node id gives 404; cache TTL with an injected clock; database error does not throw.
- Recommender: see above.
- Frontend: `npm run build` passes; add pure unit tests for `playerData.ts` (static first, API only on 404, merge of indexes) if the project has a frontend test runner.
- `npm run player:export` still leaves `frontend/public/player-data/*` byte-identical.

## Do not
- Do not edit `index.json` or any `player-data` file, or write lessons to disk. Do not run SQL or call a real AI. Do not edit any file with a Nzemia commit. Do not let a generated lesson replace one of the 6 static lessons. Do not touch auth, payments or deployment config.
- Do not remove any element Stiano approved in the player (handwritten notes, arrows).

## Done when
`npm test` (backend) and `npm run build` (frontend) pass; patch note exists with every hunk passing `git apply --check`; one commit, e.g. `Lesson generator: read-only preview in the player, approve, separate make-live and take-off, live lessons served to learners and recommender (wiring as patch)`.

## Report back
As in the overview. Also: the list of every player write you gated in preview mode, every caller of `playableNodeIds` and what you did with it, and the full list of things waiting on Stiano: run the migration, apply the two patch notes, turn the flag on, first real generation run (AI spend), first live lesson played by him.
