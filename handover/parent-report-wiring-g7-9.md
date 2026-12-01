# Parent report wiring for Grades 7-9 (waiting for Stiano's OK)

This note contains the ONE edit that must be made inside Frank's file
`backend/parent/services/parentWeeklyReportService.js` to join the new node
report into `getChildWeeklyReport`. It is **not applied** on the branch; the
file is untouched. Apply it only after you (Stiano) approve.

Everything else this task built — `getNodeParentReport`, `buildNodeParentReport`
and the recommender — is committed and tested.

## The patch (unified diff)

```diff
--- a/backend/parent/services/parentWeeklyReportService.js
+++ b/backend/parent/services/parentWeeklyReportService.js
@@ -13,6 +13,8 @@ import {
   parentFamilyStatus,
   summarizeAttemptAccuracy
 } from './parentWeeklyReportLogic.js';
+import { parseGradeNumber } from '../../utils/complexityBands.js';
+import { getNodeParentReport } from './nodeParentReportService.js';
 
 const ACTION_TABLE = 'parent_weekly_actions';
 const PAGE_SIZE = 1000;
@@ -225,6 +227,38 @@ const actionEffect = async (db, learnerId, action, stepStates) => {
 export const getChildWeeklyReport = async (parentId, childId) => {
   const { db, child } = await linkedChild(parentId, childId);
   const week = nairobiWeekWindow();
+  const gradeNumber = parseGradeNumber(child.grade);
+  if (Number.isFinite(gradeNumber) && gradeNumber >= 7 && gradeNumber <= 9) {
+    const nodeReport = await getNodeParentReport(childId);
+    let action = null;
+    if (nodeReport.focus) {
+      const focus = nodeReport.focus;
+      const family = {
+        familyId: focus.familyId,
+        familyName: focus.familyName,
+        familyNameSw: swahiliFamilyLabel(focus.familyId, focus.familyName)
+      };
+      const actionRow = await getOrCreateWeeklyAction({
+        db,
+        parentId,
+        child,
+        weekStartDate: week.weekStartDate,
+        family,
+        focus,
+        stepStates: new Map()
+      });
+      action = shapeActionForParent(actionRow);
+    }
+    return {
+      child: { id: child.id, name: child.name, grade: child.grade || null },
+      weekStart: week.weekStartDate,
+      weekEnd: week.weekEndDate,
+      practiceDays: nodeReport.practiceDays,
+      targetDays: PARENT_WEEKLY_TARGET_DAYS,
+      families: nodeReport.families,
+      action
+    };
+  }
   const [stepRows, attempts, masteryRows] = await Promise.all([
     allRows(db.from('learner_step_state')
       .select('step_id, state')
```

### What it does

- For a child whose grade is 7, 8 or 9 (`parseGradeNumber`), it calls
  `getNodeParentReport` and **skips every old-table read** (no `skill_attempts`,
  `skill_mastery`, `learner_step_state`, `lessons`, taxonomy reads).
- It builds the weekly parent action from `focus` through the existing
  `getOrCreateWeeklyAction`, with `focus.kind === 'outcome'` and
  `focus.key === <node id>`. A `stepStates` value is not needed for `outcome`
  actions, so it passes an empty `Map`.
- It returns exactly the fields the parent screen already expects: `child`,
  `weekStart`, `weekEnd`, `practiceDays`, `targetDays`, `families`, `action`.
- Grades other than 7/8/9 fall through to the existing old-table code unchanged.

## What the parent screen shows when `hasData` is false

`hasData` is an internal flag on `getNodeParentReport`; it is not sent to the
browser. When it is false, `families` is `[]` and `focus` is `null`, so the
wiring above returns `families: []` and `action: null`.

`ParentDashboard.tsx` already has the copy for that case, so nothing new is
needed on screen:

- English: `No practice recorded yet this week.` (`COPY.en.noPractice`,
  `ParentDashboard.tsx:21`).
- Kiswahili: `Bado hakuna mazoezi yaliyorekodiwa wiki hii.` (`COPY.sw.noPractice`,
  `ParentDashboard.tsx:52`).

It is shown at `ParentDashboard.tsx:298-300` when `report.families.length` is 0,
next to the practice-days line (`Practised 0 of 4 days.`). So until the answers
table SQL is run, every Grade 7-9 child will read "No practice recorded yet
this week" — exactly as today.

## The one known gap

`getOrCreateWeeklyAction` still computes the before/after baseline by reading the
old `skill_attempts` table (`readOutcomeAttempts`), keyed on
`learning_outcome_key`. A node action has `focus.key` like `POW-9.04`, which is
not a `learning_outcome_key`, so the baseline read finds nothing. The action row
is still created and shown correctly; only the server-side "before and after"
measurement is empty (and that measurement is not sent to parents anyway).

Suggested follow-up (small): add a baseline read from `learner_node_answers`
(node/review answers for the node before the action) so the measurement works for
node actions too. This does not need to block the wiring above.

## Status

This wiring is **waiting for your OK**. Frank's file is untouched on this branch.
