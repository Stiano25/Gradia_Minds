# Learner Path, Recommender, Mastery and Parent Report Specification (Grades 7-9 Maths)

Date: 29 Nov 2026. Design owner: Stiano. Builder: the developer assigned by Stiano.
Agreed with Stiano item by item. Where something is marked "Stiano to confirm", ask him before building it.

## 0. Context you need first

Gradia Minds is an adaptive learning platform for Kenyan learners. The current focus is Grades 7-9 Maths (CBC/KICD curriculum). Pilot learners are teens with parent accounts.

Words used in this spec:
- **Concept brain**: the store of all learning nodes, grouped by family, ordered by level, with prerequisite links between nodes (hard or soft). It is in PR 42 (`backend/concept-brain`). Everything new in this spec links to concept-brain node IDs, NOT to the old `lessons` table.
- **Node / lesson**: one skill. Each node has one lesson in the new player.
- **Family**: one staircase for one concept across grades (e.g. Fractions, Ratio, Powers and roots). About 29 families for Grades 7-9.
- **Level**: a node's grade and its order inside its family. Ladders go down to Grade 1 for prerequisites.
- **Mistake map**: per node, common wrong answers, each pointing to the earlier node that the mistake reveals.
- **Round**: one sitting of about 5 practice questions.
- **Band**: question difficulty: easy, standard, exam-style.
- **Plain / word question**: tag on each question. "Words to equation" is tracked as its own skill.
- **Probe**: an easy grade-level question from a family with little data; no penalty in the visible score.

Lesson flow (already built in the new player, Stiano's area):
1. I do: 1-2 worked examples, step by step.
2. You do (check): one typed question. Right with no help -> skip to step 4. Wrong -> the mistake shows which step failed.
3. We do: 2-3 guided questions aimed at the failed step.
4. You do: practice rounds of ~5 questions. The number of rounds is set by mastery (BKT), not fixed.
Mixing inside rounds: first round of a new node is all that node. From round 2: 3 node + 1 review + 1 probe; later the probe slot becomes a second review.

What exists today (on main):
- `backend/learner/services/nextTaskService.js` serves Grade 4 and up from the old DB `lessons` table. Grades 1-3 use `backend/engine/rules/path.js`.
- `frontend/src/pages/learner/Dashboard.tsx` lines ~48-56 choose between them by grade.
- `LearnPath.tsx` shows only one step. The `/lesson-choices` endpoint has no caller.
- The new player saves progress in localStorage only.
- Old tables `skill_attempts`, `skill_mastery`, `learner_profiles`, `adaptive_modality_signal_log` are tied to the old `lessons` table. Leave them alone (Grades 1-3 still use them). Do not build on `preferred_modality`; we do not label learners by "learning style".

Rules for all of this work:
- Do not change auth, payments, parent-child links or existing production data.
- New database tables are approved in principle. Show Stiano the exact schema before running any migration.
- The dashboard card UI is Stiano's. You provide the data it needs (section 3).

## 1. The recommender (next-lesson picker)

The /learner dashboard shows ONE recommended lesson, chosen automatically. Learners can still open any lesson in the Learn area.

Pilot start: every pilot learner starts at the first lesson of their grade. This gives a common starting point and lets us test the recommender fairly.

Each time the dashboard asks, the picker returns the first rule that fits:
1. **Continue**: a lesson started but not finished.
2. **Fix a gap**: the learner got stuck on a lesson (about 10-12 node answers without reaching Learned, or 3 misses in a row). Recommend the earlier node their mistakes point to (mistake map + hard prerequisites). Plain vs word tags decide: right on plain but wrong on word questions -> "words to equation", not down the topic ladder. Once the gap node is Learned, return to the stuck lesson.
3. **Refresh**: a lesson in "Needs refresh" (section 2).
4. **Next new lesson**: the next lesson of their grade that is not yet Learned, in SCHOOL ORDER (the order schools teach topics each term), not one family at a time. Inside a family, ladder order always applies.
Everyday review happens inside practice rounds (review slot), never as separate recommended lessons.

Why school order: the app practises what the class does that week (homework and class tests, visible value for parents); families mix over weeks (spaced practice helps memory); KICD order already places most cross-family prerequisites. The gap rule catches the rest. Needs a school-order sequence field per node (to agree with Stiano where it comes from).

Level check: runs in the BACKGROUND ONLY in the pilot. Probe answers produce a saved guess of what the learner already knows, but the learner is NOT moved ahead. When they reach that lesson, compare the guess with how they actually do. Skipping ahead is switched on only after the guesses prove right often enough.

### What the app notices about a learner
ACTIVE in the pilot (these change what the app does):
1. What they know: mastery per lesson -> picks the next lesson.
2. Their mistakes: which wrong answer (mistake map) -> careless slip vs missing earlier skill.
3. Words or maths: plain right but word wrong -> "words to equation".
4. What helps them: which re-explanation worked for this concept (diagram, analogy, other method), and whether hints or guided steps helped -> show that kind first next time for that concept.

**RECORD NOW, ACT LATER** (save the data in the pilot; do NOT change app behaviour from it yet):
5. Speed: fast + wrong = rushing or guessing; slow + right = understands but not fluent. Also sudden jumps far above the learner's own history (possible outside help): record only, never accuse.
6. Focus: accuracy dropping late in a session.
7. Memory: review accuracy after days (later: per-learner check gaps).
8. Check-in answers (below).
9. Habits: when and how often they come, the screen where they give up.
10. Their choices: what they open themselves in the Learn area.

### Check-in questions (item 8, all three agreed)
Rule: only ask what can be checked against what the learner does. At most one tap per screen, about 3 per lesson.
- **How sure**: on the "You do" check question, after answering and before seeing the result: "How sure are you?" 1-3 stars. More stars earned when sure AND right; never lose stars. Sure + wrong = a wrong idea held firmly; unsure + right = shaky skill.
- **Which step lost them**: after the "I do" worked example and after a re-teach: "Tap the line that was hardest to follow" on the worked steps, or "All clear". Checked against where mistakes happen next.
- **Right level**: end of a practice round: "too easy / just right / too hard". Checked against score and speed.

## 2. Mastery tracking

BKT keeps a running estimate per learner per node of how likely it is they know it.
- Typed answers, so the guess rate is low.
- A correct answer after a hint counts as HALF evidence.

### Levels (spaced checks with growing gaps)
One sitting is never enough for mastery (someone could be helping), and mastery must go down when the learner forgets.

| Level | Reached when | Next check after |
|---|---|---|
| 1 Learned | passes the lesson in one sitting: estimate >= 95%, >= 5 practice answers, >= 1 standard or exam-style | 2 days |
| 2 Remembering | 1 later check right, no hint | about 1 week |
| 3 Holding | 2 more checks right, at least 1 week apart | 2-3 weeks |
| 4 Strong | 2 more checks right, spread over about a month | about 1 month |
| 5 Mastered | 1 more check right after a gap of a month or more (about 3 months after Learned) | keeps coming back every 2-3 months, gap growing |

- A "check" is ONE review question inside a normal round (review slot), never a whole lesson. Each check uses a different question, with varied wording.
- Wrong check (no hint): drop one level, next check in 2 days. 2 wrong in a row: "Needs refresh" (picker rule 3).
- Hinted correct check: counts half, does not move the level.
- Not practised for about 3 weeks: the estimate fades slightly and its checks come back sooner.
- Learned is enough to move on to new lessons; checks run in the background.
- When many checks are due, the review slot takes the most overdue first.
- All numbers are starting values to tune from pilot data. Keep them in one config, not spread through code.

### THE CHECK SCHEDULE IS SECRET
Learners must not see when or how checks happen: no dates, no schedule, no gap rules, and review questions look like any other question (never labelled "review" or "check"). Reasons: teens could game it (e.g. use AI when a check is due), it adds pressure, and it protects how the system works. Parents do not see the schedule either.
The server must NOT send check dates or schedule data to the learner app at all. Hiding it on screen is not enough, because a teen can read network traffic.

### What gets saved (new tables, linked to concept-brain node IDs)
1. **Every answer as its own record**: learner, node, question id, band, plain/word, typed answer, right/wrong, mistake-map hit, hint used, time taken, confidence stars, tapped line, round and position in session, session id, date/time, whether it was a node / review / probe question. Raw records are required because items 5-10 are studied later from them.
2. **One summary per learner per node**: BKT estimate, level (1-5 or Needs refresh), last seen, next check date (server only), which explanation worked, background level-check guess.
3. Parent actions and the learner cross-check (section 5).
Progress saves to the server. The device only holds answers while offline, then syncs.

Later (not in the pilot): a memory "half-life" model like Duolingo's (Settles & Meeder, 2016): per learner per node "chance they still know it today", with gaps tuned per lesson and per learner. It needs the raw answer records from the pilot.

## 3. Dashboard card (Stiano builds the UI)
Developer's part: the picker endpoint returns what the card needs: node id, lesson name, family, grade, reason (continue / fix gap / refresh / next new), progress (step x of y) and estimated minutes. Never schedule data. Exact fields to agree with Stiano.

## 4. Learn area chooser
- All lessons OPEN. If a lesson has a hard prerequisite not yet Learned, show a gentle warning: "This uses <lesson>, which you haven't done yet." with "Do that first" / "Start anyway". Record the choice (item 10).
- Own grade by default, with tabs "Earlier grades" and "Next grade". Today only Grades 7-9 exist: say so clearly. Grades come from the data (grades with published lessons), so new grades appear automatically with no code change.
- Grouped by family, families in school order, lessons in ladder order. The recommended lesson has a "Recommended" tag.
- Marks: no mark by default (no "New", no tick for Learned, since Learned is not proven). "Continue" only on a lesson started and not finished. A badge when a lesson is Mastered. A downloadable certificate when a whole family is mastered (e.g. "Fractions, Grade 7"). A grade accomplishment at the end of the school year.
- Learners never see the in-between levels or a "refresh" mark. Refreshes come quietly through the dashboard recommendation.

## 5. Parent report
Audience: many parents are not tech-savvy, may read little or struggle with numbers, and are tired after busy days. Few words, short sentences, no jargon (never "mastery estimate", "BKT", "node"). English and Kiswahili.

First screen: one block per child, headed with name and grade (parents may have 2+ children), in a fixed order.
1. **Status** covering every family the child worked on this week, naming the child. Status dot always paired with words (never colour alone). Gaps named, the rest grouped. Example: "Amina worked on Fractions and Ratio this week. Fractions: on track. Ratio: needs practice with equivalent ratios." With more than 2-3 families: "...and 2 more, all on track." Use the agreed confidence wording ("likely gap", "not enough data yet").
2. **Practice this week** against a target, e.g. "Practised 3 of 4 days."
3. **Parent action, HIGHLIGHTED.** We must measure how committed parents are, to test this feature.
   - One action per child per week, from the gap the app is working on, needing no maths knowledge. E.g. "Ask Amina to explain how she got one Ratio answer."
   - Buttons "We did it" / "Not yet". Record: shown, tapped, when.
   - Record now, act later: does the child's next practice improve after a parent action?

"See more": a detailed report the parent can share with teachers to get help. Per family and lesson: the 5 levels (Learned, Remembering, Holding, Strong, Mastered, Needs refresh), gaps with confidence, which explanation helped, practice habits, badges and certificates, in plain words. The parent chooses to share; only the child's first name and grade appear on it.

Never shown to parents: the check schedule, comparisons with other children, raw scores or percentages.
Weekly SMS: agreed for LATER, not now (cost per message, needs an SMS provider).

## 6. Not yet decided (Stiano to confirm before building)
- Order of children on the parent screen (proposed: oldest first).
- Weekly practice target (proposed: 4 days).
- Learner cross-check of parent action: once a week ask the learner "Did someone at home ask you to explain your work?" (yes/no). Proposed, not confirmed.
- Share format for teachers (proposed: downloadable PDF, works offline and can be printed).
- Read-aloud for parents: not decided.
- Where the school-order sequence per node comes from.
- Exact table schema (show Stiano before any migration) and the exact dashboard card fields.
- Old lesson link (old lesson links should open the new player): not discussed yet.

Parked: tidy up the database (old + new tables) later.
