# Task 7: Parent report and recommender use the mastery levels

You are working in the EduVibe Ke repo, open locally. Do not pull from GitHub.

## Start the branch (exactly like this)
All earlier work (answer saving, Learn area, parent screen fixes, review slots, check-ins, school order, mastery levels) is on `feat/mastery-levels`, which is not in `main` yet.

1. `git switch feat/mastery-levels`
2. `git switch -c feat/parent-report-recommender`

If either command fails, stop and tell me. Do not use `git add -A` or `git add .` (there are untracked folders that must not be committed, including a login file in `handover/`). Add files by name.

## Read first
- `handover/spec-learner-path-mastery-parent-report-g7-9.md`: section 1 (the four rules, "Fix a gap", "Refresh", plain vs word), section 2 (levels, "THE CHECK SCHEDULE IS SECRET") and section 5 (parent report).
- `handover/decision-g9-11-node-generation.md`: "Lesson flow" and "Practice and mixing".
- `handover/message-to-frank-2026-11-30.md`: Change 3 (recommender) and Change 5 (parent report).
- `handover/mastery-levels-g7-9.md` (what the summaries hold) and `handover/vscode-prompts/06-mastery-levels.md`, `06b-fix-mastery.md` (conventions: config file for every number, pure logic files, lazy database import, tests with `node --test` and no database).
- `backend/learner/services/masteryLogic.js`, `masteryService.js`, `nodeLevelsService.js`, `backend/config/mastery.js`.
- `backend/learner/services/nodeRecommenderService.js` (the placeholders `findFixGap` and `findRefresh`), `nodeCatalogService.js`, and their tests `backend/test/nodeRecommender.test.js`, `nodeCatalog.test.js`.
- `backend/parent/services/parentWeeklyReportService.js` (read only), `parentWeeklyReportLogic.js`, `parentWeeklyReportShape.js`, `backend/config/parentWeeklyReport.js`, and `frontend/src/lib/api.ts` type `ParentWeeklyReport`.
- `backend/concept-brain/index.js` and `README.md` (`getNode`, `getFamily`, `prerequisites`, `stepDownPath`, `ladder`), and `backend/question-generation/export-player.js`.
- `frontend/public/player-data/FRAC-7.02.json`: look at the `mistakes` list. Each mistake has an `id` and a `prereqNodeId` (the earlier lesson that the mistake points to, or null).

## Background
Task 6 made `getNodeLevels(learnerId)` (safe: `level`, `needsRefresh`, `stuck`) and `getNodeSummaries(learnerId)` (server only: also `stuckReason`, `estimate`, `learnedAt`, `nextCheckAt`, `lastSeenAt`, counts, `recentMistakes` as `[{ mistakeId, failingStepId, count }]`). Two places still ignore them:
- The recommender's rules 2 (fix a gap) and 3 (refresh) are empty placeholders.
- The parent report still reads the old tables (`skill_attempts`, `skill_mastery`, `learner_step_state`) for every child.

Until I run the answers table SQL, every learner has no answers, so everything here must behave exactly as today when the data is empty (recommender: `continue` / `next_new` / `none`; parent report: nothing recorded yet).

## 1. Config: `backend/config/parentReportMastery.js` (new)
Every new number goes here, each with a one-line comment. No new numbers elsewhere. Starting values:
| Name | Value | Meaning |
|---|---|---|
| `onTrackMinLevel` | 1 | a lesson worked on this week counts as on track from this level up |
| `gapMaxListed` | 3 | most gap lessons named per family |

(If you need another number, add it here and tell me.)

## 2. Shared gap-target logic (pure): `backend/learner/services/gapTarget.js` (new)
One pure function, used by both the recommender and the parent report so they always agree:

`findGapTarget(stuckNodeId, { summaries, isPlayable, mistakePrereqs })` returns a node id or `null`.
1. For each entry in `summaries[stuckNodeId].recentMistakes` (already most common first), look up `mistakePrereqs[mistakeId]`. The first one that qualifies wins.
2. Otherwise walk `stepDownPath(stuckNodeId)` (hard prerequisites, nearest first) and take the first one that qualifies.
3. A candidate qualifies when it is a different node, `isPlayable(id)` is true, and it is not Learned (no summary, or `level` is 0). A node already Learned, even in Needs refresh, does not qualify (the refresh rule handles it).
4. Check the real return shape of `stepDownPath` in `concept-brain/index.js` before using it. Never loop: look at each candidate once.
5. Plain versus word questions ("words to equation") are NOT used yet: `is_word_question` is empty today. Leave one comment saying so. Do not guess.

### Mistake map to prerequisite, bundled in the backend
The mistake to prerequisite link lives only in `frontend/public/player-data/<node>.json`, and the Vercel build bundles only `backend/**`. So:
- Make `backend/question-generation/export-player.js` also write `backend/learner/data/mistake-prereqs.json`: `{ "<mistake id>": "<prereqNodeId>" }`, only for mistakes whose `prereqNodeId` is not null, sorted by key, same formatting each run. Check `git blame` first: if Frank wrote that script, do NOT edit it; write a new small script `backend/question-generation/export-mistake-prereqs.js` and an npm script `player:export-mistakes` instead, and tell me.
- Run it once to create the file (it only reads the 7 existing player-data files; no database).
- Import it statically in the recommender, like `index.json` is imported today.
- Add a test that the committed file matches what the player-data files contain (so it cannot go stale).

## 3. Recommender: fill rules 2 and 3 (`nodeRecommenderService.js`)
Rule order stays: continue, fix a gap, refresh, next new. The response shape and the `reason` values stay exactly as they are (`continue`, `fix_gap`, `refresh`, `next_new`, and the `none` result). Never put a level, estimate, date or schedule in the response.

Reading data: the recommender needs `stuck`, `needsRefresh`, `nextCheckAt` and `recentMistakes`, so it reads `getNodeSummaries` (server only, allowed here; keep the "never send to the app" comment true). Add an option `getSummaries` for tests. Keep the existing `getLevels` option working so the current tests pass unchanged: if only `getLevels` is given, use its entries as the summaries (they just have no mistakes or dates). On any database error log one line and treat it as no data, like `getNodeLevels` does.

Rules, in school order inside each rule:
1. **Continue**: a started node (level 0) that is NOT stuck.
2. **Fix a gap**: look at nodes with `stuck: true` that are level 0 or in Needs refresh. For each (school order) call `findGapTarget`. The first stuck node with a target gives `reason: 'fix_gap'` and returns the TARGET node. If a stuck node has no target, fall back to the stuck node itself so the learner is never left with nothing: `reason: 'continue'` if it is level 0, `reason: 'refresh'` if it is in Needs refresh. Once the gap node is Learned it no longer qualifies as a target, so the learner automatically returns to the stuck lesson.
3. **Refresh**: nodes with `needsRefresh: true` that are not stuck. Pick the one with the earliest `nextCheckAt` (most overdue first; no date counts as last), then school order.
4. **Next new**: unchanged. A node in Needs refresh still counts as Learned here.

Decision (do not change): everyday review stays inside practice rounds (the spec says "never as separate recommended lessons"). Due reviews therefore only decide the ORDER among Needs refresh nodes. They never create a new kind of pick. Do not change `roundPlan.ts` or anything on the device.

Do not change `nodeCatalogService.js` unless a test shows it breaks; the Learn area keeps showing "Continue" on level 0 nodes (a stuck node is still started). Do not change any frontend file. Check `QuestNextCard.tsx` and the `reason` type in `frontend/src/lib/api.ts`: if they lack `fix_gap` or `refresh`, list what is missing in your report and add the missing values to the TYPE only. No wording or style changes (I will do the dashboard card pass next).

## 4. Parent report: read the mastery levels (new files only)
The parent report is Frank's code. Do NOT edit `parentWeeklyReportService.js`, `parentController.js`, the routes, `ParentDashboard.tsx`, or the parent table SQL. Build everything as new files that return the same shape the report already uses, then prepare the wiring for me (section 5).

### 4a. Pure logic: `backend/parent/services/nodeParentReportLogic.js` (new)
`buildNodeParentReport(rows, { now, weekStart, config, mastery })` returns:
```js
{
  hasData,          // false when the child has no counted answers at all
  practiceDays,     // distinct Nairobi dates this week with any saved answer (use nairobiDateKey from parentWeeklyReportLogic.js, read only)
  families: [{ familyId, familyName, familyNameSw, status, gapSkills, latestActivityAt }],
  lessons:  [{ familyId, nodeId, title, stage }],   // for the later "See more" report; the first screen does not show it
  focus                                             // the parent action focus, or null
}
```
- Inputs: the saved answer rows (same rows `loadLearnerAnswers` returns), run through `computeNodeSummaries` (do not duplicate any mastery rule). Use the answer's effective time (`min(answered_at, received_at)`) from `masteryLogic.js`; if it is not exported, export it (a small additive change) rather than copying it.
- **Worked on this week** = nodes with at least one answer in the `node` or `review` slot at or after `weekStart`. Probe-only answers do not make a family "worked on" but any saved answer counts as a practice day.
- **Families**: group worked-on nodes by `familyId`. `familyName` from `getFamily`, `familyNameSw` from `swahiliFamilyLabel` in `parentWeeklyReportShape.js`. Sort by `latestActivityAt`, newest first. `latestActivityAt` is ISO text, like today.
- **Status** (the three words the screen already shows, nothing else):
  - `likely_gap` if any worked-on node in the family has `stuck` or `needsRefresh`.
  - else `on_track` if any worked-on node has `level >= onTrackMinLevel`.
  - else `not_enough_data`.
- **`gapSkills`**: for each gap node (at most `gapMaxListed`), the lesson title of the `findGapTarget` result, or the node's own title if it has no target. Use `node.name`. No duplicates.
- **`lessons[].stage`**: a plain word, one of `started`, `learned`, `remembering`, `holding`, `strong`, `mastered`, `needs_refresh` (Needs refresh wins over the level number). All worked-on nodes, not only gaps. The spec says "See more" will show these in plain words later.
- **`focus`** (the highlighted parent action must come from the gap the app is working on): the target of the first stuck node (school order), else the first Needs refresh node, else the most recently worked-on node. Shape: `{ kind: 'outcome', key: nodeId, name: <lesson title>, isGap: <true for the first two>, familyId, familyName }`. Use `kind: 'outcome'` because the existing table only allows `outcome` or `step`, and no migration is allowed here.
- Never return levels as numbers, estimates, counts of answers, scores, or any `nextCheckAt` or other schedule date. Only `latestActivityAt` carries a date, as today.

### 4b. Database read: `backend/parent/services/nodeParentReportService.js` (new)
`getNodeParentReport(childId, { now = new Date(), loadAnswers = loadLearnerAnswers } = {})`: loads the rows (lazy database import like the other services), uses `nairobiWeekWindow(now)` for the week, calls the logic. On any database error (including the table not existing yet) log one line and return the same shape with `hasData: false`, `practiceDays: 0`, `families: []`, `lessons: []`, `focus: null`.

## 5. Wiring into Frank's report: STOP and report, do not apply
Joining the new data into `getChildWeeklyReport` needs an edit in Frank's file. Do not make it. Instead write `handover/parent-report-wiring-g7-9.md` for me with:
- the exact patch (a unified diff you have checked reads correctly against the current file) that: for a child whose grade is 7, 8 or 9 (use `parseGradeNumber`), calls `getNodeParentReport`, skips every old-table read, builds the weekly action from `focus` through the existing `getOrCreateWeeklyAction` (kind `outcome`, key = node id), and returns the same fields as today (`child`, `weekStart`, `weekEnd`, `practiceDays`, `targetDays`, `families`, `action`); other grades stay exactly as they are;
- what the parent screen will show when `hasData` is false (read `ParentDashboard.tsx` and say whether "No practice recorded yet" already exists in the copy; do not add it);
- the one known gap: the "before and after" effect of a parent action reads `skill_attempts`, so for node actions it will find nothing. Say that plainly and suggest the small follow-up (a baseline read from `learner_node_answers`).
Frank's files stay untouched. Say clearly in your report that this wiring is waiting for my OK.

## 6. Plain-words note
Write `handover/parent-report-recommender-g7-9.md`: the four recommender rules as they now work (with the fallback and the "due reviews only order Needs refresh" decision), the status rules for the parent screen, the `findGapTarget` steps, one worked example of a learner getting stuck on a lesson and being sent to an earlier one and then back, one example of Needs refresh, the config table, and the exact shapes returned by `getNodeParentReport` and by the recommender.

## Do NOT
- Write or run any SQL or migration, use `run-migration.js` or `migrate.js`, or edit any existing migration. No new table. Do not run anything against the database.
- Edit any file Frank wrote (check `git log` / `git blame` when unsure): `parentWeeklyReportService.js`, `parentWeeklyReportLogic.js`, `parentController.js`, the parent routes, `parentDashboardService.js`, `ParentDashboard.tsx`. Read them only. If something seems to need it, stop and tell me.
- Change any mastery rule or any value in `backend/config/mastery.js`, the lesson player, `roundPlan.ts`, answer saving, or the old BKT code.
- Change screens, wording or styles. Show only data the screen already knows how to show (family, status, gap words, action).
- Send levels, estimates, dates, counts, scores or any schedule data to the learner or parent app (the check schedule is secret).
- Touch auth, payments, `subscriptionGate`, `parent_child_links`, the old tables, `app.js`, `vercel.json`, or the concept-brain data files (other than reading them).
- Push.

## Done when
- Unit tests, no database and a fixed `now`, in `backend/test/gapTarget.test.js`, `backend/test/nodeRecommenderMastery.test.js` and `backend/test/parentReportMastery.test.js`, cover:
  - `findGapTarget`: mistake pointing to a prerequisite; no mistakes falls back to the nearest unlearned hard prerequisite; a Learned prerequisite is skipped; a non-playable prerequisite is skipped; nothing qualifies gives `null`; the mistake map file matches the player-data files.
  - Recommender: a stuck node is not picked by Continue; a stuck node with a target gives `fix_gap` and the target node; the gap node started and not stuck is picked by Continue; once the target is Learned the learner returns to the stuck node (`continue`); stuck with no target falls back to `continue`, and in Needs refresh to `refresh`; Needs refresh gives `refresh`, most overdue first, then school order; Needs refresh nodes still count as Learned for `next_new`; no data behaves exactly as before; the response has only the existing keys; with only `getLevels` given, the existing behaviour holds.
  - Parent report: empty rows give `hasData: false`; probe-only answers make no family; status `likely_gap`, `on_track` and `not_enough_data`; `gapSkills` names the target lesson and has no duplicates and at most `gapMaxListed`; `stage` words for each level and Needs refresh; `practiceDays` uses Nairobi dates and only this week; `focus` order (stuck target, then Needs refresh, then latest); the output has no numbers for levels, no estimate and no schedule date; a database error gives the empty shape.
- `npm test` in `backend` passes (including the existing recommender, catalog and parent report tests, unchanged), and `npm run build` in `frontend` is clean.
- Mastery numbers appear only in `backend/config/mastery.js` and the new parent-report numbers only in `backend/config/parentReportMastery.js`.

## When you finish
Show me the files changed, the test results, and the paths of the two notes. Say clearly: no SQL was written or run; the parent report wiring in Frank's file is NOT applied and waits for my OK; until I run the answers table SQL every learner still shows "no data". Commit with a message that says what changed, for example `Recommender: fix-a-gap and refresh picks from mastery levels; parent report data from mastery levels`. Do not push until I say so.
