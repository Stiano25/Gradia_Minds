# Frank patch note: old lesson player off the Grade 7-9 path

For Stiano's OK. Nothing below is applied to Frank's files yet.

## 1. New file I added (mine, already committed by name)

`backend/learner/middleware/blockOldPlayerForNodeGrades.js`

An Express middleware. If the learner's grade is 7, 8 or 9 it responds
`410` with `{ error: 'This lesson player is not used for your grade.' }`;
otherwise it calls `next()`. It resolves the grade the same way
`nextTaskController.js` does: `req.user.grade` first, then the user record as a
fallback. Covered by `backend/test/blockOldPlayerForNodeGrades.test.js` (fake
`req`/`res`, no database).

## 2. Wiring (a tested patch — passes `git apply --check` — do NOT apply yet)

For `backend/learner/routes/index.js`: add one `router.use('/lessons', …)` line
after the authenticate line and before the three `/lessons/:lessonId` routes,
plus its import. It adds two lines and changes no existing line.

```diff
diff --git a/backend/learner/routes/index.js b/backend/learner/routes/index.js
--- a/backend/learner/routes/index.js
+++ b/backend/learner/routes/index.js
@@ -30,6 +30,7 @@ import { authenticate, requireRole } from '../../middleware/auth.js';
 import { subscriptionGate } from '../../middleware/subscriptionGate.js';
 import { authLimiter } from '../../middleware/rateLimiter.js';
 import { validateRegister, validateLogin, sanitizeBody } from '../../middleware/validate.js';
+import { blockOldPlayerForNodeGrades } from '../middleware/blockOldPlayerForNodeGrades.js';

 const router = express.Router();

@@ -56,6 +57,7 @@ router.get('/lesson-choices', getLessonChoices);
 router.get('/lesson-catalog', getLessonCatalog);
 router.post('/lesson-selections', postLessonSelection);
 router.get('/family-certificate', getLessonFamilyCertificate);
+router.use('/lessons', blockOldPlayerForNodeGrades);
 router.get('/lessons/:lessonId', getLesson);
 router.post('/lessons/:lessonId/start', postLessonStart);
 router.post('/lessons/:lessonId/answer', postLessonAnswer);
```

(Blank context lines in the diff are a single space, as git requires.)

`/path` does **not** need the same guard: `stepPathController.js` already rejects
grades other than 1-3 with `409` in `withLearner`, so a Grade 7-9 learner cannot
write through the old step path.

## 3. Other places that would need Frank's files

None. The remaining Grade 7-9 old-table reads were fixed at the frontend (see
`handover/audit-old-player-g7-9.md`):

- `SubjectNavigation` (the old subject browser) is hidden for Grades 7-9 in
  `Dashboard.tsx`, so `getLearnerSubstrands` → `loadStrandUnitUnlock` no longer
  runs for a Grade 7-9 learner.
- `LearnerFrame.tsx` no longer calls `GET /learner/path` for Grades 7-9 (the
  badge count), so `listLearnerPath` → `loadStrandUnitUnlock` no longer runs for
  a Grade 7-9 learner.

So no change is needed in `learnerController.js` or anywhere else Frank wrote,
beyond the `/lessons` wiring above.

## 4. Left waiting

- The `/lessons` route wiring in section 2 (waiting for Stiano's OK to apply).
- `GET /learner/skill-mastery` (routes/index.js:52) and
  `api.parent.getChildProgress` are unused by the frontend — no screen calls
  them — so they were left as-is.
- The `Badges` page (`LegacyBadges` in `Badges.tsx`) still reads the old path
  for Grades 7-9; it is outside the three target screens (dashboard, Learn area,
  progress report) and is left for a later task.
