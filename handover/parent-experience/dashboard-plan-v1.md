# Parent dashboard and Wrapped: plan v1 (2026-12-19)

For the coordinator before anything is drawn. Source of Stiano's asks: handover/handoff-parent-dashboard-2026-12-19.md.

## What top professionals would add that Stiano hasn't asked for
- Education researchers: the help message must be specific and actionable, not just present (Kraft and Rogers below). A vague "needs help" does nothing.
- Kenyan teachers: parents already read CBC report cards in four levels (Exceeding, Meeting, Approaching, Below Expectations; KNEC, The Star 15 Dec 2025). We should NOT print those labels: we are not the examiner, and it would set us against school (rule 18). We use plain words instead.
- Child-privacy people: a shareable Wrapped card carries a child's results. The share card defaults to first name and avatar only (no school, no surname, no weak spots). Kenya's Data Protection Act treats children's data as needing parent consent; the parent is the one sharing, so the parent chooses. (Format point only, not content.)

## Research answers
1. "Who worries weekly?" Stiano is right. Gallup and Learning Heroes (2023) frame the parent question as "How is my child doing in school?"; 9 in 10 parents believe their child is at or above grade level while under half are, because they lean on report cards. So the home answers "Is my child okay in maths, and which topic is hard?" overall. The week only appears as one small effort fact.
   Sources: gallup.com/analytics/513881/parents-perspectives-on-grades.aspx
2. Praise first or help first? Evidence supports Stiano's order, with one condition.
   - Harvard Family Research Project's conference tip sheet (2010): "Starting with the positive, let families know about their child's ability level", and parents "need to hear about their strengths as well as their challenges".
   - Kraft and Rogers (Harvard, 2015 field experiment): one-sentence weekly teacher messages cut the share of students failing to earn credit by 41%, and messages about what the student could improve had the largest effect, more than messages about what was going well.
   - So: praise first, then the help, inside the same top tile and on the first screen. The help names the real topic and the real mistake. Help pushed down the page would lose the part that actually moves parents.
   Sources: education.ne.gov (HFRP tip sheet PDF), hks.harvard.edu (Kraft and Rogers), thejournal.com 2015-06-05.
3. Why Wrapped works (rule 67): it is about the person, not the app (identity); data told as a story, one fact per screen, so it is easy to take in; playful labels people want to show; a share card made for social (sharing is the marketing); a fixed yearly moment people wait for; belonging plus "this is uniquely me" (Brewer's optimal distinctiveness, Fortune 3 Dec 2025; uxdesign.cc). For us the "person" is the child and the "teacher" voice walks the parent through. Stiano owns the content; I design only the format.

## Home (bento), what the eye sees 1st, 2nd, 3rd
Kept exactly: avatar row with J, the Together row pinned at the bottom, the Together picker screen and "Set Saturday, 4 pm". Removed: Listen, day balls, the period switch (the month and term go to Wrapped).
1st: the summary tile, full width, the biggest thing. Heading in plain words: "Amani in Maths". Then, in order:
   - Going well: "Ratio is going well. 2 lessons learned." with the 2 earned card minis (real cards, the visual carries it, rule 2).
   - Needs a hand: "Fractions with brackets. Amani works left to right, so ½ + ⅓ × 3 becomes 5⁄6 × 3." The real mistake (mistake-seeds.json, FRAC-8.02) drawn as the maths, with a Shantell note "Multiply first" and an arrow pointing at the × (rules 41, 51).
2nd: two half tiles side by side: "3 of 4 days" practised this week (a number, not balls), and topics moving "2 of 9 Ratio lessons" as a meter.
3rd: the subject tiles (Maths now; room for more subjects as tiles of the same size, so 4 subjects still fit without a long list).
Month end: one tile "November with Amani" with a Play button opens the Wrapped. Only appears when there is a month to show.
Together feedback (WhatsApp asks nothing): after the set time passes, the pinned Together row asks in the app "Did Saturday, 4 pm happen?" with Yes and "Not this time", then one tap for what got in the way.

## The two detail options (both drawn, Stiano taps and picks)
- A, all on the home: under the summary, every topic is a tile that lists its lessons with their stage (Learned, Remembering, Holding, Strong, Mastered, Needs a refresh), slips in plain words (signs, rounding), and what to work on. One long scroll.
- B, summary plus a subject page: the home stays short; tapping Maths slides in a subject page: topics first (meter per topic), tap a topic for its lessons, each with its stage, what's right, what slipped and the one thing to practise.
- My pick: B. It answers the parent's question in one screen and grows to many subjects without a long scroll (Stiano's earlier correction). A is drawn honestly so he can compare.

## Wrapped (month and term)
Full-screen story slides with the dark stage, segment bar at the top, tap right for next and left for back, hold to pause. Lesson content performs (rules 61, 62): e.g. the Ratio cards fly in and stack, the bracket gets drawn around the fraction. Last slide is a share card at 9:16 for WhatsApp Status and other stories, with "Share" and "Save". Slide words are placeholders marked "content: Stiano's", only to show the format.

## Grading each component (Emil ui-research, Leon taste-skill, dataviz skill)
- Summary tile: taste "pair answers with evidence" (sentence = answer, drawn mistake = evidence). No motion; Emil: a weekly-visited screen gets little animation.
- Effort and topic tiles: dataviz "stat tile" and "meter" (value plus label at reading size, no gauge or donut). Tabular numbers (Emil cheatsheet).
- Tile press: scale .97 for 100 ms; subject page slides from the right, 260 ms, iOS drawer curve cubic-bezier(.32,.72,0,1) (Emil).
- Wrapped: rare and celebratory, so delight is allowed (Emil frequency table; rules 3 and 27 exceptions). Interruptible CSS transitions, reduced motion jumps to the end state.
- Taste skill says skip eyebrows and uppercase labels: I drop the small caps labels in new tiles, but keep "TOGETHER TIME" on the approved row unless Stiano says otherwise.
- skills.sh: checked dashboard skills (McKinsey vizro dashboard-design and others); nothing beyond the dataviz skill's tile rules was useful.

## Data honesty
Real: Amani 3 of 4 days, Ratio on track, Fractions likely gap, the FRAC-8.02 mistake, 9 Ratio and 3 Fractions lessons in Grade 8, the 7 stage names, slips sign and rounding. Sample (labelled beside the phone): which 2 Ratio lessons the cards are, per-lesson stages, the November numbers in Wrapped. Build items: per-lesson detail in the API, the in-app Together question, the Wrapped generator.

## Open question for the coordinator
- OK to keep the Together row pinned rather than making it a bento tile? I keep it pinned (approved, rule 26).
