# Step 07: Together time (parent picks a day and time, reminder, "Did it happen?")

Run after step 06. Read `01-context.md`, `02-decisions.md` (row "Together time", items O3 and O4).

**Base: `handover/deepseek-together-time-prompt-2026-12-21.md`. Read it fully; it holds the goal, the approved screen, the table, the three endpoints, the reminder and the "Did it happen?" component. Everything in it applies except the overrides below.**

## Approved design
`app-concepts/parent-home-sentence-v2/tog-390.png`, and in `app-concepts/parent-home-sentence-v2/tpl.html` the CSS blocks `/* wheel */` and `/* together */` and the JS `together()` and `wireWheel()`. Also `index.html` (same folder) for the live behaviour. Superseded: the plan-v1 "briefing, pass the phone" idea (never agreed).

## Overrides
1. **Schema gate (critical area, open item O3).** Write `backend/database/migration_parent_together_times.sql` exactly as in the base prompt, mirroring `backend/database/migration_parent_weekly_actions.sql`. **Do not run it** against any database. Stiano applies it after review. Write the service so the endpoints return a clear "not set up yet" result (not a crash) when the table does not exist, so the app still works before the migration is applied.
2. **Cron gate (critical area: deployment config).** `vercel.json` runs the WhatsApp cron once a day (`/api/whatsapp/cron`, daily 08:00 Africa/Nairobi). A reminder "at the time the parent chose" cannot work with a daily run. Write the reminder function in `backend/whatsapp/schedulerService.js` as the base prompt says, **do not change `vercel.json` or any cron/deploy config**, and report plainly: "reminder function written; it needs a job that runs every 15 minutes, which is a deploy change for Stiano."
3. **24-hour window (open item O4).** Answer from the code: read `backend/whatsapp/reawapClient.js` and `messageService.js`; say whether only free-text is sent, and whether an approved template is needed outside 24 hours. If the code does not settle it, write "cannot be verified from code".
4. Errors red `#FF6B73`, per `01-context.md`. Use `Stage`, `Dock` and styles of the new parent home (`frontend/src/pages/parent/home/parentParts.tsx`, `styles/parent-home.css`); do not add a one-off style.
5. After this step, in `ParentPace.tsx` and `ParentHome.tsx` set the approved "Pick a time together" button (it opens the new route); after a time is saved the home shows "Together time set: Thursday, 4:30 pm". Remove the `// OPEN: Together time` comment left in step 06.
6. No child pronouns anywhere (there is no gender field). Copy: "When are you free to sit with {name}?", the WhatsApp line "Ask {name} to show you how to work it out. We'll remind you on WhatsApp." The line "{name} usually practises around {time}" only when real data exists; otherwise hidden.
7. Do not touch auth, payments, existing migrations, `messageService.js`, `reawapClient.js`, admin or learner pages.

## Checklist
- [ ] Picker matches `tog-390.png` at 360, 390, 768, 1280: X top left, title "Together time", 7 day circles M T W T F S S (nothing pre-selected on first open, picked = green sphere with the parent's initial), 3-column scroll-snap wheel hour : minute : am/pm with minutes 00/15/30/45 and the centre row highlighted, green button pinned at the bottom whose label updates ("Set Thursday, 4:30 pm"), no arrow chip on it.
- [ ] Any time in 15-minute steps is possible (rule 81).
- [ ] `cd backend && npm test` passes including the new `backend/test/togetherTime.test.js` (validation, next_session_at across a week boundary, ownership check, answer-before-time rejected, reminder dedupe); report the failure count before and after for the unrelated tests that already fail without Supabase.
- [ ] `npm run build` passes (frontend).
- [ ] Migration file written, not run; `vercel.json` unchanged (`git diff --stat` shows it untouched).

## Report format
Files changed (path, one line each); the answer to O4; the cron statement from override 2; screen table (screen | design | matches/differs | fixed | widths); anything left out and why.
