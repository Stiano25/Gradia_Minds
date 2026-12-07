# Task 7b: small fixes to the parent report logic (branch feat/parent-report-recommender)

Stay on `feat/parent-report-recommender`. Do not push. No SQL. Do not touch Frank's files, `mastery.js`, or any frontend file. Add files by name, never `git add -A`.

Read `handover/vscode-prompts/07-parent-report-recommender.md` section 4a, then fix these in `backend/parent/services/nodeParentReportLogic.js` only (plus tests in `backend/test/parentReportMastery.test.js`).

## Fix 1: focus when the stuck lesson has no earlier target
Today, if the first stuck node has no gap target, `focus` skips it and falls to Needs refresh or "latest", with `isGap: false`. The recommender in that case sends the learner to the stuck lesson itself, so the parent action must match.
- If the first stuck node (school order) has no target, set `focus` to that stuck node: `{ kind: 'outcome', key: node.id, name: node.name, isGap: true, familyId, familyName }`.
- Test: a stuck node with no unlearned prerequisite and no mistake map hit gives that node as focus with `isGap: true`.

## Fix 2: gapSkills must only follow the gap target for stuck nodes
Today `gapSkills` calls `findGapTarget` for nodes that are only in Needs refresh (not stuck). The recommender refreshes those lessons themselves, so the report must name the lesson itself, not an unrelated unlearned prerequisite.
- For a gap node that is `stuck`: use the `findGapTarget` result, or the node's own title if none (as now).
- For a gap node that is only `needsRefresh` (not stuck): use the node's own title.
- Keep: no duplicates, at most `gapMaxListed`.
- Test: a Needs-refresh-only node with an unlearned hard prerequisite lists its own title, not the prerequisite.

## Fix 3 (note only, edit the wiring note)
In `handover/parent-report-wiring-g7-9.md` the hunk line counts in the diff are wrong, so `git apply --check` says "corrupt patch". Re-generate the diff properly (apply the edit to a temporary copy, run `git diff --no-index`, or fix the counts by hand) so it passes `git apply --check` with no flags. Do not apply it to the real file.

## Done when
`npm test` in `backend` passes, the two new tests exist, `git apply --check` on the wiring diff passes, and Frank's files are unchanged. Commit by name with a message saying what changed, e.g. `Parent report: focus on stuck lesson with no target; gap skills follow target only for stuck lessons`. Do not push.
