# Together time: what changed and why (22 Dec 2026, branch feat/together-time)

Not committed. Update 22 Dec: Stiano has run the migration and the app can read the table, so nobody needs to ask for it again. `vercel.json` is unchanged.

## Backend
- `backend/database/migration_parent_together_times.sql` (new): one row per session with `closed_at`; a partial unique index allows one open row per parent and child.
- `backend/parent/services/togetherTimeService.js` (new): read, save and answer the slot; next session time and "usually practises" time in Africa/Nairobi; `TOGETHER_REMINDERS_ENABLED` switch (only "true" turns it on); clear result when the table is missing.
- `backend/parent/controllers/parentController.js`, `backend/parent/routes/index.js`: the three endpoints.
- `backend/parent/services/parentWeeklyReportService.js`: `linkedChild` is now exported, so Together time uses the same parent-child check. Nothing else changed.
- `backend/whatsapp/schedulerService.js`: `queueTogetherTimeReminders`. Nothing calls it.
- `backend/test/togetherTime.test.js` (new): tests with a fake database.

## Frontend
- `pages/parent/ParentTogether.tsx` (new): the picker.
- `pages/parent/home/togetherApi.ts` (new): calls, the home hook, formatting and dev sample states. It uses `api['request']` so `lib/api.ts` did not change.
- `pages/parent/home/TogetherAsk.tsx` (new): "Did you sit with {name} on {day}?", then "What got in the way?" and the five reasons.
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
4. The picker's "We'll remind you on WhatsApp" needs the switch, a phone number and the parent's WhatsApp opt-in.
5. Set `TOGETHER_REMINDERS_ENABLED=true`.

## Review fixes (22 Dec 2026)

- Every answer is kept. Answering closes that row and opens next week's. An unanswered session can be answered for 3 days, then it is closed with no outcome and the next future one is opened (on the next read, or by the reminder function). Missed weeks get no rows. A new time updates a future session in place; a passed one is closed and a new row added. Answered rows are not changed.
- Home: the question names the child and day. The stuck-lesson dock shows "Pick a time together" when nothing is set. The line over the button is no longer faded by the button's shade.
- Picker: arrow on the "Set ..." button. From 768px the button sits under the picker; from 1024px the question, day and words are on the left and the time on the right. Enter on the chosen day saves.

- Stop Together time: DELETE /child/:id/together closes the open session and sets stopped_at (new column); the picker shows the button when a time is set. Pace track hidden on short laptop windows while the question is open.
