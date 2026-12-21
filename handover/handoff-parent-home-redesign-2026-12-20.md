# Handoff: redesign "Sentence first" parent home (2026-12-20)

## Goal
Redesign (not rebrand) variation 1 "Sentence first" of the parent home, as a live tappable prototype, phone first, whole screen visible without scrolling. Coordinator checks before Stiano.

## Where things are
- Live prototype (3 variations): https://claude.ai/artifact/BxEGWw6BmJZWEvvSp61VQF (slug 58b17868-c64a-477c-ae0b-e158b14362a4, version 1797747933-7a30). Phone scales to the window.
- Source: /mnt/project-files/app-concepts/parent-home-variations/ (tpl.html + avs.json -> index.html: replace __AVS__ with avs.json; shot.js, flow.js, fit.js are Playwright checks). Publish from a copy under /home/user (files under /tmp can't be attached).
- Earlier single version: app-concepts/parent-home-overview/ (SCORECARD.md).
- Practice calc: handover/parent-experience/practice-pace-calc-2026-12-20.md (coordinator checked).

## Stiano's feedback on V1 (Dec 20) and answers
1. Every line must add meaning. "Amani practised 3 days this week" adds nothing. Say the implication: e.g. 3 days but only 3 rounds = slow progress; 12 days without practice = what it means.
2. Subjects: all in ONE block so they stop floating (his answer: option a). Show the 2-3 that need attention + "All N subjects" (he OK'd; no carousel).
3. Not only dots and bars: use other, more creative components.
4. The sentence and the subjects read as one: separate them clearly.
5. "Maths · stuck · 1 of 2" box was unclear: replace it.
6. Together time: any time in 15-minute steps (3:30, 4:15, 5:30), not 4 fixed options.
7. See the whole screen at once (done in prototype).
8. DECIDED (Stiano, Dec 20): slow pace is said as plain pace on the home (e.g. "about half the pace a grade needs"); the "nearly 3 school years" projection sits behind a tap.

## Facts (checked)
- Approved avatar row: big ringed current child, other child beside it, names under, J far right (parent-experience/shots/j1-home.png).
- Round = 5 questions (useLessonPlayer.ts:104). Planned Maths lessons G7 134 / G8 94 / G9 105 (nodes.json). Mastery levels and gaps: backend/config/mastery.js:13-24. Parent report has practiceDays only; answers store round_number (rounds/week is a not-yet-built read-only addition, in decisions-to-answer.md).
- Pace: about 8 rounds/week (36 min) per grade of Maths over 36 school weeks; 2 rounds a day on 4 days. Minutes are estimates.

## Research already done (use, don't redo)
- NN/g dashboards: length/position read fastest; colour secondary; no rings/gauges.
- NN/g inverted pyramid: conclusion first, then detail.
- Strava weekly Relative Effort: the week drawn against a shaded "suggested range" band, with plain text for within/below/above. Good model for pace vs target (not just a bar: a range).
- Apple Fitness: one locked top card = where to start. Oura: scores then one daily highlight. Khan: one icon per level everywhere; 2+ skills a week guideline. Duolingo core tabs: whitespace over containers, few type styles.

## Next steps
1. Plan (text, to coordinator first): what each element becomes ("today X, becomes Y, because Z"), what the eye sees 1st/2nd/3rd, the new components (not dots/bars only), copy options for the implication sentence.
2. Build into the same artifact (or a new variation in it), test at 390x844 and 360x800, coordinator check, then Stiano.
