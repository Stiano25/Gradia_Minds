# Round done and the parent experience: plan v1 (brainstorm, 2026-12-18)

Thread: "Rethink round done and the parent experience". Nothing drawn yet. This is the text for agreement before drawing (rules 14, 45, 56).
Labels: CHECKED = read in code or source; RESEARCH = outside source; GUESS = no data yet (pilot paused).

## What top professionals would do here that we haven't asked for
- **Game and experience designers:** treat the tough round as the most important ending, not the strong one. People judge an experience by its peak and its end (peak-end rule, NN/g: https://www.nngroup.com/articles/peak-end-rule/). A shaming end colours the whole lesson. RESEARCH.
- **Motion designers:** emotion comes from a change of scene, timing and sound, not from a new layout. Duolingo moved from "Duo holding number balloons" to Duo transforming, because the first "wasn't celebratory enough", and did several rough timing passes (https://blog.duolingo.com/streak-milestone-design-animation). We have no sound or haptics today (CHECKED: Celebrations.tsx, CSS only).
- **Education researchers:** the parent's job is talking with the child about school, not checking work (Hill and Tyson 2009); guidance plus a message works, a message alone doesn't (Botswana). So "one small thing" must be something they do together, with a briefing. RESEARCH (summaries).
- **Senior engineers:** a parent home is useless if nobody opens it. Today nothing reminds a parent (no push, SMS, WhatsApp or job; CHECKED). The entry point has to be designed with the home.
- **Adolescent psychologists:** at 12 to 15 the child wants to lead. In together time the child is the expert and the parent the learner (matches Stiano's memory of studying with his mum). GUESS backed by self-determination theory, not yet sourced.

## Facts checked in the code
- Round end knows: score, one mark per question (right, close, miss, first try), the index of the first failed step. It does not know step titles, earlier rounds, or the mastery change; the server returns only {saved} (useLessonPlayer.ts:60-94; LessonPlayer.tsx:288-294; roundCheckinController.js:23-26).
- Tiers: 4-5 strong, 3 good, 0-2 tough (Celebrations.tsx:98-101).
- Parent login lands on the learner picker "Who's learning?"; a small "Parent area" chip asks a PIN, then /parent (LoginParent.tsx:34; ProfilePicker.tsx:317-322, 147-148).
- Parent nav: Dashboard, Child performance, Recommendations, Settings (Shell.tsx:31-35). Dashboard stacks every child; the other two pages have a child picker only when there are 2+ children. Max 6 children (subscriptionGate.js:4).
- Subjects: the parent side hardcodes 'Mathematics' (parentDashboardService.js:175); the report groups by family, not subject. No G7-9 subject other than maths exists.
- One small thing: built from the first stuck lesson, else needs refresh, else latest; "We did it" / "Not yet" saved per parent, child and week. The child is never told (parentWeeklyReportService.js:441-474).

## Targets (rule 56)
1. **Round done** (agreed earlier, emotion added): learner 12-15, right after 5 questions. Job: feel that the round is finished, feel something that fits the result (pride for strong, momentum for good, steadiness and no shame for tough), and take one next move. Success: they tap the next move instead of leaving (leaving isn't logged yet: build item). Data: none real. GUESS that emotion raises the next-move rate.
2. **Parent home** (new): a parent with 1 to 6 children, on a phone, often shared with the child. Job: in a few seconds see which child practised and which needs them, then open one child. Success: the parent reaches a child's one thing in two taps or fewer. Data: none real.
3. **Together time** (new, replaces the "one small thing" card): parent and child, about 5 minutes, once a week. Job: the child explains one idea to the parent. Success: "We did it" tapped (already saved) and the child sees it. Evidence: RESEARCH above.

## Conversion ideas: today it's X, it becomes Y, because Z
1. **Round done.** Today it's a results screen on the same navy stage as the questions (heading, line, two buttons). It becomes a scene change: the lesson stage leaves and a full-screen moment plays in two beats (beat 1, the feeling, about 1.5 s, no buttons, tap to skip; beat 2, the one next move). Because a screen that looks like a question can't feel like an ending.
2. **Tough round.** Today it's a verdict ("Let's look again") with "Show me again" that reloads the page. It becomes the calm start of the help: the step that slipped is already open on screen, and the button carries on into it. Because an end that feels like failure colours the whole lesson (peak-end), and the help is what the learner needs next anyway.
3. **Good round.** Today it's "Step N needs one more go" plus a button. It becomes momentum: the four parts they got light up and the gap is shown as the one piece left. Because 3 of 5 is progress, not a warning.
4. **Sound and touch.** Today there are none. It becomes one short sound and a phone buzz on the strong and earned moments only, silent on tough. Because emotion lives in timing and sound as much as in pictures. (Build item; respects the phone's silent mode.)
5. **Parent entry.** Today the parent logs in and lands on the children's "Who's learning?" picker and must find a small chip. It becomes a parent home that opens first on the parent's own phone, with the children on top as avatars whose ring fills with the week's practice days (goal 4). Because the parent's first question is "how are my children doing", and a ring is read in a glance, like WhatsApp status. (Touches login routing: critical, needs Stiano's OK before any build.)
6. **Choosing a child.** Today children are stacked on one long page, and two other pages each have their own picker. It becomes one row of avatars at the top of every parent screen; tap one and everything below is that child. Because a parent with three children shouldn't scroll past two reports to find the third. (Matches decision 17.)
7. **Four parent tabs.** Today it's Dashboard, Child performance, Recommendations, Settings, repeating each other. It becomes one child page in layers: this week, then topics, then detail on tap. Bottom bar: Home, Together, Settings. Because the same child data shouldn't live in three places. (Extends decision 15.)
8. **Subjects.** Today the parent side says only Mathematics. It becomes a subject layer inside each child page that appears only when a second subject is live, the same way the child picker appears only with a second child. Because the structure must hold more subjects without promising any that aren't live (rule 21).
9. **One small thing.** Today it's a text card with "We did it" / "Not yet", and the child never knows. It becomes Together time: (a) a 1-minute private briefing for the parent (the idea as one picture, two questions to ask, answers behind a tap); (b) pass the phone: the child teaches, the parent answers, and the child can be right when the parent is wrong; (c) the child gets a note on their own card ("Taught Mum ratios"). Because a message alone doesn't change what parents do; guidance and a shared moment does, and the child should know the parent showed up. (Build items: child-side note; reminders need a sender that doesn't exist.)

## How I'll draw (after agreement)
- Rough phone visuals with numbered pointers on the image; each pointer = the decision, why, why it matters. Arrows checked to point at their target.
- Round done, 3 genuinely different concepts, each drawn for strong, good, tough, step back and earned:
  - A "Lights on": emotion through light and material. The dark stage gives way to light; how much light fits the result; tough is a calm lamp on the one step.
  - B "The bar comes home": the 5-segment bar the learner watched all round drops down and becomes the hero, its pieces becoming the lesson's card.
  - C "You close it": the learner ends the round with one press-and-hold that seals the round (sound and buzz), then the next move.
- Parent side, 2 concepts: P1 avatar rings plus a child page in layers; P2 a family week (all children on one week view, tap a child to open). Plus the Together time flow (briefing, pass the phone, the child's note).
- Grading table against Keiki, Run dude, Emil's ui-research and Leon's taste-skill.

## Open for Stiano
- Agree the three targets and the nine conversions (or cut any).
- Item 5 changes where the parent lands after login (critical area): drawing only, no build without his OK.
