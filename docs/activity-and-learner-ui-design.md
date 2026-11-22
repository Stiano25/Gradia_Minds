# EduVibe: the 10-question activity and the lesson screen

Status: **draft for Stiano to approve.** Nothing here is built yet.
Written 19 Nov 2026. Scope: Grade 1 to 3 maths, the new Learn path (`/learner/learn`).

Part 1 is Stiano's design, written down as he gave it. Part 2 turns it into screens and rules. Part 3 is the plumbing (saving answers to BKT, removing the old lesson model). Part 4 lists what is still undecided. Part 5 is the build plan in small tasks for Sonnet.

---

## Part 1. Stiano's design (agreed)

**The activity**
1. One activity is 10 questions, the same for every child.
2. Each activity mixes a few kinds of question and changes the setting each time, never repeating the same objects (for example baskets, then a drawer, then a shelf).
3. A new idea starts on a blank page. Real everyday places (a kitchen, a clothes line, sorting pens) come later, as variety. Not every activity happens in a real place.
4. Places are everyday life in general, not strictly Kenyan and not strictly Western, with only the props the question needs (less distraction, fewer data bundles).
5. Each new kind of question goes demo, then "we do", then "you do". The demo or "we do" comes back only for the kind the child is struggling with.
6. Difficulty goes up or down with how the child is doing.
7. The child finishes all 10 questions. Corrections come after, showing the same items, displayed the same way they were asked.
8. Questions come back the next day, the next week and the next month to test real understanding. A review can also come in the next lesson: one or two memory questions inside a different activity, not the whole activity again.
9. Children can play for as long as they want; brain breaks keep it healthy. (Earlier idea of one activity a day dropped: no features families have not asked for.)
10. One picture "why" question per activity (3 pictures), replacing the text "Think why" card. A right "why" answer gets a double score.
11. Teach the child how to pick answers. For example, show when to choose "equal", and give "=" a word.

**Vibe**
12. Vibe comes to the centre only when asking something. Otherwise Vibe sits in a corner and never covers or celebrates over the content.
13. Wrong answer: Vibe shakes his head in his corner, and the object gently shakes and goes back.
14. Right answer: a small sparkle on the object, or a fun "Yay!" pop.
15. Vibe celebrates after question 4 and question 8, then at the final finish.
16. More Vibe states (such as thinking states) will be added later, in the mascot work.

**The screen**
17. "Alive" means every interaction responds, directs or gives feedback. Objects react on their own.
18. Progress: Duolingo-style bar, but something different and fun.
19. Wiggle time becomes a short instruction for the child: a mini game or activity that relaxes the brain.
20. Look: 2D, chunky and rounded, like Duolingo. Every object is brought up to the standard of the Grade 1 colour-sort ball and basket.
21. Animation is our own code only (CSS or GSAP on SVG). No Lottie, no Rive, no video. Data use stays average for cheap phones.
22. English only, no sound or voice for now. The lesson screen comes first.

---

## Part 2. How it works

### 2.1 What changes from today

| Today | New |
|---|---|
| An activity is a round of 3 questions. A step only finishes after 2 perfect rounds in a row, so a child can face 9 to 12 near-identical questions. | One activity of 10 questions, then a clear finish. |
| One kind of question per round, same objects every round. | A few kinds mixed in one activity, new objects and setting each time. |
| The demo replays whenever a round is not perfect. | Demo once per new kind. It comes back only for the kind the child struggles with. |
| Vibe jumps to the centre on every right or wrong answer (`ExerciseShell.tsx:182`). | Vibe centre only to ask. Reactions happen in the corner. |
| Wiggle time is a 4-second "Wiggle time!" screen after 2 activities. | A short relaxing mini activity with a clear instruction. |
| "Think why" is 3 long text options. | One picture "why" with 3 pictures. |
| Answers from the Learn path are never saved to BKT, so admin shows 0%. | Every answer is saved to BKT. |

### 2.2 The shape of one activity

The 10 questions are split into three short sections, with a celebration between them:

```
Section 1: Q1 Q2 Q3 Q4   -> Vibe celebrates
Section 2: Q5 Q6 Q7 Q8   -> Vibe celebrates
Section 3: Q9 Q10        -> picture "why" -> final finish -> corrections
```

- **Kinds of question.** Each step already has three "teaching ways" written down (`backend/engine/skillMap/waysGrade1.js`, and Grade 2 and 3 files). These are the natural "few kinds" for an activity. An activity uses 2 or 3 of them.
- **Order inside an activity.** A kind starts with its demo (not counted as a question), then a "we do" question, then "you do" questions. The first section stays on one kind while the child learns the idea, and new kinds come in from section 2. The why question comes after the child has done a kind alone.
- **Settings.** The first activity of a new step is on a blank page. Later activities of the same step move to everyday places and new objects: baskets, then a drawer, then a shelf. The same objects never repeat back to back.
- **Struggling.** If the child gets 2 "you do" questions of the same kind wrong in a row, the next question of that kind starts with the demo or a "we do" again. Other kinds carry on as normal.
- **Difficulty.** Each kind has a hard ladder (already in the ways data). A right answer on its own moves the next question of that kind one rung up. A wrong answer moves it one rung down.
- **No stopping early.** The child always reaches question 10. The old "3 misses in a row, step back" rule is checked after the activity ends, not in the middle of it.
- **Corrections.** After the finish, each wrong question is shown again exactly as it was first asked (same objects, same layout, same instruction), then the right answer is shown on it. Corrections are never scored.
- **Coming back.** Questions come back the next day, the next week and the next month. A review is one or two memory questions placed inside a later, different activity (for example the next lesson), not a repeat of the whole activity. See open question 4 for how many of the 10 slots they take.
- **No daily limit.** The child can play as many activities as they want. A brain break comes after two activities in a row (2.7).

### 2.3 Teaching how to pick answers

- The first time a kind with answer buttons appears, the demo shows **every** choice once, not only the right one. For more / fewer / same, Vibe's demo shows a case for each, including "the same".
- Every symbol button carries a word: "> more", "< less", "= the same". Today the place value compare tool shows bare symbols (`frontend/src/engine/tools/placeValue/CompareTool.tsx:29`).
- When a child picks the wrong button, the button they meant to press is not marked red. The object goes back and the right choice glows softly after a second wrong try.

### 2.4 The lesson screen

From top to bottom, on a phone held upright:

1. **Progress bar** across the top (2.6).
2. **Scene**: blank page or an everyday place, drawn simply, with only the props the question needs.
3. **Vibe** in the bottom-left corner, small. Vibe moves to the centre only to ask a question or start a demo, then goes back.
4. **Answer area**: the objects to drag or the buttons to tap. Tap targets at least 44px.
5. **One line of text** for the instruction, always visible, in short words.

**What makes it "alive"**
- Objects breathe: a slow, small bob or blink while waiting.
- Objects respond: they lift when touched, lean toward the place they can go, and the target opens up when an object comes near.
- If the child does nothing for about 6 seconds, the object to use gives a small nudge.
- Right: the object lands with the squash used by the basket today, and a small sparkle appears on that object. Sometimes, a short "Yay!" pop instead.
- Wrong: the object shakes gently and slides back. Vibe shakes his head in his corner. No red, no big face.

### 2.5 Vibe rules

| Moment | Where Vibe is | What Vibe does |
|---|---|---|
| Asking a question, starting a demo | Centre, briefly | Speech bubble with the question, then back to the corner |
| Demo, "we do", "you do" | Corner | Points or watches. Never over the objects |
| Right answer | Corner | Small nod. The sparkle is on the object, not Vibe |
| Wrong answer | Corner | Shakes his head |
| After Q4 and Q8 | Centre, short | Celebrates, then the next section starts |
| Final finish | Centre | Big celebration, then the next activity or a brain break |

These are the first states only. More Vibe states will be added later, for example thinking states, in the mascot work. The rules above (centre only to ask or celebrate, otherwise the corner, never over the content) apply to every new state too.

### 2.6 Progress bar

A simple progress bar that fills one step per answered question, with a small mark at 4 and 8 where Vibe celebrates. It shows that a question was answered, not whether it was right. Stiano will choose from HTML design mockups before it is built.

### 2.7 Brain break (was wiggle time)

**On hold: research first.** Stiano asked for research on how children learn and rest when using digital apps before anything here is decided. The ideas below are placeholders only, and task C7 waits for that research.

A short, relaxing mini activity with a clear instruction, no score and no wrong answers, about 20 to 30 seconds. Ideas:
- "Pop the bubbles": tap floating bubbles.
- "Hang the clothes": drag 3 clothes onto a line.
- "Stretch with Vibe": copy Vibe reaching up, then touching toes.
- "Breathe with the balloon": the balloon grows and shrinks slowly.

A brain break comes after two activities in a row. How long a child of 6 to 8 can concentrate (in minutes) is to be researched first, and may move this.

### 2.8 The picture "why" question

After the child gets a kind right on their own, Vibe asks "Why?" with 3 picture choices and very short labels (no sound for now). Example after sorting a red ball into the red basket: same colour (correct), size, shape. A wrong pick is never a failure: the right picture glows and the next part starts. A right pick gets a double score. It also gives a separate "knows why" score in the reports.

### 2.9 Look and motion

**One object standard**, taken from the ball and basket (`things/art.ts:284`, `tools/numberSense/art.tsx:118`, `tools/numberSense/BallSort.tsx`, `tools/numberSense/ballSortEngine.ts`):
- Chunky, rounded 2D shapes with a darker outline or rim.
- One white highlight and a curved shine line.
- A soft ground shadow ellipse that shrinks when the object lifts.
- Motion: lift on touch, arc when flying, squash and spring back on landing.

Today most other objects (things/art.ts, things/fluentArt.ts, tools/fractions/art.tsx, tools/placeValue/art.tsx) are flat drawings with no shadow and no motion.

**Animation**: our own code only. GSAP on SVG for movement (already used in `engine/motion/motions.ts`), CSS keyframes for small loops. `lottie-react` is in the app today and will be removed. Every animation respects "reduce motion" on the phone.

**Data budget**: scenes and objects are inline SVG, no photos, no video, no image downloads per question.

**One set of colours and fonts.** Three conflicting sets exist today: the generic theme in `globals.css` (purple #7C3AED, Fredoka), the brand block in `globals.css` (purple #5B3FA8, sun #F5A524, ink #1E1B2E, Outfit and Lexend), and an unused `tailwind.config.js` (indigo, Quicksand). Proposed: keep the brand block (it is the one recorded as a decision in the project notes) and retire the other two. See open question 3.

---

## Part 3. Plumbing

### 3.1 Every answer saved to BKT

**The gap today.** The Learn path posts one result per round to `POST /learner/path/round` (`LearnPath.tsx:234`). `submitRound` in `backend/learner/services/stepPathService.js:178` saves only `learner_step_state`. It never writes `skill_attempts` or `skill_mastery`. The admin report and parent dashboard read mastery from `skill_attempts` and `skill_mastery`, so the Learn path shows 0%.

**The fix.**
- The frontend sends one result per question, not one per round: kind (way), mode (demo, we do, you do, correction, review, why), correct, hinted, number of options, interaction type, time.
- The backend writes one `SkillAttempt` per question with `SkillAttempt.create` and updates mastery with `SkillMastery.upsertFromAttempt`, as the old path does (`adaptiveController.js:101` and `:117`).
- Phase mapping: "you do" and review questions are `main` (they count as evidence). "We do" is `guided`. Corrections are `retry`. BKT already skips guided and retry answers (`utils/bkt.js:30`). Demos are not saved.
- Skill key: there is no link between step ids (like `1C0`) and BKT's `learning_outcome_key`. Use `step:<stepId>` as the key, and show the step's `summary` as its name in reports.
- Why answers are also saved under their own key, `step:<stepId>:why`, so reports show a separate "knows why" score. A right "why" answer gets a double score: it counts as two right answers for the step (and double stars). A wrong "why" answer is not counted against the child.

### 3.2 Removing the old lesson model

- `LessonView.tsx` still mounts the old `AdaptiveQuizPanel` (`LessonView.tsx:13` and `:350`). Routes `/learner/lessons` and `/learner/lessons/:id` (`App.tsx:293`, `:301`) still lead there.
- Step 1 (safe, easy to undo): send children from those routes to `/learner/learn`, and remove the old lessons links from learner menus.
- Step 2: remove every part of the old model (learner and admin screens, backend endpoints and services), unless the new model needs it. What the new model keeps: `SkillAttempt` and `SkillMastery` with BKT, the shared attempt-saving code, and the admin and parent reports.

### 3.3 Coming back next day, week, month

Today the engine sets review gaps itself: about 1 day, growing by an "ease" factor, between 1 hour and 60 days (`backend/engine/rules/path.js:11-15`, `:126`, `:241-245`). Stiano's design is next day, next week, next month. Proposed: fixed checkpoints of 1, 7 and 30 days after a step finishes; a wrong review sends the step back to the 1-day checkpoint. See open question 4.

How a review appears (Stiano): one or two memory questions inside the next lesson or a later activity, which is itself different, rather than replaying the whole activity.

---

## Part 4. Answers and open questions

Answered by Stiano (19 Nov):
1. **Progress bar**: a simple bar. Stiano sees HTML designs first before approving.
2. **Brain break**: after two activities in a row. Research the average concentration span (in minutes) for ages 6 to 8 first, to confirm where it goes.
3. **Colours and fonts**: brand guidelines will be designed afresh. D1 waits for them.
5. **Daily limit**: none. Children play as long as they want, with brain breaks in place.
6. **"We do"**: it is one of the 10 (not scored as evidence).
8. **Ten questions**: 10 for every grade.

Still open (need a deeper discussion):
4. **Reviews inside the 10**: reviews are one or two memory questions inside a later activity. Still open: do they take some of the 10 slots, and fixed 1, 7, 30 day checkpoints or the engine's adaptive gaps? Depends on question 7.
7. **When is a step finished?** Stiano's direction: each step has defined objectives, and the step is finished when the child has completed all of its objectives. The objectives per step, and how activities sit inside a step, are still to be defined. B2 and B8 wait for this.

Words we use: a **step** is one small skill on the skill map (96 steps for Grade 1 to 3 Numbers). An **activity** is one sitting of 10 questions inside a step; a step takes several activities. A **question** is one item in an activity. "**Lesson**" was the old model (the old Lessons page) that is being removed.

---

## Part 5. Build plan (Sonnet-sized tasks)

Each task is one PR-sized change. Brief the implementer with "Read PROJECT_NOTES.md first" and the task text. Effort: medium unless marked low. Order is top to bottom; tasks in the same phase marked "parallel" can run side by side.

### Phase A: plumbing (do first, independent of the new design)

**A1. Save every Learn path answer to BKT (backend)**
- Goal: `POST /learner/path/round` accepts an optional `items` array (one entry per question) and writes one `SkillAttempt` per entry plus a mastery update, using key `step:<stepId>`.
- Files: `backend/learner/services/stepPathService.js` (`submitRound` l.178), `backend/learner/controllers/stepPathController.js` (l.71), `backend/models/SkillAttempt.js`, reuse `recordOneAttempt` from `backend/learner/controllers/adaptiveController.js:286` or move it to a shared service.
- Constraints: do not change `learner_step_state` logic or the round response shape. Old requests without `items` still work.
- Done: a new test in `backend/test/` posts a round with 3 items and checks 3 `skill_attempts` rows with the right phase; `cd backend && npm test` passes.

**A2. Send per-question results from the player (frontend)**
- Goal: `LearnPath.tsx` and the engine shell collect each question's result and send it as `items` in `postPathRound`.
- Files: `frontend/src/pages/learner/LearnPath.tsx` (l.234), `frontend/src/lib/api.ts` (l.648), `frontend/src/engine/templates/ExerciseShell.tsx`.
- Done: after playing one Learn round as a test child, the admin learner report shows a non-zero score for that step. Type check passes.

**A3. Show step skills by name in the admin and parent reports (low)**
- Goal: keys starting `step:` show the step `summary` (or `outcome`) as the skill name; `:why` keys show as "Knows why".
- Files: `backend/admin/services/learnerReportService.js`, `learnerReportMath.js`, `backend/parent/services/parentDashboardService.js`.
- Done: report shows "Find the one that is the same" instead of `step:1C0`.

**A4. Send children from the old lessons to the Learn path (low)**
- Goal: `/learner/lessons` and `/learner/lessons/:id` redirect to `/learner/learn` for learners; old lesson links removed from learner menus.
- Files: `frontend/src/App.tsx` (l.293, l.301), learner nav components.
- Constraints: admin pages untouched in this task (A5 removes the rest).
- Done: opening the old URLs lands on the Learn path; no learner menu links to them.

**A5. Remove every old lesson model**
- Goal: delete everything the old model uses that the new Learn path does not need: `LessonView.tsx`, `Lessons.tsx`, `AdaptiveQuizPanel.tsx`, the old adaptive quiz routes and `adaptiveQuizService.js`, the old lesson generator and its admin pages, and the old question bank refill.
- First: a researcher lists every old-model file and what still imports it, so nothing the new model uses is removed. Keep `SkillAttempt`, `SkillMastery`, BKT (`utils/bkt.js`), the attempt-saving code from A1, and the reports.
- Files: from the researcher list; `frontend/src/App.tsx`, `backend/learner/routes/index.js`, `backend/admin/routes/index.js`.
- Done: the old files are gone, no broken imports, `cd backend && npm test` and the frontend build pass, and the Learn path, admin report and parent dashboard still work.

### Phase B: the 10-question activity (engine)

**B1. Build a 10-question activity (backend)**
- Goal: `buildActivity` returns 10 items in 3 sections (4, 4, 2), mixing 2 or 3 of the step's ways, with demo before each new kind and one "we do" per kind. Turn on `ways` for Grade 1 steps.
- Files: `backend/engine/rules/activity.js` (`ITEMS_PER_ACTIVITY` l.21, `buildActivity` l.174, `chooseWay` l.157), `backend/engine/skillMap/index.js`, `waysGrade1.js`.
- Done: unit test builds an activity for 3 Grade 1 steps and checks 10 counted items, sections 4/4/2, at least 2 kinds, demo first for each kind, no two activities in a row with the same object set.

**B2. New finish and step-back rules (backend)**
- Goal: replace "2 clean rounds" with the rule agreed in open question 7; check step-back and park only after the activity ends.
- Files: `backend/engine/rules/path.js` (`CLEAN_ROUNDS_TO_FINISH` l.24, `isFinished` l.86, `needsShowMe` l.137), `stepPathService.js`.
- Done: tests cover finish, not finished, step back after a bad activity; existing tests updated, all pass.

**B3. Play 10 questions in the player (frontend)**
- Goal: the player runs all 10 items in one go with sections, sends results once at the end (A2 format), and never cuts the activity short.
- Files: `frontend/src/pages/learner/LearnPath.tsx`, `frontend/src/engine/templates/ExerciseShell.tsx`, `EngineLessonBlock.tsx`.
- Done: as a test child, one activity is exactly 10 questions then the finish screen.

**B4. Demo comes back only for the struggling kind**
- Goal: 2 wrong "you do" answers in a row on one kind insert a demo or "we do" before that kind's next question.
- Files: player state in `LearnPath.tsx` or a new `frontend/src/engine/core/activityFlow.ts`.
- Done: unit test of the flow function; in play, other kinds are not interrupted.

**B5. Difficulty up and down per kind**
- Goal: each kind steps one rung up its hard ladder after a correct solo answer and one rung down after a wrong one.
- Files: `backend/engine/skillMap/waysGrade1.js` (ladders), `activity.js` or the frontend flow from B4, depending on where items are generated.
- Done: unit test shows rungs moving as expected.

**B6. Settings and object rotation**
- Goal: first activity of a step uses the blank page; later activities rotate everyday settings and object sets, never repeating the last one.
- Files: `frontend/src/engine/things/`, scene registry (new `frontend/src/engine/scenes/`), `activity.js`.
- Done: three activities in a row for one step use three different object sets.

**B7. Corrections at the end**
- Goal: after the finish, show each wrong question again exactly as it was first asked (same objects, layout and instruction), then show the right answer on it. Saved as `retry`.
- Files: new `frontend/src/engine/templates/Corrections.tsx`, `LearnPath.tsx`.
- Done: a test activity with 2 wrong answers shows exactly those 2, laid out as they were asked.

**B8. Reviews next day, week, month**
- Goal: due reviews appear as one or two memory questions inside the next activity (the next lesson or a later one), never as a whole activity; checkpoints as agreed in open question 4.
- Files: `backend/engine/rules/path.js` (l.126, l.234-257), `nextActivity` (l.281).
- Done: tests show due dates at 1, 7 and 30 days and a reset after a wrong review.

**B9. Finish screen (low)**
- Goal: after the final celebration, offer the next activity; after two activities in a row, the brain break comes first. No daily limit.
- Files: `LearnPath.tsx`, `stepPathService.js`.

### Phase C: the lesson screen

**C1. Vibe stays in the corner (parallel with C2, C3)**
- Goal: Vibe goes to the centre only to ask or start a demo, and for the Q4, Q8 and final celebrations. Right answer: small nod in the corner. Wrong answer: head shake in the corner.
- Files: `frontend/src/engine/templates/ExerciseShell.tsx` (l.148-184, `CENTRE` l.84, `CORNER` l.85), `frontend/src/engine/vibe/Vibe.tsx`.
- Done: in play, Vibe never overlaps the objects or the answer area on a 360px wide screen.

**C2. Right and wrong feedback on the object**
- Goal: right: sparkle on the object (sometimes a "Yay!" pop). Wrong: gentle shake, object slides back. No red.
- Files: `frontend/src/engine/motion/motions.ts`, new `frontend/src/engine/motion/feedback.ts`, the drag and tap templates in `frontend/src/engine/templates/`.
- Done: works on every template kind (drag, tap, draw, story); respects reduced motion.

**C3. Progress bar**
- Goal: first make an HTML file with 2 or 3 simple progress bar designs for Stiano to choose from. Then build the chosen one: 10 steps, small marks at 4 and 8.
- Files: replace turn dots in `ExerciseShell.tsx:196-202` and `ProgressDots` in `frontend/src/components/learner/FocusShell.tsx:15`.
- Done: fills one step per answered question, shows no right or wrong.

**C4. Section celebrations**
- Goal: short Vibe celebration after Q4 and Q8, bigger one at the finish, built with GSAP on SVG.
- Files: `frontend/src/engine/vibe/`, `LearnPath.tsx`.

**C5. Picture "why" card**
- Goal: replace the text `WhyQuestion` with 3 picture choices, one per activity, after a solo correct answer; never marked as failure; saved under `step:<id>:why`; a right pick counts as two right answers for the step and double stars, a wrong pick counts for nothing.
- Files: `frontend/src/pages/learner/LearnPath.tsx` (`WhyQuestion` l.42-138), `backend/engine/rules/path.js` (`needsWhy` l.151), step content for picture choices.
- Done: Grade 1 sorting shows colour, size and shape pictures; a wrong pick shows the right one glowing.

**C6. Teach the answer choices**
- Goal: demos show every choice, including "the same"; symbol buttons carry words ("= the same").
- Files: `frontend/src/engine/tools/placeValue/CompareTool.tsx` (l.29), `frontend/src/engine/packs/maths/numberSense/compareSets.ts` (l.116-132), demo scripts.
- Done: no answer button is a bare symbol; each compare demo shows more, fewer and the same.

**C7. Brain break mini activities (on hold until the brain break research is done)**
- Goal: replace `BrainBreak` with 3 or 4 relaxing mini activities (2.7), shown after two activities in a row (adjust after the concentration-span research).
- Files: `frontend/src/engine/templates/BrainBreak.tsx`, `LearnPath.tsx` (l.153, l.287-333).
- Done: each break has a one-line instruction, no score, ends on its own in about 30 seconds.

### Phase D: look and feel

**D1. One colour and font set (on hold until the new brand guidelines are designed)**
- Goal: learner screens use only the agreed set; hard-coded `#F5A524` in engine buttons becomes a token; unused `tailwind.config.js` theme removed.
- Files: `frontend/src/styles/globals.css` (l.4-80, l.562-600), `tailwind.config.js`, `tools/numberSense/BallSort.tsx:162`, `ExerciseShell.tsx:237`, learner pages.
- Done: grep finds no old theme colours in learner pages; screens checked at 360px.

**D2. Shared object style helpers**
- Goal: one small helper for ground shadow, highlight, rim and landing squash, taken from the ball and basket.
- Files: new `frontend/src/engine/things/style.tsx`, `frontend/src/engine/tools/numberSense/ballSortEngine.ts` as the reference.

**D3. Bring objects up to the standard (split into batches of about 8 objects)**
- Goal: each object in `things/art.ts`, `things/fluentArt.ts`, `tools/fractions/art.tsx`, `tools/placeValue/art.tsx`, `tools/groups/art.tsx` gets the D2 style.
- Done per batch: side-by-side screenshot next to the ball and basket.

**D4. Objects react on their own**
- Goal: idle bob or blink, lean toward targets while dragging, nudge after about 6 seconds of no input.
- Files: `frontend/src/engine/components/AnimatedThing.tsx`, `engine/motion/motions.ts`.

**D5. Three everyday scenes**
- Goal: simple SVG scenes for a kitchen, a clothes line and a desk with pens, with only the props needed, plus the blank page.
- Files: new `frontend/src/engine/scenes/`.
- Done: each scene under about 15 KB of SVG.

**D6. Remove Lottie (low)**
- Goal: remove `lottie-react` and anything that uses it, replacing with code animation.
- Files: `frontend/package.json`, any importers.
- Done: build passes, no Lottie imports.

### Suggested order
A1 to A5 first (quick win: admin analytics start working). Then B1 to B3 together with C1 to C3 (the lesson screen first, as Stiano asked). Then the rest of B and C. Phase D last, except D1, which can go any time.
