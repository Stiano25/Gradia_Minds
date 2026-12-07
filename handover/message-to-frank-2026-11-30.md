# Grade 7 to 9 learner path: what to change

Brief for Frank (backend). From Stiano, 30 Nov 2026.

This brief explains how our Grade 7 to 9 work fits together and then lists, one by one, what to change in the learner path work you merged in PR #48 (the recommended-lesson card, the Learn area and the parent report). Much of that work is close to what we need. The main problem is that it is built on the old lesson tables and the old lesson player, while the pilot runs only on the new Grade 7 to 9 material. Each change below says what your code does today, what we want instead, why, which data to use, and how we will know it is finished.

**Status check (30 Nov, 21:10 EAT):** checked against GitHub (`main` at `b6a98bc`, plus every branch and open PR). None of the ten changes below is on GitHub yet. Your last pushed work is PR #48 (merged 13:05). Change 9 is partly there already (the 4-day target exists, see below). If you have done any of these on your computer, push them to a branch and open a PR so they can be checked.

Part 1 is background. Please read it first, because the changes in Part 2 use its words.

---

## Part 1. Background: how Grade 7 to 9 works

### 1.1 Scope of the pilot

- The pilot is **Grades 7, 8 and 9, Maths only**. About 10 real families, parent account plus one PIN profile per child.
- A child starts at the grade they join in January 2027 (a child who has just finished Grade 6 starts on Grade 7 material).
- **Grades 1 to 3 are retired.** Their lessons, the journey board, the step engine (`backend/engine/rules/path.js`) and the mascots are not used any more. The data stays in the database, but no new work goes into it.
- Everything for Grades 7 to 9 is merged into `main` today (PRs #42 to #46): the concept brain, the lessons, the question pools and the new lesson player. You can build on it now.

### 1.2 The concept brain (what replaces `lessons`, `strands` and `sub_strands`)

The concept brain is a set of JSON files in `backend/concept-brain/`. It describes every skill a Grade 7 to 9 learner needs, and how the skills depend on each other. It is not a database table: it lives in the repo and is read from code.

Four words matter:

- **Node**: one small skill, for example "multiply powers with the same base". Each node has a permanent ID in the form `FAMILY-grade.order`. Example: `POW-9.04` is the 4th Grade 9 node in the Powers and roots family. IDs never change, even when nodes are added later. A node is what we call "a lesson" on screen: one node = one lesson.
- **Family**: one concept followed across all three grades, like a staircase. There are **29 families**, for example Whole numbers and factors (`WHL`), Fractions (`FRAC`), Decimals (`DEC`), Integers (`INT`), Powers and roots (`POW`), Ratio (`RATIO`). A family replaces what the old tables called a strand or sub-strand, but it is organised by concept, not by the KICD document headings.
- **Level**: a node's grade and position inside its family, for example `9.4`. Inside a family a learner always goes up in level order, because each step needs the one before.
- **Prerequisite link (edge)**: "you must be able to do A before B". Each link is **hard** (really needed) or **soft** (helpful). Links can cross families: for example a Ratio node can need a Fractions node.

Example, the Powers and roots family (17 nodes):

| ID | Name |
|---|---|
| `POW-7.01` | Square a whole number |
| ... | ... |
| `POW-9.03` | Write repeated multiplication as a power |
| `POW-9.04` | Law: multiply same base, add indices |
| `POW-9.05` | Law: divide same base, subtract indices |

`edges.json` has `{ "from": "POW-9.03", "to": "POW-9.04", "type": "hard" }`, meaning `POW-9.03` must come before `POW-9.04`.

The files (all generated, never edit them by hand):

| File | What is in it |
|---|---|
| `families.json` | 29 families: `{ id, name, order, ... }` |
| `nodes.json` | 391 records: `{ id, kind, familyId, grade, order, level, name, onMainPath, ... }`. `kind` is `node` (a normal lesson), `refresher` (a short Grade 6 catch-up), `fixup` (only shown when a learner makes a certain mistake, `onMainPath: false`) or `root` (an earlier-grade skill we link to but do not teach yet). For the learner app use only `kind: "node"` and `kind: "refresher"` with `onMainPath: true`. |
| `edges.json` | 626 prerequisite links `{ from, to, type: "hard" or "soft" }` |
| `mistake-seeds.json` | Common wrong answers and which earlier node each one points to |

There is a ready read-only API in `backend/concept-brain/index.js` (ES module, same as the backend): `getNode(id)`, `getFamily(id)`, `ladder(familyId)` (the family's nodes in order), `prerequisites(id, { type: 'hard' })`, `dependents(id)`, `allPrerequisites(id)`. Please use these functions rather than parsing the JSON yourself. `backend/concept-brain/README.md` has the full field list.

**Which nodes have a playable lesson.** Not every node has a finished lesson yet. The list of lessons the player can open is `frontend/public/player-data/index.json` (written by `npm run player:export` in `backend/`). Each entry is `{ nodeId, title, prereqNodeId, prereqTitle }`. Today it has 6 lessons (`DEC-7.03`, `FRAC-7.02`, `INT-9.02`, `POW-9.04`, `RATIO-8.05`, `WHL-7.15`) and it will grow as we add lessons. A node that is not in this list must never be recommended or opened.

### 1.3 The lesson player and how a lesson works

Grade 7 to 9 lessons open in our player at **`/learner/player/<nodeId>`**, for example `/learner/player/POW-9.04`. The code is `frontend/src/pages/learner/player/`. It loads the lesson from `/player-data/<nodeId>.json`.

Our teaching rule is **"understand first, never cram"**. We assume the learner has never seen the idea. The lesson goes slowly, one idea per screen, with a Next button, and short checks the learner must answer before moving on. Calculation comes last, after the learner has understood why the rule works.

Every lesson has four parts, always in this order:

1. **I do (worked example).** The app solves one or two examples step by step, shown as handwriting on exercise-book paper, one line at a time.
2. **You do, check.** The learner answers one question alone, by **typing** the answer (no multiple choice, so they cannot guess). If they get it right with no help, they skip straight to part 4. If they get it wrong, the wrong answer tells us which step they did not understand.
3. **We do (guided).** Two or three questions with the steps laid out, aimed at the step they got wrong.
4. **You do, practice rounds.** Rounds of about 5 typed questions. There is no fixed number of rounds: the learner keeps practising until the app is confident they know the skill. From the second round, a round mixes in one question from an earlier lesson (review) and one easy question from another family (probe). These never look different to the learner.

This is why your quiz player (`DatabaseLessonPlayer`) cannot be used for Grades 7 to 9: it goes straight to questions, allows multiple choice and matching, and ends after one pass.

**What the player saves today.** Only in the browser (`localStorage`, key `gradia-player:<nodeId>`). Nothing reaches the server yet. Saving every answer to the server is the next piece of work, and Stiano is building it (see 1.5).

### 1.4 When a lesson counts as "done": Learned, and the five levels

A lesson is never "done" because a quiz score passed a mark. We use a running estimate per learner per node of how likely it is that they know the skill (the method is called BKT). The estimate goes up with right answers and down with wrong ones. A right answer after a hint counts as half.

From that estimate each learner has a level on each node:

| Level | Meaning in plain words |
|---|---|
| 1 Learned | Passed the lesson in one sitting: estimate at least 95%, at least 5 practice answers, at least 1 harder question |
| 2 Remembering | Got a later check question right, a few days after |
| 3 Holding | Got more checks right over a couple of weeks |
| 4 Strong | Got more checks right over about a month |
| 5 Mastered | Still right after a month or more (about 3 months after Learned) |
| Needs refresh | Got two later checks wrong in a row |

Three things follow for your code:

- **"Done" for the recommender and the Learn area means Learned (level 1 or above).** Not a 60% quiz pass, and not the old `completed` flag.
- **"Mastered" (the badge and the family certificate) means level 5.** In practice no pilot learner can reach it for about 3 months.
- **The check schedule is secret.** Learners and parents must never see when the next check is due. The server must not send check dates or schedule fields to the learner app at all, because a teen can read network traffic. Hiding them on screen is not enough.

### 1.5 Who builds what

| Piece | Who |
|---|---|
| Concept brain, lessons, question pools, lesson player | Stiano (done, on `main`) |
| Saving every answer to the server, the per-node summary (estimate, level, Needs refresh), and an endpoint that returns a learner's level per node | **Stiano is building this. Do not start it.** Stiano will send you the table and field names when they are ready |
| School order of nodes (see change 3) | Stiano |
| The recommended-lesson card endpoint, the Learn area and the parent report, moved onto the new data | **You** (this brief) |
| The look of the dashboard card | Stiano. You provide the data |

So for anything that needs a learner's level ("started", "Learned", "Needs refresh", "Mastered", "gap"), build your code to read it from one place, a single function such as `getNodeLevels(learnerId)`. Until Stiano's endpoint exists, that function returns "no data" for every node, and your screens must handle that honestly (nothing started, nothing Learned). When the endpoint is ready, only that function changes.

---

## Part 2. What to change

### Change 1. The card and the Learn area open our player

- **Today:** the recommended-lesson card links to `/learner/lessons/<old lesson id>` (`frontend/src/components/learner/QuestNextCard.tsx:211`), and the Learn area does the same (`frontend/src/pages/learner/LessonCatalog.tsx:108`). That route opens `DatabaseLessonPlayer`.
- **We want:** for Grade 7 to 9 learners, both open `/learner/player/<nodeId>`, for example `/learner/player/POW-9.04`.
- **Why:** the Grade 7 to 9 lessons only exist in our player (see 1.3). The old route cannot show them.
- **Done when:** on a Grade 7 test profile, tapping the card and tapping a lesson in the Learn area both open the lesson in our player, and no Grade 7 to 9 screen links to `/learner/lessons/...`.

### Change 2. Take your quiz player and the old tables off the Grade 7 to 9 path

- **Today:** `DatabaseLessonPlayer.tsx` with `backend/learner/services/lessonPlayerService.js` marks a lesson `completed` at 60% (`lessonPlayerService.js:335-339`) and writes to the old `skill_attempts` and `skill_mastery` tables (`lessonPlayerService.js:292-318`). That `completed` flag then drives the recommender and the Learn area warnings.
- **We want:** keep the code (do not delete it), but no Grade 7 to 9 screen uses it, and nothing in the Grade 7 to 9 path reads or writes `lessons`, `lesson_progress`, `skill_attempts`, `skill_mastery` or `learner_lesson_state`. Completion for Grade 7 to 9 comes only from our player's data (Learned, see 1.4), through the single function described in 1.5.
- **Why:** our player decides when a lesson is finished, using the four-part flow and the levels. A 60% pass after one quiz would mark lessons done that the learner has not learned, and the recommender would move them on too early.
- **Done when:** a Grade 7 to 9 learner's dashboard, Learn area and parent report give the same result whether or not the old tables have rows for them.

### Change 3. The recommender (`/learner/next-task`) works on concept-brain nodes

- **Today:** `backend/learner/services/nextTaskService.js:53-99` walks subject, strand, sub-strand and lesson rows from the old tables in CBC order, one sub-strand at a time, and returns an old `lessonId` (fields at `nextTaskService.js:124-145`).
- **We want:** for Grade 7 to 9 learners, the endpoint picks one node and returns it. It goes through these rules in order and returns the first that fits:
  1. **Continue:** a node the learner has started but has not Learned.
  2. **Fix a gap:** the learner is stuck on a node, and the app sends them to the earlier node their mistakes point to. *Needs Stiano's level data; leave a clear placeholder that returns nothing for now.*
  3. **Refresh:** a node in Needs refresh. *Same: placeholder for now.*
  4. **Next new:** the first node of the learner's grade that is not yet Learned, in **school order** (explained below), skipping any node without a playable lesson (see 1.2).

  A new pilot learner therefore gets the first node of their grade that has a lesson.

  **School order** means the order schools teach topics through the year, so families are mixed week to week instead of finishing one family before starting the next. Inside a family, level order always holds. Stiano will add a school-order number to each node in `nodes.json`. Until it is there, sort by the node order in `nodes.json` as a placeholder, and keep the sorting in one function so it can be swapped in one line.

  Return these fields (keep the old ones only for other grades):

  ```json
  {
    "nodeId": "POW-9.04",
    "title": "Law: multiply same base, add indices",
    "familyId": "POW",
    "familyName": "Powers and roots",
    "grade": 9,
    "reason": "continue | fix_gap | refresh | next_new",
    "step": null,
    "estimatedMinutes": null,
    "href": "/learner/player/POW-9.04"
  }
  ```

  `step` ("step x of y") and `estimatedMinutes` stay `null` until the player saves progress to the server; Stiano will tell you when. Never include check dates, levels or estimates in this response (see 1.4).
- **Why:** practising what the class is doing that week makes homework and class tests easier, which parents can see; mixing families over weeks helps memory; and the KICD order already puts most prerequisites first.
- **Done when:** a fresh Grade 7 profile gets the first Grade 7 node that has a lesson, with `reason: "next_new"`; the response has the fields above and nothing about schedules; there is a unit test for each of rules 1 and 4 and for "skip nodes with no lesson".

### Change 4. The Learn area lists concept-brain families and nodes

- **Today:** `backend/learner/services/lessonCatalogService.js` groups old lessons by sub-strand in CBC order (`:124-130`). A "prerequisite" is the previous lesson in the sub-strand plus any `prerequisite_edges` row (`:234-253`), and "not done" means the 60% `completed` flag (`:273`). The Mastered badge and family certificate use old `skill_mastery` status (`lessonChooserLogic.js:19-21`, `lessonCatalogService.js:337-354`). The grade list comes from whatever grades have old approved lessons (`LessonCatalog.tsx:93-95`).
- **We want:**
  - Grades are 7, 8 and 9 only, taken from `nodes.json`. Own grade by default, with Earlier and Next grade as you built. Say plainly on screen that only Grades 7 to 9 are available for now.
  - Inside a grade, lessons are grouped by **family** (use `families.json` names), families in school order (placeholder as in change 3), lessons inside a family in level order (`ladder(familyId)`).
  - List only nodes that have a playable lesson (see 1.2). The list grows by itself as lessons are added.
  - The warning "This uses <lesson>, which you haven't done yet" appears only for **hard** prerequisites (`prerequisites(nodeId, { type: 'hard' })`) that the learner has not Learned. Soft links never warn. Keep "Do that first" and "Start anyway", and keep recording the choice.
  - "Continue" only on a node started and not Learned. No other marks. The Mastered badge and the family certificate show only for level 5. Until Stiano's level data exists, none of these show, which is correct.
  - Your "Recommended" tag points to the node from change 3.
- **Why:** the Learn area must show the same lessons, in the same order, with the same meaning of "done", as the recommender and the player. Otherwise a learner sees a lesson marked done that the player has not passed.
- **Done when:** a Grade 7 profile sees Grade 7 families from the concept brain with only playable lessons, each opens in our player (change 1), and a warning appears only on a lesson with an unlearned hard prerequisite.

### Change 5. The parent report counts practice from our player

- **Today:** practice and gaps come from old `skill_attempts` and the Grade 1 to 3 `learner_step_state` (`backend/parent/services/parentWeeklyReportService.js:81-86, 244-252`), and "gap" comes from old `skill_mastery` status or the Grade 1 to 3 engine (`:315-318, 348`). Family names are old sub-strand names.
- **We want:** for Grade 7 to 9 children, the report reads practice days, families worked on and gaps from Stiano's new answer records and node summary, through the single function in 1.5, and names families from `families.json`. Until that data exists the report shows "No practice recorded yet" for these children. That is expected, so do not fill it from the old tables.

  For your planning, each answer record will hold roughly: learner, node ID, question, typed answer, right or wrong, hint used, time taken, date and time, session. The node summary will hold the level (1 to 5 or Needs refresh) and whether the node is a likely gap. Stiano will send the exact table and field names.

  Keep everything else on the first screen as you built it: one block per child, status per family with words next to every dot, "and 2 more, all on track", the agreed wording ("likely gap", "not enough data yet"), the weekly target line, and the highlighted parent action with "We did it" / "Not yet". The parent action should come from the gap the app is working on once that data exists.
- **Why:** pilot parents will only see practice done in our player. If the report reads the old tables, it will either show nothing or show the wrong history.
- **Done when:** the report code for Grade 7 to 9 children reads only through that one function and `families.json`, and shows "No practice recorded yet" cleanly when there is no data.

### Change 6. Stop showing "The next practice went better" to parents

- **Today:** you compare practice before and after a parent action (`parentWeeklyReportService.js:216-239`) and show "The next practice went better" (`ParentDashboard.tsx:360-361`). The raw before and after counts are also sent to the browser.
- **We want:** keep calculating and storing it on the server, but do not show it and do not send the numbers to the browser.
- **Why:** this is a measurement for us, to test whether parent actions help. Showing it changes how parents behave and spoils the test. Parents must also never see raw scores or counts.
- **Done when:** the parent screen and the API response have no before/after result.

### Change 7. Remove "add a child by email"

- **Today:** the parent screen links a child by the child's email (`ParentDashboard.tsx:44-45, 235, 383-384`, calling `api.parent.linkChild({ childEmail })`).
- **We want:** remove that form and button from the parent screen. Children are added as PIN profiles in Parent Settings, which already exists. Do not change the `parent_child_links` table or the existing links.
- **Why:** children have no email in our accounts (parent account, profile picker, 4-digit PIN per child).
- **Done when:** the parent screen has no email field or "Link child" button, and existing children still show.

### Change 8. Child order on the parent screen: oldest first (Stiano's proposal)

- **Today:** alphabetical (`sortChildren`, `ParentDashboard.tsx:89-93`).
- **We want:** oldest child first, using `birth_year` then `birth_month` on the user record; children with no birth date go last, then by name.
- **Note:** this is Stiano's proposal, not yet final. Keep the rule in one small function so it can change easily.

### Change 9. Weekly practice target: 4 days (Stiano's proposal)

- **Today:** `TARGET_DAYS = 4` in `parentWeeklyReportService.js:14`.
- **We want:** keep 4 for now, but read it from one config value, not a constant inside the service.
- **Note:** 4 days is Stiano's proposal, not yet final.
- **Status:** partly done. The value is already 4; only moving it to one config value is left.

### Change 10. Kiswahili family names

- **Today:** a small hard-coded list built around Grade 1 to 3 words like addition and subtraction (`parentWeeklyReportService.js:16-39`).
- **We want:** names keyed by family ID (`WHL`, `FRAC`, ...). Stiano will supply the 29 Kiswahili names. Until then, show the English name from `families.json`.

---

## Part 3. Rules for this work

**Please stop:**

- New work on the old tables (`lessons`, `lesson_progress`, `sub_strands`, `skill_attempts`, `skill_mastery`, `learner_lesson_state`) for Grades 7 to 9.
- New work for Grades 1 to 3. That material is retired. Do not revert what you already changed there; just leave it.
- Building the answer records, mastery levels, BKT or check schedule. Stiano is doing these.

**Database:**

- Do not write or run any new database migration until you have sent Stiano the exact schema (the SQL) and he has said yes.
- Do not change auth, payments, `parent_child_links` or existing production data as part of this work.

**In your reply, report:**

- Whether `migration_learner_lesson_picker.sql` and `migration_parent_weekly_actions.sql` have been run on Supabase. We need this to plan the new tables.

## Suggested order

1. Changes 1 and 2 (the card and the Learn area open our player). This is what pilot learners notice first.
2. Change 3 (recommender on nodes), then change 4 (Learn area on nodes).
3. Changes 6 to 10 (small parent screen fixes).
4. Change 5 (parent report on the new data), finished when Stiano sends the table details.

Test with a Grade 7 profile on `main` locally. `/learner/player/POW-9.04` is a good lesson to check that the player opens.
