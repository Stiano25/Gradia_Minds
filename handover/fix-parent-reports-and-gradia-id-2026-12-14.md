# Parent reports + Gradia ID login fixes (2026-12-14)

Approved by Stiano (items 1 and 2). No schema changes.

## 1. Parent "Child performance" and "Recommendations" refused (403)
Cause: Shell.tsx sends parents to /learner/progress and /learner/recommendations, which called learner-only endpoints (`requireRole('learner')`).
Changes (backend changes to code first committed by others, logged here):
- backend/parent/services/parentDashboardService.js: new `getChildLessonCatalog` (same parent_child_links ownership check, then the learner catalog logic).
- backend/parent/controllers/parentController.js, backend/parent/routes/index.js: new `GET /api/parent/child/:id/lesson-catalog` (parent-guarded).
- frontend/src/lib/api.ts: `api.parent.getChildLessonCatalog`.
- frontend/src/components/learner/progress/useParentChild.tsx (new): child list, picker (only if >1 child, saved in sessionStorage), empty state.
- LearnerProgress.tsx, Recommendations.tsx: parents load the selected child's data via parent endpoints; learner paths unchanged. Parent progress shows 3 stats (mastered, started, average) since stars/week goal are learner-only.

## 2. Skipped Gradia ID child can't log in
Cause: the server generates an ID on skip but the parent never saw it; older children may have none.
- LearnerWizard.tsx / ProfilePicker.tsx: done screen (now also in add mode) shows the real Gradia ID and "This is how <name> signs in".
- ParentSettings.tsx: tile always shows the ID (or "none yet"); edit form has Add/Change Gradia ID, sent via existing PATCH /api/profiles/children/:id.
- backend/family/services/profileService.js `updateChildProfile`: if no ID is sent and the child has none, one is generated from the name.

## Checked / not checked
- frontend `tsc --noEmit` and `vite build` pass. Backend files pass `node --check`; imports verified.
- Not run against real Supabase or in a browser. Needs a live test by login as parent.
- Unconfirmed: whether live parent accounts have role 'parent' or 'learner' (PROJECT_NOTES says learner; code says parent). If 'learner', the parent pages may still hit another guard.
- Left alone: create/update child only accepts grades 7-9.
