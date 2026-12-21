# Parent experience: target and conversions, v1 (2026-12-19)

Builds on handover/round-done-parent-brainstorm/plan-v1.md items 5 to 9 (Stiano confirmed these screens on Dec 19). Nothing drawn yet. Labels: CHECKED = read in code; RESEARCH = outside source (from plan-v1); GUESS = no data (pilot paused).

## Who it's for
A parent or guardian of a learner aged 12 to 15 (Grades 7 to 9), 1 to 6 children, on a phone that is often shared with the child. They are not teachers and may not know the maths. Their first question is "how are my children doing, and does anyone need me?"

## What the parent side really has today (CHECKED)
- Report per child per week reaches the screen as: practiceDays out of a goal of 4, families with a status (likely gap / on track / not enough data), the stuck lesson names (gapSkills, max 3 families shown), and one suggested action with We did it / Not yet. (ParentDashboard.tsx:340-459; parentWeeklyReportService.js:229)
- Built on the server but never sent: per-lesson stage and slips, latest activity time, the action's focus lesson name. (nodeParentReportLogic.js:171-179)
- No child switcher on the dashboard (children are stacked). Other parent pages have a picker only with 2+ children. Max 6 children. Login lands on the learner picker "Who's learning?" and the parent finds a small "Parent area" chip, then a PIN. (ProfilePicker.tsx:317-322)
- Subjects: parent side hardcodes "Mathematics" (parentDashboardService.js:175). Only maths exists.
- Settings: a side rail (Children, Parent PIN, WhatsApp, Plan and payments, Account) with child tiles, edit, reset PIN, delete. (ParentSettings.tsx:232-238)
- No reminder reaches a parent today: no WhatsApp sender, push or job. The child is never told the parent did the action.

## Targets (rule 56)
1. **Parent home.** Job: in a few seconds see which child practised and which needs the parent, then open one. Why now: the report page is the only parent screen that carries meaning, and it stacks everything. Success: from opening the app to one child's "one thing" in 2 taps or fewer. Data: none real (GUESS).
2. **Switching children.** Job: change child without losing your place, and without scrolling past two reports. Success: one tap; the whole screen below becomes that child. Open decision 17 (switcher vs stacking) is the same question.
3. **Room for more subjects.** Job: the structure holds a second subject without promising one that isn't live (rule 21). Success: with only maths, a parent sees no empty "subjects" scaffolding.
4. **Together time.** Job: once a week, about 5 minutes, the child teaches one idea and the parent answers. Success: We did it is tapped (already saved) and the child sees a note on their own card. Evidence: RESEARCH in plan-v1 (guidance plus a shared moment changes what parents do; a message alone doesn't).
5. **Parent settings** (added here, not in plan-v1): Job: manage children, PIN, WhatsApp, plan without getting lost. Success: any change in 2 taps.

## Today it's X, it becomes Y, because Z
1. **Parent entry.** Today the parent logs in, lands on the children's "Who's learning?" picker, and must find a small chip and enter a PIN. It becomes a parent home that opens first on the parent's own phone, children on top as avatars with a ring that fills with the week's practice days (goal 4). Because the parent's first question is about the children, and a ring reads in a glance. Touches login routing (critical): drawing only, no build without Stiano's OK. We promise no login method (decision 1 is open).
2. **Choosing a child.** Today children are stacked on one page and two other pages have their own pickers. It becomes one row of avatars at the top of every parent screen; tap one and everything below is that child. Because a parent with three children shouldn't scroll past two reports. Matches decision 17.
3. **Four parent tabs.** Today: Dashboard, Child performance, Recommendations, Settings, repeating each other. It becomes one child page in layers: this week, then topics, then detail on tap. Bottom bar: Home, Together, Settings (decision 15 proposed This week, Cards, Settings; we pick one when Stiano answers). Because the same child data shouldn't live in three places.
4. **The child's week.** Today it's a 7-dot strip, a status list by family and a summary sentence. It becomes a week the parent can read without words (days practised, the one place the child is stuck, named as a real lesson) and only that. Because the real data is thin and honest: three facts, not a report. We show no mastery claim after one round.
5. **Subjects.** Today the parent side says only Mathematics. It becomes a subject layer inside the child page that appears only when a second subject is live, the same way the child row appears only with a second child. Because the structure must hold more subjects without promising any.
6. **One small thing.** Today it's a text card with We did it / Not yet and the child never knows. It becomes Together time: (a) a 1-minute private briefing (the idea as one picture, two questions, answers behind a tap); (b) pass the phone: the child teaches, the parent answers, and the child can be right when the parent is wrong; (c) the child gets a note on their own card ("Taught Mum ratios"). Build items: the child-side note; reminders need a sender that doesn't exist.
7. **Settings.** Today it's a desktop-style side rail of five sections with child tiles. It becomes children first (open a child's avatar to edit, reset PIN, remove), then a short list for WhatsApp, plan and account. Because four of five sections are about one child or one plan, and a side rail doesn't survive a phone.

## Real data gaps the designs must respect
- Stuck lesson names exist (gapSkills). Per-lesson scores and time do not reach the parent today; showing them would be a backend change (small, non-critical, needs a brief).
- Together time content (briefing, questions) does not exist; it needs a content source per lesson (a DeepSeek prompt file, like decision 6).

## Decisions this depends on (decisions-to-answer.md)
1 (parent login), 5 (parent PIN on shared phone), 15 (bottom bar), 17 (switcher). None answered. Designs will show the switcher and the parent PIN as proposals, not as decided.

## Next
After Stiano agrees: 2 to 3 genuinely different whole-experience concepts, phone first, annotated, on one page. Plan-v1 sketched P1 (avatar rings + child page in layers) and P2 (family week). I'd add a third with a different structure before drawing; we'll agree it with the coordinator first.
