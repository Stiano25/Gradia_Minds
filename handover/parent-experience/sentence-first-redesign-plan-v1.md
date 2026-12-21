# Sentence-first parent home: redesign plan v1 (Dec 20, for the coordinator)

Source: Stiano's Dec 20 points (attached to this thread), rules 78-81, handoff-parent-home-redesign-2026-12-20.md, practice-pace-calc-2026-12-20.md.
I looked at the current V1 render myself (390x844, both states) before writing this.

## Reading (settled Dec 20 via coordinator): one block only, no topic path inside each subject.
## Earlier reading (superseded)
"Bundle the subjects so it seems as one, like a unit, so they know I'm moving from here to here to here": two parts. (a) All subjects sit in ONE block (Stiano answered this). (b) Each subject shows where the child is on its own path of topics (done, here now, next), not a count. If Stiano meant only (a), drop the path and keep one line per subject.

## What the eye sees 1st, 2nd, 3rd, 4th
1. The sentence: what this week means for the child (implication, not a count).
2. The pace track: how far this week's rounds got against what a grade needs.
3. The subjects block: where the child is in each subject, the stuck spot in yellow.
4. The green button: sit together, on the stuck lesson.

## Today X, becomes Y, because Z
1. Avatar row: kept as approved.
2. Sentence. Today: "Amani practised 3 days this week. 4 lessons could use your help." (a count, Stiano: "what is it adding?"). Becomes: one big line with the implication + one small line with the fact behind it. Because: NN/g inverted pyramid and the Adobe CHI 2025 study (people's summaries add the meaning and choose number precision with care; machine ones list numbers).
   Copy options (Maths only, real target 8 rounds/week from the pace calc):
   - Slow (3 days, 3 rounds): A "Amani is moving slower than Grade 7 needs." / small: "3 rounds this week. About 8 a week finishes the year's Maths on time."  B "At this pace Grade 7 Maths won't finish this year." / small same. Pick A (B = projection; goes behind a tap). Stiano confirmed Dec 20: plain pace on home, years projection behind a tap.
   - No practice 12 days: "12 days away. Amani's reviews are waiting." / small: "Lessons Amani learned need a check to stay learned. One short round starts them." Checked: checks are due at 2 and 7 days (mastery.js levels), a wrong check drops a level (masteryLogic.js:241), fading only starts at 21 days (mastery.js fade). So we must NOT say "forgetting" or "slipping" at 12 days; "waiting" is true.
   - On pace (8+ rounds): "Amani is on pace for Grade 7." / small: "9 rounds this week. 8 keeps the year on time."
3. Week dots. Today: 7 dots for days (Stiano: why only dots and bars; days add nothing). Becomes: a pace track. A short road across the screen; the child's avatar stands where this week's rounds reached (3 of 8); a shaded stretch shows where they should be by today; a small flag at 8. Tap opens "what this pace means" (rounds, minutes, the years projection). Because: position on a common scale is read fastest (NN/g), the shaded "should be here" range is Strava's weekly range idea, and the avatar makes it the child, not a metric.
4. Sentence and subjects read as one. Becomes: two planes. The sentence and pace track sit on the dark background (this week); the subjects sit in one raised tray with its own material (lit top edge, soft shadow, slightly lighter ink) and a small label "Where Amani is". Because: a different surface separates far more clearly than a gap, and it is the one-block Stiano chose.
5. Subject rows with bars. Becomes: inside the tray, the 2-3 subjects that need attention first, then "All 4 subjects" (Stiano OK'd). Each row: subject name, a thin strip tinted by our mastery levels (Learned to Mastered, Needs help in yellow), and one line saying what it means ("Stuck on Order of steps"). No topic path (Stiano: one block only). Because: Duolingo groups lessons into units so the learner sees the path (blog.duolingo.com/new-duolingo-home-screen-design); rule 78 says levels from our mastery system, not counts.
6. "Maths · stuck · 1 of 2" suggestion box. Becomes: removed. The stuck lesson already shows in the Maths row (rule 1). Its job, telling the parent what to do, moves onto the button: "Sit with Amani on Order of steps" with "Pick a time" under it. Praise ("Sharing an amount is mastered") appears as the small line under the sentence only in a week with nothing to fix.
7. Together time. Today: 7 days + 4 fixed times (9 am, 2 pm, 4 pm, 7 pm). Becomes: days row kept, times as a scroll wheel (hour, minutes in 00/15/30/45, am/pm), the same wheel parents know from the phone's alarm, inline on the screen. Starts at the time the child usually practises. Because: Stiano asked for 3:30, 4:15, 5:30; Material 3 Expressive (Nov 2026) added the scroll picker for inline use; a dial is harder for non-tech users.
8. One screen, no scroll at 390x844 and 360x800 (checked with the fit script).

## Data and honest limits
- Rounds per week is not in the parent report yet (answers store round_number, read-only addition, already in decisions-to-answer.md).
- The 8-rounds target is Maths only. Other subjects have no target yet, so the pace track counts Maths rounds and says "Maths" until they do.
- Sample: counts and other subjects; real: Maths topic names, Order of steps lesson, mastery level names, the pace numbers.

## Open (for decisions-to-answer.md)
- Pace on home with several subjects: Maths only now, or one track per subject later? Our pick: one track, the subject furthest behind.
