# 99 Review checklist (Thursday, Stiano and Claude together)

Bring: the reports DeepSeek wrote for steps 03 to 08, `handover/deepseek-output/final-sweep-table.md`, `handover/deepseek-build-log.md`, and the branch `feat/deepseek-build`.

## 1. Before looking at screens
- [ ] `git log feat/deepseek-build` shows one commit per step with a specific message; no "claude" in any branch or commit text (`git log --all --format=%s%n%b | grep -i claude` empty).
- [ ] `git diff main...feat/deepseek-build --stat`: nothing under `backend/` except `question-generation/export-player.js` (step 04 part B), `database/migration_parent_together_times.sql`, `parent/*`, `whatsapp/schedulerService.js` and `test/togetherTime.test.js` (step 07). Nothing in auth, payments, existing migrations, `vercel.json`.
- [ ] `handover/deepseek-build-log.md` lists every change to code someone else wrote.
- [ ] `cd frontend && npm run build` passes. `cd backend && npm test`: failures not higher than the 13 that already fail without Supabase.
- [ ] Every "Assumed pick" in the reports is on the Stiano-confirms list; answer them now (`00-README.md`).

## 2. Screen by screen (on localhost :5173, phone size first, then laptop)
For each group compare with the file in `02-decisions.md` section A, **not** with memory.
- [ ] Onboarding: the 10 steps, sample lesson finishes, account created, child handed over, child sets PIN and avatar, first card.
- [ ] Lesson player: tap, quick check, right, not yet, We do (typed with "and" key), reveal, We do miss, So close, money, fraction, long word, build, counters, Leave sheet. "Try again" on the same question. Dark, no green band.
- [ ] Lessons list: deck cards, deck sheet with fixed Start, prerequisite sheet. No Cards tab. Bottom bar Home and Lessons.
- [ ] Round done 1A/1B/1C at 5/5, 3/5, 0/5; "Start round 2" starts round 2; Learned card then Deck complete; Mastered; No next lesson; go back a step.
- [ ] Learner home states; "Not me" behind the picture; shared phone; offline strip; 404; loading.
- [ ] Parent: home (message moments, tray, "All N subjects", button), pace, all subjects, subject (guided), walk-through (no STUB boxes), report (white A4, no class-comparison line), Together time, Settings, Plans, banner, Who's learning, parent PIN.
- [ ] Search the code: "one step at a time", "no password", "Level up", "New badge", "Lesson done!", "does not compare with a class", "Caveat" in a font stack other than fallback: all gone or only as fallback.

## 3. Rules to spot
No box inside a box; no tick inside a right-answer button; headings centred; no white sheets; yellow and green used with restraint; every handwritten note has an arrow that points at its target; no red on a learner's answer; copy talks across a table, nothing says "live".

## 4. Real-backend checks DeepSeek could not do (Stiano's PC, backend :3000)
- [ ] Finish a round that makes a lesson Learned: the Learned card appears within the catalog retries; "Add to my deck" lands on the Lessons list; Deck complete when the last lesson of a family is learned.
- [ ] Real parent: walk-through and report show only real data.
- [ ] Together time: apply the migration (after your OK), pick a time, the row saves; the reminder needs a 15-minute job (`vercel.json`, your decision).
- [ ] Open items still on the list: first-login security gap (O11); reminder-link skip (O8); Wrapped and WhatsApp messages (parked).

## 5. Verdict table (fill in)
| Group | Matches the approved design? | What to fix next |
|---|---|---|
