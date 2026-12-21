# Handoff: parent page user flow and UI components (2026-12-20)

## Goal of the next thread
Stiano: research the parent page's user flow (steps) and UI components "as a product manager, product designer, experience designer", using the design skills. Opus, medium effort. Follow the project rules (targets first, "today X, becomes Y", 2-3 genuinely different concepts, coordinator check before Stiano sees anything).

## Agreed content and order (thread "Decide what parents see first", Dec 19). Stiano: "it's fine".
- The one sentence a parent should be able to say: "my child struggles with X, probably because Y, and is (or isn't) improving."
- Order: 1) the step the child is stuck on, 2) the mistake (the child's real work behind a tap), 3) progress against the child's own past on that step, then a strength beside it (not before it; praise-first dropped) and one action any parent can do.
- No ability labels like "weak in". Name the step and the mistake, not the child.
- Headline is one fixed short line, e.g. "Maths · Fractions · order of steps · 3 of 5 right, last week 1 of 5 · Getting better". "See the mistake" opens the child's real work with the wrong line circled next to the right one.
- Counts are allowed only as the child against their own past on one step, always with a plain label beside them.
- Progress has three honest states: getting better, still stuck (with the next re-teach), too early to tell.
- Home: one "focus now" item at the top, then one line per subject; subjects with no issue fold into one "on track" line. Strands appear in words, one tap down, in the subject view. Two levels at most.
- Never compare with classmates.
- Action is something any parent can do, e.g. "ask your child to redo this in front of you".
- Test every design against best-, middle- and worst-case parents (low literacy, weak English, low numeracy, the child reading the report aloud). Kiswahili and voice are not the answer to this.

## Still open (in decisions-to-answer.md)
- Ranking rule for "focus now": the step that blocks the next lesson (our pick) or the step stuck longest.
- First-report explanation: one short call, or a guided first report in the app, one piece at a time. A person costs money; WhatsApp stays reminders only.
- Strand names must be checked against KICD; families.json has only codes (e.g. "8: 1.2").
- Minimum data for "getting better": proposed 4+ answers before and after on the same step, else "too early to tell".

## Facts checked in code
- Stored per answer (learner_node_answers): failing_step_id, mistake_id, typed_answer, result, attempt_number, hint_used, time_ms, answered_at. Unverified: that the frontend sends failing_step_id and mistake_id.
- The parent report endpoint today returns only families, practiceDays, targetDays and action (backend/parent/services/parentWeeklyReportService.js:254-262). Steps and mistakes are not exposed yet.
- Real example: FRAC-8.02/s1 "Spot the × and ÷ parts and do them before any + or -"; m1 "did the + before the ×" (7/8 for 2/3 + 1/2 × 3/4; right 1 1/24).

## Research
- handover/parent-experience/reports/Parent reports for low literacy.md (+ research_notes/ beside it).
- Thread research: Haimovitz & Dweck 2016, Wei et al. 2020, Maloney 2015, Kalil (good news buries bad), Cowan 3-5 items, NN/g 2 levels, ETS RR-11-45, IXL Trouble Spots, Borchers 2026.

## Nothing drawn, no code changed, no branch.
