# Task 3: Small fixes on the parent screen

You are working in the EduVibe Ke repo, open locally. Do not pull from GitHub. Switch to `main`, then create a new branch from it named `feat/parent-screen-fixes`. (This task does not depend on Tasks 1 and 2.)

Read these first, before changing anything:
- `handover/message-to-frank-2026-11-30.md`: Part 1 (background) and Changes 6 to 10. They are the full spec for this task.
- `backend/learner/services/parentWeeklyReportService.js` (the weekly report logic).
- `frontend/src/pages/parent/ParentDashboard.tsx` (the parent screen). If the path differs, find `ParentDashboard.tsx` in `frontend/src`.
- `frontend/src/lib/api.ts` (the `parent` API calls).
- `backend/concept-brain/families.json` and `backend/concept-brain/index.js` (`getFamily(id)` gives a family's English name).

## Background, in short
- The app now teaches only Grades 7, 8 and 9 Maths. Grades 1 to 3 are retired.
- A parent has one account. Each child is a PIN profile under it (no email). Children are added in Parent Settings, which already exists.
- Lessons belong to 29 "families" (topics) with IDs like `WHL`, `FRAC`, `POW`. English names are in `families.json`.
- Parents must never see raw scores or counts.

## What to change

1. **Hide "The next practice went better" (Change 6).** Today `parentWeeklyReportService.js` (around lines 216 to 239) compares practice before and after a parent action, and `ParentDashboard.tsx` (around lines 360 to 361) shows "The next practice went better". The raw before and after counts are also sent to the browser.
   - Keep calculating and storing it on the server exactly as now.
   - Remove the before/after result and its numbers from the API response sent to the parent screen.
   - Remove the text from the parent screen.

2. **Remove "add a child by email" (Change 7).** Today `ParentDashboard.tsx` (around lines 44 to 45, 235, 383 to 384) has an email field and a "Link child" button calling `api.parent.linkChild({ childEmail })`.
   - Remove that form and button from the parent screen, and any state only it uses.
   - Do NOT change the backend link endpoint, the `parent_child_links` table, or existing links. Existing children must still show.

3. **Oldest child first (Change 8).** Today `sortChildren` in `ParentDashboard.tsx` (around lines 89 to 93) sorts alphabetically.
   - Sort by `birth_year` then `birth_month` (oldest first). Children with no birth date go last, then by name.
   - Keep this in one small function so the rule can change easily. If birth fields are not in the data the screen receives, report that instead of changing the backend query.

4. **4-day practice target as one setting (Change 9).** Today `TARGET_DAYS = 4` is a constant inside `parentWeeklyReportService.js` (line 14).
   - Move it to one config value: read `PARENT_WEEKLY_TARGET_DAYS` from the environment with a default of 4. Put that in the backend's existing config area (look in `backend/config/`), and add a commented line to `backend/.env.example` if that file exists.
   - The behaviour stays the same: 4 days.

5. **Family names keyed by family ID (Change 10).** Today `parentWeeklyReportService.js` (around lines 16 to 39) has a small hard-coded list of Grade 1 to 3 words like addition and subtraction.
   - Replace it with a map keyed by family ID in a new file `backend/learner/services/familyNamesSw.js`, exporting an object with all 29 family IDs from `families.json` as keys and empty strings as values. Stiano will fill in the Kiswahili names later.
   - When showing a family in Kiswahili, use the Kiswahili name if it is filled in, otherwise the English name from `getFamily(id)`.

## Do NOT
- Touch auth, payments, `parent_child_links`, database schema or migrations, `vercel.json`. No new tables.
- Change how the report reads practice data (that is a later task, Change 5).
- Edit the concept-brain JSON files.
- Change the look of the parent screen beyond removing the items above.

## Done when
- The parent screen and the parent report API response have no before/after result and no raw counts.
- The parent screen has no email field or "Link child" button, and existing children still show.
- Children are listed oldest first; ones without a birth date are last.
- The target is still 4 days, read from one config value.
- Kiswahili family names come from the new map with an English fallback.
- Unit tests (same style as the existing tests in `backend/`) for: the API response has no before/after fields; the target defaults to 4 and can be overridden; the family name falls back to English when the Kiswahili name is empty. If there is an existing frontend test setup, add a test for the child sort; if not, put the sort in a small pure function and test it from the backend test style only if practical, otherwise say so.
- All backend tests pass (`npm test` in `backend`) and `npx tsc --noEmit` in `frontend` is clean.

## When you finish
Show me a short list of files changed and the test results. Commit with a message that says what changed, for example `Parent screen: hide before/after result, remove add-by-email, oldest child first`. Do not push until I say so.

## Corrections (these override the text above)
- **Item 3:** birth fields do NOT reach the screen today. You may add `birthMonth` and `birthYear` to `publicChild` in `backend/parent/services/parentDashboardService.js` (lines 9 to 14) and to the `ParentChild` type in `api.ts`. The database query does not change.
- **Item 2:** also replace the empty-state text `noChildren` (`ParentDashboard.tsx` lines 47 and 85), which tells the parent to link a child account. Point the parent to Parent Settings instead, in both English and Kiswahili. Remove `handleLink`, `linkValue`, `linking`, the `Link2` icon and any copy that becomes unused. Keep `Loader2` and the backend endpoint.
- **Item 1:** also remove the `effect` type in `api.ts` (lines 167 to 171) and `actionEffectText` with its unused copy. After the parent taps "We did it" or "Not yet", show only a short message: after "We did it" show "Great, keep it up!"; after "Not yet" show "No problem, try it this week." Add Kiswahili versions of both. Show nothing about results or counts.
- **Item 5:** replace only `FAMILY_SWAHILI` (lines 16 to 29) and `swahiliFamilyLabel`. Keep `SKILL_SWAHILI` (lines 31 to 39). The report still uses old family IDs for now, so the fallback order is: filled Kiswahili name, else `getFamily(id)?.name`, else the existing `familyName`.
- **Tests:** there are no frontend tests and no test of the report service. Put the response shaping, the target setting and the name fallback in small pure functions and test those without a database. If the child sort cannot be tested practically, say so.
