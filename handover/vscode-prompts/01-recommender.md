# Task 1: Make the recommender pick Grade 7 to 9 lessons

You are working in the EduVibe Ke repo, open locally (Node/Express backend in `backend/`, React + TypeScript frontend in `frontend/`). Do not pull from GitHub. Work on a new branch named `feat/recommender-nodes`.

Read these first, before changing anything:
- `handover/message-to-frank-2026-11-30.md`: Part 1 (background) and Change 3. It is the full spec for this task.
- `backend/concept-brain/README.md` and `backend/concept-brain/index.js`.
- `backend/learner/services/nextTaskService.js` and `backend/learner/controllers/nextTaskController.js` (the current recommender).
- `frontend/public/player-data/index.json` (the lessons the player can actually open).

## Background, in short
- The app now teaches only Grades 7, 8 and 9 Maths. Grades 1 to 3 are retired.
- The lessons are no longer rows in the old `lessons` table. Each lesson is a **node** in the "concept brain" (JSON files in `backend/concept-brain/`). A node has a permanent ID like `POW-9.04` (family POW = Powers and roots, grade 9, 4th node). There are 29 families. Inside a family, nodes go up in level order.
- Use the ready functions in `backend/concept-brain/index.js`: `getNode(id)`, `getFamily(id)`, `ladder(familyId)`, `prerequisites(id, { type: 'hard' })`. Do not parse the JSON yourself.
- For learners, use only nodes with `kind` `node` or `refresher` and `onMainPath: true`.
- Only 6 nodes have a playable lesson today, listed in `frontend/public/player-data/index.json` (`DEC-7.03`, `FRAC-7.02`, `INT-9.02`, `POW-9.04`, `RATIO-8.05`, `WHL-7.15`). Never recommend a node that is not in that list.
- Lessons open at `/learner/player/<nodeId>`.

## The problem today
`nextTaskService.js` (around lines 53 to 99) walks the old subject, strand, sub-strand and lesson tables one sub-strand at a time and returns an old `lessonId`. It cannot see any Grade 7 to 9 lesson.

## What to build
For learners in Grades 7 to 9, `GET /learner/next-task` picks one node using these rules, in order, and returns the first that fits:

1. **Continue:** a node the learner started but has not Learned.
2. **Fix a gap:** placeholder function that returns nothing for now.
3. **Refresh:** placeholder function that returns nothing for now.
4. **Next new:** the first node of the learner's grade that is not Learned, in school order, skipping nodes without a playable lesson.

Rules 1 to 3 need learner progress data that does not exist on the server yet. So:
- Create ONE function, `getNodeLevels(learnerId)`, in a new file `backend/learner/services/nodeLevelsService.js`. For now it returns an empty object (no data for any node). Rules 1 to 4 read progress only through this function. Later only this function will change.
- Create ONE sort function, `sortBySchoolOrder(nodes)`. For now it sorts by `grade`, then by the node's position in `nodes.json`. Keep it in one place so it can be swapped later.
- Put the new logic in a new file `backend/learner/services/nodeRecommenderService.js`. Do not delete or rewrite the old logic. In `nextTaskService.js` or the controller, add a small branch: Grade 7 to 9 learner → new service, other grades → old code unchanged.

Response for Grade 7 to 9 learners:
```json
{
  "nodeId": "WHL-7.15",
  "title": "<node name>",
  "familyId": "WHL",
  "familyName": "<family name>",
  "grade": 7,
  "reason": "next_new",
  "step": null,
  "estimatedMinutes": null,
  "href": "/learner/player/WHL-7.15"
}
```
`reason` is one of `continue`, `fix_gap`, `refresh`, `next_new`. Never include levels, estimates, scores or check dates in the response. If no node fits, return `{ "nodeId": null, "reason": "none" }`.

Frontend: in `frontend/src/components/learner/QuestNextCard.tsx` (around line 211), when the response has `href`, link to it instead of `/learner/lessons/...`. Do not change the card's look.

## Do NOT
- Touch auth, payments, `parent_child_links`, database schema or migrations. No new tables.
- Read or write the old tables (`lessons`, `lesson_progress`, `sub_strands`, `skill_attempts`, `skill_mastery`, `learner_lesson_state`) in the new path.
- Edit the concept-brain JSON files.
- Delete `DatabaseLessonPlayer` or the old recommender code.

## Done when
- A fresh Grade 7 learner gets the first Grade 7 node that has a lesson (`WHL-7.15` or `DEC-7.03` or `FRAC-7.02`, depending on order), with `reason: "next_new"` and `href: "/learner/player/<id>"`.
- A Grade 9 learner gets a Grade 9 node with a lesson.
- Unit tests (same style as the existing tests in `backend/`) for: rule 1 (with a stubbed `getNodeLevels` saying a node is started), rule 4, and "skips nodes with no lesson". All tests pass.
- Grades 1 to 3 still get the old response, unchanged.

## When you finish
Show me a short list of files changed and the test results. Commit with a message that says what changed, for example `Recommender picks Grade 7-9 concept-brain nodes`. Do not push until I say so.
