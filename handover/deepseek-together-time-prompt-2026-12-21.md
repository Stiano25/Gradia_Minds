# DeepSeek prompt: Together time (build)

Status: parked by Stiano (2026-12-21). He runs this in DeepSeek; the thread then reviews the result before committing.
Branch: `feat/together-time` from `main` (no "claude" in names). Product name in copy: Gradia Minds.
Needs Stiano's OK before running: the new table below (schema rule). Nothing else here touches auth, payments or existing tables.

## Goal
Parent taps "Pick a time together" on the parent home, picks a weekday and any time (15-minute steps, e.g. 3:30, 4:15), taps "Set Thursday, 4:30 pm". We save it and send one WhatsApp reminder at that time (Africa/Nairobi). Afterwards the parent answers in the app "Did it happen?" and, if not, what got in the way. WhatsApp sends the reminder only and asks no questions.

## Approved design (read these, copy the look exactly)
- Picture: `app-concepts/parent-home-sentence-v2/tog-390.png`
- Markup, CSS and wheel behaviour: `app-concepts/parent-home-sentence-v2/tpl.html`, CSS block `/* wheel */` (lines ~267-275) and `/* together */` (~290-303), JS `together()` and `wireWheel()` (~552-565).
- Screen: dark ink background; X top left, title "Together time"; heading "When are you free to sit with {name}?" (no child pronouns); 7 day circles M T W T F S S, dashed until picked, picked = green sphere with the parent's initial, nothing pre-selected on first open; 3-column scroll-snap wheel hour : minute : am/pm, minutes 00/15/30/45, centre row highlighted; line "{name} usually practises around {time}" (use real data from the child's lesson history if present, otherwise hide the line); line "Ask {name} to show you how to work it out. We'll remind you on WhatsApp."; green button pinned at the bottom whose label speaks: "Set Thursday, 4:30 pm", updating as day and time change.
- Home button copy: "Pick a time together". After a time is saved the home shows "Together time set: Thursday, 4:30 pm" and the button opens the same screen to change it.
- Do not add elements. No tick inside buttons. Fonts, colours, button style as in the existing parent screens.
- Rule 81: times must be flexible. If the wheel feels limiting, minutes stay 15-step; do not go back to fixed options.

## Files you may change (tight scope)
Frontend (`frontend/src/`):
- `pages/parent/ParentHome.tsx` (lines ~106 and ~108: the dock sub-label "See how to help" becomes "Pick a time together" and opens the new route; keep the "Sit with X on Y" label)
- new `pages/parent/ParentTogether.tsx` (the picker)
- new `pages/parent/home/togetherApi.ts` (calls below)
- `App.tsx`: add route `/parent/child/:childId/together` inside `ProtectedRoute requiredRole="parent"`, same pattern as the pace route (~line 476)
Backend (`backend/`):
- new `database/migration_parent_together_times.sql`
- new `parent/services/togetherTimeService.js`
- `parent/controllers/parentController.js` and `parent/routes/index.js`: add the three endpoints
- `whatsapp/schedulerService.js`: add reminder queueing only
- new `test/togetherTime.test.js`
Do NOT touch: auth, payments, existing migrations, `whatsapp/messageService.js` and `reawapClient.js` (call `queueAutomaticWhatsAppMessage` as the existing code does), admin pages, learner pages.

## New table (Stiano must OK before it is run)
```sql
CREATE TABLE IF NOT EXISTS parent_together_times (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL,
  child_id UUID NOT NULL,
  weekday SMALLINT NOT NULL CHECK (weekday BETWEEN 0 AND 6),      -- 0 = Monday
  local_time TIME NOT NULL,                                        -- Africa/Nairobi, multiples of 15 min
  next_session_at TIMESTAMPTZ NOT NULL,
  reminded_at TIMESTAMPTZ,
  outcome TEXT CHECK (outcome IN ('happened','did_not_happen')),
  obstacle TEXT CHECK (obstacle IN ('no_time','child_tired','forgot','no_phone_or_data','other')),
  answered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT parent_together_link_fk FOREIGN KEY (parent_id, child_id)
    REFERENCES parent_child_links(parent_id, child_id) ON DELETE CASCADE,
  CONSTRAINT parent_together_one_open UNIQUE (parent_id, child_id)   -- one current slot per child; the answer is kept on the same row until a new slot replaces it
);
ALTER TABLE parent_together_times ENABLE ROW LEVEL SECURITY;
```
Mirror `database/migration_parent_weekly_actions.sql` for style. If one row per child makes history impossible, say so in your report rather than inventing more tables.

## Endpoints (parent role, use the existing link check that `getParentChildWeeklyReport` uses so a parent can only touch their own child)
- `GET /api/parent/child/:id/together` returns the current slot or null.
- `PUT /api/parent/child/:id/together` body `{weekday, time:"HH:MM"}`; validate weekday 0-6 and minutes in {0,15,30,45}; compute `next_session_at` as the next such weekday/time in Africa/Nairobi that is at least 30 minutes ahead; reset reminded_at, outcome, obstacle.
- `POST /api/parent/child/:id/together/answer` body `{outcome, obstacle?}`; only allowed once `next_session_at` has passed; obstacle only when did_not_happen.
Use the same response and error shape as the neighbouring controllers.

## Reminder
In `schedulerService.js` add a function that finds rows with `reminded_at IS NULL` and `next_session_at` within the next 15 minutes (inclusive of overdue by up to 60 minutes), for parents with `whatsapp_reminders_enabled = true`, and calls `queueAutomaticWhatsAppMessage` with `messageType: 'together_time'`, `dedupeKey: together:{rowId}:{next_session_at ms}`, text: `It's time to sit with {child first name} for a few minutes. Open Gradia Minds: {frontendUrl}/parent` (plain, no questions). Then set `reminded_at`. Check how often the scheduler runs (find where `prepareDailyWhatsAppNotifications` is called); if it only runs once a day, STOP and report instead of changing deploy or cron config.

## Open check you must answer in your report (do not guess)
Read `whatsapp/reawapClient.js` and `messageService.js`: does the sender use free text (`sendReawapText`) only? WhatsApp normally allows free text only inside 24 hours of the parent's last message. State plainly: is a reminder at an arbitrary time likely to be blocked, and what would be needed (approved template)? Say "cannot be verified from code" if the code does not settle it.

## "Did it happen?" in the app
After `next_session_at` passes, parent home shows one line with two buttons ("We did it", "Not this time"); "Not this time" opens the five obstacle choices as short plain words. No blame wording. This reuses the existing weekly-action response pattern (`postParentWeeklyActionResponse`). Keep it to that one component; do not redesign the home.

## Done looks like
- `npm test` in `backend` passes including the new test (validation, next_session_at computation across a week boundary, ownership check, answer-before-time rejected, reminder dedupe).
- Frontend builds (`npm run build` in `frontend`), no console errors.
- Report: files changed (path and one line each), the open-check answer, anything left out and why. No whole-file or long-diff pastes.

## Afterwards (the thread, not DeepSeek)
Render the picker at 360, 390, 768 and 1280 wide and compare with `tog-390.png`; send the match table to the coordinator; then merge and restart servers via Remote Control on E:\EduVibe Ke.
