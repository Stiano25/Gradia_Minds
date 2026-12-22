# Together time: what changed and why (22 Dec 2026, branch feat/together-time)

Not committed. The migration has not been run. `vercel.json` is unchanged.

## Backend
- `backend/database/migration_parent_together_times.sql` (new): one slot per parent and child, as written in the base prompt.
- `backend/parent/services/togetherTimeService.js` (new): read, save and answer the slot; next session time and "usually practises" time in Africa/Nairobi; `TOGETHER_REMINDERS_ENABLED` switch (only "true" turns it on); clear result when the table is missing.
- `backend/parent/controllers/parentController.js`, `backend/parent/routes/index.js`: the three endpoints.
- `backend/parent/services/parentWeeklyReportService.js`: `linkedChild` is now exported, so Together time uses the same parent-child check. Nothing else changed.
- `backend/whatsapp/schedulerService.js`: `queueTogetherTimeReminders`. Nothing calls it.
- `backend/test/togetherTime.test.js` (new): 8 tests with a fake database.

## Frontend
- `pages/parent/ParentTogether.tsx` (new): the picker.
- `pages/parent/home/togetherApi.ts` (new): calls, the home hook, formatting and dev sample states. It uses `api['request']` so `lib/api.ts` did not change.
- `pages/parent/home/TogetherAsk.tsx` (new): "Did it happen?" and the five reasons.
- `pages/parent/ParentHome.tsx`: dock sub-label and link, "Together time set" line, and the question under the child row. Unchanged when Together time is unavailable.
- `pages/parent/ParentPace.tsx`: "Pick a time together" button, with "Back to {name}" under it.
- `pages/parent/home/parentParts.tsx`: `Dock` takes an optional `above` line, so the "set" line stays visible over the button.
- `App.tsx`: route `/parent/child/:childId/together`.
- `styles/parent-home.css`: `ph-tg-*` classes and tablet, laptop and short-window rules.

## Sample mode (development only)
`?sample=1` plus `&together=set`, `due` or `off`. No `together` flag means nothing is set yet.

## Before switching reminders on
1. Apply the migration.
2. A job every 15 minutes must call `queueTogetherTimeReminders` and then send the pending messages (`processPendingWhatsAppMessages`). Queueing alone sends nothing until the daily run. This is a deploy change.
3. The sender posts free text only (`reawapClient.js`). Whether Reawap blocks free text outside WhatsApp's 24-hour window cannot be verified from code; if it does, an approved template and template sending are needed.
4. The picker's "We'll remind you on WhatsApp" follows the switch only. A parent who has not opted in to WhatsApp would see it and get no reminder.
5. Set `TOGETHER_REMINDERS_ENABLED=true`.

- togetherTimeService.js: the reminder line now also needs the parent to have a phone and WhatsApp reminders turned on, so the screen never promises a reminder that would not be sent.
