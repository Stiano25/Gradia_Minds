# Task 2: Make the Learn area list Grade 7 to 9 lessons

You are working in the EduVibe Ke repo, open locally. Do not pull from GitHub. First switch to `feat/recommender-nodes` (it has Task 1, which this task builds on), then create a new branch from it named `feat/learn-area-nodes`.

Read these first, before changing anything:
- `handover/message-to-frank-2026-11-30.md`: Part 1 (background) and Change 4. It is the full spec for this task. Change 1 and 2 also apply to the Learn area.
- `backend/concept-brain/README.md` and `backend/concept-brain/index.js`.
- `backend/learner/services/nodeRecommenderService.js` and `backend/learner/services/nodeLevelsService.js` (from Task 1; reuse them).
- `backend/learner/services/lessonCatalogService.js`, `lessonChooserLogic.js`, and `frontend/src/pages/learner/LessonCatalog.tsx` (the current Learn area).
- `frontend/public/player-data/index.json` (the lessons the player can open).

## The problem today
The Learn area groups old lessons by sub-strand from the old tables, treats a 60% quiz pass as "done", shows any grade that has old lessons, uses old `skill_mastery` for the Mastered badge and certificate, and opens lessons at `/learner/lessons/...` in the old quiz player. None of the Grade 7 to 9 lessons appear.

## What to build
For learners in Grades 7 to 9 only (other grades keep the old Learn area unchanged):

1. **Grades:** only 7, 8 and 9, taken from the concept brain. Open on the learner's own grade, keep the Earlier / Next grade buttons. Show a plain line on screen: "Only Grades 7 to 9 are available for now."
2. **Grouping:** inside a grade, group lessons by family (names from `getFamily(id)`). Order families with the same `sortBySchoolOrder` function from Task 1 (import it, do not copy it). Inside a family, keep level order from `ladder(familyId)`.
3. **Only playable lessons:** list only nodes with `kind` `node` or `refresher`, `onMainPath: true`, and present in `player-data/index.json`. Reuse the same playable-set code from Task 1 (export it from one place if needed, no duplicate).
4. **Opening a lesson:** every lesson opens `/learner/player/<nodeId>`. No Grade 7 to 9 screen links to `/learner/lessons/...`.
5. **Warning before skipping ahead:** show "This uses <lesson name>, which you haven't done yet" only for **hard** prerequisites (`prerequisites(nodeId, { type: 'hard' })`) that the learner has not Learned. Soft links never warn. Keep the "Do that first" and "Start anyway" buttons, and record the learner's choice in the existing `learner_lesson_selections` table using the node ID:
   - Today that table only accepts old `lessons` IDs (see `backend/database/migration_learner_lesson_picker.sql`). Write a NEW migration file `backend/database/migration_lesson_selections_node_id.sql`. Do not edit the existing migration. It must: add a nullable text column `node_id`; add a nullable text column `destination_node_id` (the earlier node "Do that first" sends the learner to; if the existing destination column is a required old-lesson ID, make it nullable); make `lesson_id` nullable; add a check that exactly one of `lesson_id` or `node_id` is set; add an index on `(learner_id, node_id)`. It must be safe to run twice (`IF NOT EXISTS`) and must not change or delete existing rows.
   - **Do NOT run the migration.** Write the SQL file only and show me its full contents. I will review it before it is run.
   - Grade 7 to 9 code writes `node_id` (e.g. `'POW-9.04'`) and, for "Do that first", `destination_node_id` (e.g. `'POW-9.03'`), and leaves the old lesson ID columns null. Other grades keep writing `lesson_id` exactly as before.
6. **Marks:** read progress only through `getNodeLevels(learnerId)`. "Continue" only on a node with level 0 (started, not Learned). The Mastered badge only when the node's level is 5. Give the family certificate a Grade 7 to 9 branch that never reads the old catalog and only works when every playable node in the family is level 5. Since `getNodeLevels` returns `{}` for now, no marks show yet. That is correct.
7. **Recommended tag:** points to the node returned by `recommendNodeTask` from Task 1.
8. Never send levels, estimates, scores or check dates to the frontend beyond the marks above.

Put new backend logic in a new file, `backend/learner/services/nodeCatalogService.js`, and add a small grade 7 to 9 branch where the catalog endpoint is served. Do not delete or rewrite the old catalog code.

Also fix this small test item from the last review: in `backend/test/nodeRecommender.test.js`, in the Grade 7 controller test, stub `nextTaskResolvers.recommendNodeTask` with `t.mock.method`, so that test never touches the database.

## Do NOT
- Touch auth, payments, `parent_child_links`, or `vercel.json`. No new tables. The only database change allowed is the one new migration file in item 5, and it must not be run.
- Read or write the old tables (`lessons`, `lesson_progress`, `sub_strands`, `prerequisite_edges`, `skill_attempts`, `skill_mastery`, `learner_lesson_state`) in the new path. (`learner_lesson_selections` is allowed, as described in item 5.)
- Edit the concept-brain JSON files.
- Change the look of the Learn area beyond what the list above needs.

## Done when
- A Grade 7 learner sees only Grades 7 to 9, opens on Grade 7, and sees Grade 7 families from the concept brain with only playable lessons (today: `WHL-7.15`, `DEC-7.03`, `FRAC-7.02`).
- Each lesson opens in `/learner/player/<nodeId>`.
- A warning shows only on a lesson with an unlearned hard prerequisite; never for soft links.
- No marks show while `getNodeLevels` returns `{}`; with a stub giving level 0 a lesson shows "Continue", with level 5 it shows Mastered.
- Unit tests for: grade filter, family grouping and order, playable-only, hard-vs-soft warning, Continue and Mastered marks with stubbed levels, and Grade 3 still uses the old catalog. All backend tests and `npx tsc --noEmit` in frontend pass.

## When you finish
Show me a short list of files changed, the full SQL of the new migration, and the test results. Commit with a message that says what changed, for example `Learn area lists Grade 7-9 concept-brain lessons`. Do not push until I say so.
