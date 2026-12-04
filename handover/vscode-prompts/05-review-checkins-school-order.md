# Task 5: Hidden review questions, check-in questions, and school order

You are working in the EduVibe Ke repo, open locally. Do not pull from GitHub.

## Start the branch (exactly like this)
This work needs three branches that are not in `main` yet (`feat/learn-area-nodes`, `feat/parent-screen-fixes`, `feat/answer-saving`). The local branch `test/g7-9-combined` holds all three.

1. `git switch test/g7-9-combined`
2. `git switch -c feat/review-checkins-school-order`

If either command fails, stop and tell me. Do not use `git add -A` or `git add .` (there are untracked folders that must not be committed, including a login file in `handover/`). Add files by name.

Do the work as two commits: Part A (school order), then Part B and C (player).

## Read first
- `handover/spec-learner-path-mastery-parent-report-g7-9.md`: sections 1 (including "Check-in questions") and 2 (especially "THE CHECK SCHEDULE IS SECRET" and "What gets saved").
- `handover/decision-g9-11-node-generation.md`: "Lesson flow" and "Practice and mixing".
- `handover/message-to-frank-2026-11-30.md`: change 3, "School order".
- `handover/player-test/understand-first-storyboard.md` (how a screen should feel).
- `backend/concept-brain/build.js`, `validate.js`, `README.md`, `families.json`.
- `backend/learner/services/nodeRecommenderService.js` and `nodeCatalogService.js`.
- `backend/test/nodeRecommender.test.js`, `nodeCatalog.test.js`, `conceptBrain.test.js`.
- `frontend/src/pages/learner/player/useLessonPlayer.ts`, `types.ts`, `answerQueue.ts`, `answerQueue.check.mjs`.
- `frontend/src/components/learner/lessonplayer/LessonPlayer.tsx`, `IDoScreens.tsx`, `Dock.tsx`, `tile.css`.
- `backend/learner/services/answerRecordLogic.js`, `answerRecordService.js`, `backend/learner/controllers/answerController.js`, `backend/learner/routes/index.js`.
- `backend/database/migration_learner_node_answers.sql` (style of a migration).

---

## Part A. School order

Today `sortBySchoolOrder` in `nodeRecommenderService.js` sorts by grade, then by position in `nodes.json`. School order is the KICD order: sub-strand 1.1, then 1.2, and so on, within each grade.

1. `nodes.json` is generated, so never edit it by hand. Make `build.js` write a new field `schoolOrder` (1, 2, 3 and so on, restarting in each grade) on every Grade 7, 8 and 9 node. Run `npm run brain:build` in `backend`.
2. Take the sub-strand codes from the family's `kicd` text, which `build.js` already reads. Example: `7: 1.3 · 8: 1.2` means the Fractions family is 1.3 in Grade 7 and 1.2 in Grade 8. Ignore notes in brackets. When a family lists two codes for one grade, use the first one listed.
3. Inside a grade, sort by: sub-strand code (compare strand number, then sub-strand number, as numbers), then the family's `order`, then the node's `order`. A family's nodes in one grade must stay in level order.
4. If a Grade 7 to 9 node's family has no code for that grade, the build must fail and name the node. Do not guess a code.
5. The two Grade 6 refresher nodes get `schoolOrder: null`.
6. `validate.js` fails if a Grade 7 to 9 node has no `schoolOrder`, if two nodes in a grade share a number, or if the numbers go against level order inside a family. Update `README.md`.
7. Change only the inside of `sortBySchoolOrder`: grade first, then `schoolOrder` (nulls last), then position in `nodes.json`. It must still work when given objects that hold only `id` and `grade` (look the node up by id). The Learn area already uses this function, so do not add a second one.
8. Write `handover/school-order-g7-9.md`: one table per grade showing sub-strand code, family name and node ids in order, so I can check it. List separately any family where you had to pick between two codes.
9. `git diff` on the generated files must show only the new field. If anything else changes, stop and tell me.

---

## Part B. Review and probe questions in rounds

Today one extra question is added only after a strong or weak round, and the screen says "Probe" or "Review". Both are wrong. Learners must never be able to tell these questions apart.

### The round plan
A round stays at 5 questions.
- First round of a lesson: all 5 from this lesson.
- From the second round: 3 from this lesson, 1 review, 1 probe.
- **Review**: one `easy` question from another playable lesson that this learner has practised (finished at least one round). Pick the one reviewed longest ago.
- **Probe**: one `easy` question from a playable lesson of the same grade, in a different family, that the learner has not practised.
- No probe candidate but two or more practised lessons: the probe slot becomes a second review from a different lesson.
- Any slot that cannot be filled takes a question from this lesson.
- The two extra questions go in random positions from 2 to 5. Question 1 is always from this lesson.

Track practised lessons per learner in a new `localStorage` key, `gradia-practised:<userId>` (phones are shared). No user id: no review questions. The playable list is `frontend/public/player-data/index.json`; the grade and family come from the node id (`POW-9.04` is family `POW`, grade 9). Server-side scheduling comes in a later task, so keep the choosing in one new file of pure functions, `frontend/src/pages/learner/player/roundPlan.ts`, that can be swapped later.

### How it looks and counts
- Every question shows the same heading, "Question 2 of 5". Remove the "Probe: ..." and "Review: ..." headings.
- Remove the two summary sentences that announce the next question ("Strong round. Next round has one question from ..." and "Next round starts with a quick review of ..."), and the `carry` logic behind them.
- The keypad, answer form and nudges come from the question's own lesson.
- A review question counts in the score like any other. A probe counts only when right on the first try; when missed, it is left out of both the score and the total (so the summary may read "4 out of 4").
- A missed extra question still gets one retry and then the walkthrough. It must not change the difficulty band, the step boxes, "Steps to practise", "Practise this step", the step-down screen or `stepMisses`. Keep the existing `tally` call.
- If an extra lesson file fails to load, use a question from this lesson. Never block or delay the lesson.
- A page refresh in the middle of a round must bring back the same 5 questions, including the extra ones. Raise `RESUME_VERSION`.

### Saving
Keep the answer records as they are, with `slot` = `node`, `review` or `probe`, `node_id` = the question's own lesson, and `position_in_round` = the real position, 1 to 5.

---

## Part C. Check-in questions

At most one tap per screen, about 3 per lesson visit. Short plain words, one clear instruction on each, large tap targets (44px or more), built from the player's existing buttons, fonts and colours. No new libraries. A check-in must be answered before the main button works; Exit always works. No right or wrong, no praise, no rewards in this task.

### 1. Hardest line (after the I do)
- A new screen after the last I do screen, before You do.
- Instruction: "Tap the step that was hardest to follow."
- Show the lesson's steps (`node.steps` labels) as tap rows, plus an "All clear" row.
- Save the step id, or `all_clear`, as `tapped_line` on the first You do check answer of this visit.
- Works for lessons with and without `iDoScreens`. It must survive a refresh.

### 2. How sure (You do check)
- When the learner submits a markable answer, do not show the result yet. Ask "How sure are you?" with 1, 2 or 3 stars, labelled "Not sure", "Quite sure", "Very sure".
- After the tap, mark the answer as today and save `confidence_stars` on that answer.
- Empty answers and format nudges behave as today and ask nothing.
- Ask once per visit.

### 3. Right level (end of a round)
- On the first round summary of a visit only: "How was this round?" with "Too easy", "Just right", "Too hard".
- "Another round" works after the tap.
- This needs its own table. Create `backend/database/migration_learner_round_checkins.sql` and **DO NOT run it**. Table `learner_round_checkins`, safe to run twice: `id` UUID PK; `client_checkin_id` UUID NOT NULL; `learner_id` UUID NOT NULL FK `users(id)` ON DELETE CASCADE; `session_id` UUID NOT NULL; `lesson_node_id` TEXT NOT NULL; `round_number` INTEGER NOT NULL, at least 1; `rating` TEXT NOT NULL, CHECK in `too_easy`, `just_right`, `too_hard`; `answered_at` TIMESTAMPTZ NOT NULL; `received_at` TIMESTAMPTZ NOT NULL default `NOW()`. UNIQUE (`learner_id`, `client_checkin_id`). Enable row level security with no public policies.
- Endpoint `POST /api/learner/round-checkins`, built the same way as `/answers` (new logic, service and controller files; learner id only from the token; response holds only `saved` and `rejected`; database error returns 500). In `routes/index.js` only ADD one import and one route line below the `router.use(authenticate, requireRole('learner'), subscriptionGate)` line.
- On the device, queue it per learner (`gradia-checkin-queue:<userId>`) with the same retry rules as answers. A failure here, including a missing table, must never stop answers from sending or affect the lesson.

---

## Do NOT
- Run any SQL or migration, use `run-migration.js` or `migrate.js`, or edit any existing migration.
- Change code written by Frank (check `git log` / `git blame` when unsure). If the task seems to need it, stop and tell me. The only allowed edit to shared files is adding lines as described above.
- Add mastery levels, BKT, check dates or any schedule. Send no levels or dates to the learner app.
- Change lesson content, the existing teaching screens, animations, handwritten notes or arrows, other than what Parts B and C name.
- Touch auth, payments, `subscriptionGate`, `parent_child_links`, the parent report, the old tables, `app.js`, `vercel.json`, or the player-data files.
- Push.

## Done when
- `npm run brain:build` and `npm run brain:validate` pass, and `handover/school-order-g7-9.md` exists.
- Backend tests cover: `schoolOrder` present and unique per grade; level order kept inside families; Grade 8 Integers (1.1) sorts before Grade 8 Fractions (1.2); round check-in validation (good item saved, bad item rejected without blocking others, learner id from the token).
- A check script `frontend/src/pages/learner/player/roundPlan.check.mjs` (same style as `answerQueue.check.mjs`) covers: first round all from this lesson; 3 + review + probe from the second; each fallback; extra questions never in position 1; the score rule for a missed probe.
- `npm test` in `backend` passes, `npm run build` in `frontend` is clean, and every `*.check.mjs` in the player folder passes.
- Searching the player screens finds no "Probe", "Review:" or "quick review" text a learner can see.

## When you finish
Show me the files changed, the test results, the school order file and the new SQL file path. Say clearly that the SQL has not been run (until I run it, round ratings wait on the device). Commit messages say what changed, for example `Concept brain: school order from KICD sub-strands` and `Lesson player: hidden review questions and three check-ins`. Do not push until I say so.
