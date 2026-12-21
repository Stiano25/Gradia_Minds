# Parent home and the screens after it: plan v2 (2026-12-19)

Starts from the target and the data, not from the old screens. Old code and screenshots are not the starting point (they were the cause of the restyle).

## 1. Target (rule 56)
- **Who:** a parent who is tired, not tech-savvy, opens the app for a minute, often from a WhatsApp link, and no teacher is there to explain.
- **Job:** in one screen, tell them how their child is doing in a subject, where exactly the child gets stuck, and the one thing they can do. Then, one tap deeper, show the evidence: the steps and how they change over time.
- **Why now:** the child is mid-topic; help is most useful while the step is still being learned.
- **Success:** after 30 seconds the parent can retell it in one sentence ("Amani can share by ratio; in fractions Amani adds before multiplying, and I'll ask about it on Saturday"). No scrolling needed on the home. At most 2 levels deep.

## 2. Research behind it (researched, with sources)
- **Parents want error detail, not meters.** A Dec 2026 study of family-facing maths analytics: Borchers, Yan, Peng, Lawrence and Aleven, "Family-Facing Learning Analytics in AI-Supported Math Homework". One caregiver asked for "a section showing which questions they got wrong and where they need help"; "a percentage or mastery bar was less useful to caregivers" when not tied to a curricular target; "six caregivers preferred direct, content-focused recommendations"; one called motivational wording filler. (arxiv.org/pdf/2612.14109, quotes checked)
- **Two levels at most.** NN/g: "designs that go beyond 2 disclosure levels typically have low usability"; show the most important things up front. (nngroup.com/alertbox/progressive-disclosure.html)
- **One answer, then its contributors.** Oura: one readiness score, then the contributors "pulling your score one way or another". Borrowed principle: one plain verdict, then the parts behind it. (ouraring.com/blog/readiness-score)
- Kept from v1: praise first, then specific help on the same screen (HFRP 2010; Kraft and Rogers 2015).
- **Data we really store (checked in code, learner_node_answers):** for every answer, the failing step, the mistake, the answer typed, the attempt number, the hint used, and the date and time. Every lesson has named steps (e.g. FRAC-8.03: mixed numbers to improper fractions, brackets first, then × or ÷, then + or −, simplify). So a time-lapse of the steps where the child slips is real, not invented.
- Inferred (my reasoning, not researched): a syllabus line in KICD order works as the "grade reference" parents ask for, since we can't claim class rank.

## 3. Component audit: today it's X, it becomes Y, because Z
| Component | Today | Becomes | Because |
|---|---|---|---|
| Avatar row and J | approved | kept | Stiano approved it |
| Together row and picker | approved | kept, pinned | Stiano approved it |
| Headline | heading plus a two-part sentence | one "retell line" a parent could say aloud | the success test is retelling it |
| Progress | card fan, "2 lessons learned", "2 of 9" meters | where the child is on the Grade 8 syllabus (journey 2) or what changed (journey 3) | meters and counts gave parents little guidance (study) |
| Struggle | one mistake drawn | the lesson's real steps, with where the slips are and how they move over time | parents asked for the steps that went wrong (study); we store the failing step |
| Help | text link "How to help with this" | one question the parent can ask, using the child's real problem ("Ask Amani: what do you do first in ½ + ⅓ × 3?"), with the answer for the parent hidden behind a tap | direct, content-focused guidance beat motivational lines (study) |
| Effort | two tiles: last practised, 3 of 4 days | one small line under the name | activity counts help parents least (study); kept, but quiet |
| Lists of lessons | 9-row lists | gone; replaced by a map or a step ladder | long formats; nobody scrolls |
| Navigation | slide to a new page, lists inside lists | the tapped thing grows into its own screen (shared-element, container transform, 300 ms), swipe down or back to return; max 2 levels | keeps the parent's place; NN/g two levels |
| Buttons | mixed text links and pills | one green main action per screen (ink text), secondary as outline; press scale .97 | Emil: press feedback; rule 8 colour meaning |
| More subjects | stacked subject tiles | a subject switch under the name (Maths now; others appear as they go live) | grows without scrolling |

## 4. Three journeys, each a different idea (home, then one level deeper)
**J1 Step ladder (the struggle is the hero).**
Home: retell line; then the lesson Amani is on, drawn as its real steps from top to bottom like a ladder. Steps Amani does right glow green; the step that slips is yellow with the real wrong answer beside it ("adds first: 5/6 × 3"). Praise sits in the retell line's first half ("Amani can share by ratio"), so there is no separate going-well row. The parent question is one pill ("Ask Amani one question") that opens it.
Fits 360x640: status 24 + avatar row 90 + retell line 2 lines 60 + lesson title 30 + 5 steps x 36 = 180 + question pill 52 + pinned Together 70 = 506, leaving about 130 px of air.
Level 2 (tap the ladder): the time-lapse. A scrubber across the days of practice; as you drag, the slip marks on each step appear and clear in the order they really happened, with the typed answer at each point. The parent watches the yellow move down and clear.

**J2 Syllabus line (where the child is in Grade 8).**
Home: retell line; then the Grade 8 Maths syllabus as one line of stops in KICD order, grouped by topic (like a transport map). Learned stops are filled green, the stop being worked on is yellow and gently marked (the one moving thing), stops ahead are hollow. Parents see in one picture how far along Amani is and where the stuck point is.
Level 2 (tap a stop): that lesson's screen: what's right, the step that slips with the real answer, and the question for the parent. Swipe left and right to move between stops.

**J3 Then and now (proof of change).**
Home: retell line; then two real answers side by side for the same kind of question: an earlier one (wrong, at the slipping step) and the latest one (right or still slipping), with their dates. It answers "is it getting better?" with evidence, not a score. Below: the one question for the parent.
Level 2 (tap): the answer history as a short replay, answer by answer, each tagged with its step, so the parent can see the moment it clicked.

My pick: J1 for the home, with J3's "then and now" as its level 2, because the steps are what parents asked for and the change over time is what makes it memorable. J2 is a real alternative if Stiano wants the grade reference first.

## 5. Not in this round
- Wrapped is parked (Stiano).
- Sample data must be labelled: Amani's dated answers will be built from real questions in the pools (FRAC-8.02/8.03), with sample dates.

## 6. Next
Coordinator checks this against rules 45, 63, 68 and 69 to 73. Then Stiano okays the target, the audit and a journey. Only then do rough renders start (2 to 3 per journey, phone first, from scratch, not from the old code).
