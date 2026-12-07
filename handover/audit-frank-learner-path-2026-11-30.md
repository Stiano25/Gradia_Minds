# Audit: Frank's learner path work vs spec (30 Nov 2026)

Checked by Opus, read-only. Spec: `handover/spec-learner-path-mastery-parent-report-g7-9.md` (29 Nov).
Code: `main` at `3ea5007` (PR #48, merged 30 Nov 13:05 EAT, empty PR description, 3 commits made 12:08 to 13:04).
PRs #38 to #40 (27 Nov) are M-Pesa payments and cleanup, made before the spec. They have nothing to do with it.

Words used below: **Done**, **Partly**, **Not done**, **Different** (built, but not the way the spec says).

## The big picture first

1. **Everything sits on the old tables** (`lessons`, `lesson_progress`, `skill_attempts`, `skill_mastery`, `sub_strands`). Nothing uses concept-brain node IDs. To be fair: the concept brain (PR #42) is **still not merged**, so Frank had no node IDs to link to. This is partly a sequencing problem on our side.
2. **Section 2 (mastery levels) was not started.** So "Learned", "Mastered" and "Needs refresh" do not exist the way the spec defines them. Every place that needs them uses something older instead.
3. **"Done" now means a 60% quiz pass.** Frank added his own lesson player (not in the spec) that marks a lesson `completed` when all its quiz questions are answered and the score is at least 60% (`backend/learner/services/lessonPlayerService.js:335-339`). That flag then drives the recommender and the "you haven't done this yet" warnings. The spec's "Learned" is: estimate at least 95%, at least 5 practice answers, at least 1 standard or exam-style.

## Section 1. Recommender

| Requirement | Status | Evidence |
|---|---|---|
| Dashboard shows ONE recommended lesson | Done | `frontend/src/pages/learner/Dashboard.tsx:76-100`, `QuestNextCard.tsx:211` |
| ...also for Grades 1 to 3 (replaces journey board) | Different, not in spec | Dashboard.tsx diff removes `JourneyHome`/`isGrade1to3`; PROJECT_NOTES says "Agreed". Agreed with whom? |
| Pilot start at first lesson of the grade | Partly | Old "skip lessons you seem to know" logic removed (good). But it walks the old lessons table for the grade, all subjects |
| Rule 1 Continue | Done (on old tables) | `backend/learner/services/nextTaskSelection.js:5-8` (progress > 0 and not completed) |
| Rule 2 Fix a gap (stuck, mistake map, words to equation, return to stuck lesson) | Not done | No code. Frank's own note lists it as open |
| Rule 3 Refresh | Not done | Needs section 2, which does not exist |
| Rule 4 Next new lesson in SCHOOL ORDER, families mixed | Different | `nextTaskService.js:65-99` walks subject, strand, sub-strand, lesson in CBC order. That is one family at a time, which is exactly what the spec says not to do. No school-order field exists (open question 6 in the spec) |
| "Not yet Learned" | Different | Uses `completed` flag = 60% quiz pass (see big picture 3). Old unit unlock gating also still applies (`nextTaskService.js:76-89`) |
| Background level check (probes, saved guess, no skipping) | Not done | No code |
| Active signals 2 to 4 (mistakes, words vs maths, what helps) | Not done | No code |
| Record now: speed, focus, memory, habits | Not done | No answer-record table (section 2) |
| Record now: item 10, own choices in Learn area | Done | `learner_lesson_selections` table, `lessonCatalogService.js:294-329` |
| Check-in questions (how sure, hardest line, right level) | Not done | No code |
| Section 3 card fields | Partly | Returns lessonId, title, subject/strand/sub-strand, reason (`continue` / `next` only), progress as a %. Missing: node id, family, step x of y, estimated minutes (`nextTaskService.js:124-145`) |
| Linked to concept-brain node IDs | Not done | PR #42 not merged |

Verdict: one of four picker rules is fully there (Continue). Rule 4 exists but in the order the spec rejected. None of the "what the app notices" or check-in work is there. The earlier "about a quarter" estimate is fair.

## Section 2. Mastery tracking (Frank did not claim this)

| Requirement | Status | Evidence |
|---|---|---|
| Every answer as its own record (new table) | Not done | No new table. Frank's player writes to old `skill_attempts` (`lessonPlayerService.js:292-306`) |
| Summary per learner per node, 5 levels, Needs refresh | Not done | No code (grep for Remembering/Holding/refresh finds nothing relevant) |
| Hinted correct = half evidence, check schedule, fading | Not done | No code |
| Secret schedule (server never sends dates) | Not applicable yet | No schedule exists |
| Leave old tables alone, don't build on them | Not followed | His player updates `skill_attempts` and `skill_mastery` (`lessonPlayerService.js:292-318`) and logs `modalityShown` |
| Progress saves to the server | Partly | His player saves to `learner_lesson_state` and `lesson_progress`, but for old-table lessons, not the new player |

## Section 4. Learn area chooser

| Requirement | Status | Evidence |
|---|---|---|
| All lessons open | Done | `LessonCatalog.tsx:114-121` |
| Gentle warning "This uses X, which you haven't done yet" + Do that first / Start anyway | Done | `LessonCatalog.tsx:238-257` |
| ...only for HARD prerequisites not yet Learned | Different | "Prerequisite" = the previous lesson in the same sub-strand, plus every active `prerequisite_edges` row (that table has no hard/soft flag). "Not Learned" = not `completed` (60% pass). `lessonCatalogService.js:234-253, 273` |
| Record the choice | Done | `lessonCatalogService.js:294-329`; also records plain opens |
| Own grade by default, Earlier / Next grade | Done | `LessonCatalog.tsx:150-172` (steps one grade at a time) |
| Grades come from the data | Done | `lessonChooserLogic.js:8-10`, `lessonCatalogService.js:36-46` |
| "Only Grades 7 to 9 exist", said clearly | Partly | Generic line "Published lessons currently cover Grades ..." (`LessonCatalog.tsx:93-95`). It will list whatever grades have approved old lessons, maybe including old Grade 1 to 3 content. Not checked on live data |
| Grouped by family, families in school order, ladder order | Partly | Family = old sub-strand; order = CBC order, not school order (Frank says so in PROJECT_NOTES) |
| "Recommended" tag | Done | `lessonCatalogService.js:282-290`, `LessonCatalog.tsx:208` |
| No mark by default; "Continue" only when started | Done | `LessonCatalog.tsx:208-210` |
| Badge when Mastered | Different | Uses old `skill_mastery.status === 'mastered'` (`lessonChooserLogic.js:19-21`), not level 5 Mastered (about 3 months of checks) |
| Family certificate download | Done (on old meaning) | SVG download, server checks every lesson "mastered" (`lessonCatalogService.js:337-354`, `LessonCatalog.tsx:15-35`) |
| Grade accomplishment at end of school year | Not done | Frank flagged it as open |
| Learners never see in-between levels or refresh | Done (trivially) | Levels don't exist |
| Not in spec: new database lesson player | Added | `DatabaseLessonPlayer.tsx` (276 lines) + `lessonPlayerService.js` (363 lines). `/learner/lessons/:id` used to redirect to `/learner/learn`; `/learner/lessons` used to be the Grade 1 to 3 `PathMapPage` (`App.tsx` diff). The spec says lessons live in the new player (your area). That player is not on main, so this is a stand-in, but it is what now decides "done" |
| Migration `migration_learner_lesson_picker.sql` | Different | Two new tables with foreign keys to old `lessons(id)`, not node IDs. No sign in the repo or handover that the schema was shown to you first. Unknown if it was run on Supabase |

Verdict: the screen is mostly built as specified. What it means by "done", "prerequisite" and "Mastered" is not the spec's meaning.

## Section 5. Parent report

| Requirement | Status | Evidence |
|---|---|---|
| One block per child, name and grade | Done | `ParentDashboard.tsx:304-308` |
| Fixed child order | Different | Alphabetical (`ParentDashboard.tsx:89-93`). Spec proposed oldest first, "Stiano to confirm" |
| Status per family, naming the child, dot always with words | Done | `ParentDashboard.tsx:19-29, 316-334` |
| Gaps named, rest grouped ("and 2 more, all on track") | Done | `ParentDashboard.tsx:26-29` and `familyDetails` |
| Agreed confidence wording | Done | `parentWeeklyReportLogic.js:36-39` (likely gap / on track / not enough data yet) |
| ...where "gap" comes from | Different | Old `skill_mastery` status struggling/scaffolding, or the old Grade 1 to 3 engine's `needsHelp` (`parentWeeklyReportService.js:315-318, 348`). Not the recommender's gap or the mistake map (neither exists) |
| Practice this week vs target | Done | 4-day target hard-coded (`parentWeeklyReportService.js:14`). Spec: proposed, "Stiano to confirm" |
| Parent action, highlighted, one per child per week, no maths needed | Done | Amber box `ParentDashboard.tsx:341-360`; text template `parentWeeklyReportService.js:184-189` ("Ask X to explain how they got one ... answer") |
| ...from the gap the app is working on | Partly | Picks the most recent likely-gap attempt, else the most recent activity (`parentWeeklyReportService.js:379-382`) |
| Buttons We did it / Not yet; record shown, tapped, when | Done | `migration_parent_weekly_actions.sql`, `parentWeeklyReportService.js:143-214, 418-453` |
| Record now, act later: does practice improve after the action? | Done, but shown to parents | Compares before/after (`parentWeeklyReportService.js:216-239`) and shows "The next practice went better" to the parent (`ParentDashboard.tsx:360-361`). Spec says record only. Raw before/after counts are also sent to the browser (not shown on screen) |
| English and Kiswahili | Partly | Toggle works. Family/skill names use a small hard-coded Swahili list; anything else stays English (`parentWeeklyReportService.js:16-39`; Frank noted this) |
| "See more" detailed report to share with teachers | Not done | No code |
| Never show schedule, comparisons, raw scores or % | Done on screen | The old score / mastery-rate view was removed |
| Learner cross-check, weekly SMS | Correctly not built | Both unconfirmed / later |
| Migration `migration_parent_weekly_actions.sql` | Needs your OK | New table with a foreign key to `parent_child_links` (a critical area; it only references it, does not change it). No sign it was shown to you first. Unknown if run |
| Tested on live data | Not done | Frank's own note: "Not verified against live Supabase data" |

Verdict: the first screen is mostly done and close to the spec's wording. "See more" is missing, two open decisions were made without you, and the data behind "gap" is the old model.

## Tests

Frank's 10 unit tests pass (I ran them). They only cover small helper functions (picker order, grade sorting, answer checking, week dates). Nothing tests the database code or the screens.

## Top gaps

1. Section 2 not started, so Refresh, real Learned/Mastered, answer records and the secret schedule are all missing.
2. Fix-a-gap rule, background level check, check-in questions and "See more" teacher report are not built.
3. Next-new order is family by family (the order the spec rejected). No school-order field yet.
4. "Done" = 60% quiz pass in an unplanned new lesson player that also writes to old tables the spec said to leave alone.
5. Two migrations with no sign you saw the schema first. Unknown if they were run on Supabase.
6. He decided open items himself: alphabetical child order, 4-day target, and the Grade 1 to 3 dashboard change.
7. Nothing links to concept-brain node IDs (blocked until PR #42 merges).

## Questions for Frank

1. Were `migration_learner_lesson_picker.sql` and `migration_parent_weekly_actions.sql` run on Supabase? Who approved the schema?
2. Who agreed that Grades 1 to 3 get the single-lesson dashboard instead of the journey board?
3. Is `DatabaseLessonPlayer` meant to stay? Should a 60% quiz pass count as "done"?
4. What is the plan to move all of this to concept-brain node IDs once PR #42 merges?
5. Alphabetical child order and a 4-day target: chosen on purpose, or placeholders?
6. Has any of it been tried with real accounts and data?
7. When will section 2 (mastery levels and answer records) start? Rules 2 and 3 and the real badges depend on it.

## Conflicts with our Grade 7-9 direction (added 30 Nov)

Checked against: `handover/decision-g9-11-node-generation.md` (all decisions), the 29 Nov spec, the backend brief v2, and our open PRs #42 concept brain, #43 gold lessons, #44 question pools, #45 lesson batch, #46 teen lesson player. None of ours is merged yet. PR #46 still merges cleanly with main (GitHub: "clean"); `App.tsx` is the only file both touch.

Severity: **Blocks us** = our Grade 7-9 work won't show or connect for pilot learners until fixed. **Needs a decision** = Stiano has to choose. **Minor** = tidy later.

| # | What Frank did | What ours says | Evidence | Severity |
|---|---|---|---|---|
| 1 | The recommended-lesson card and the Learn chooser open `/learner/lessons/<old lesson uuid>` in his own player | Lessons live in our teen player at `/learner/player/<nodeId>` (PR #46) | `QuestNextCard.tsx:211`, `LessonCatalog.tsx:108`, `App.tsx` route `/learner/lessons/:id` | Blocks us |
| 2 | Recommender, chooser and parent report all read the old DB tables (`lessons`, `sub_strands`, `lesson_progress`) for any grade | Everything is Grade 7-9, built on concept-brain node IDs and the 29 families; our lessons are concept-brain JSON (PRs #42, #43, #45), not DB rows | `nextTaskService.js:53-99`, `lessonCatalogService.js:124-130`, `parentWeeklyReportService.js:258-285` | Blocks us |
| 3 | Parent report only counts practice in `skill_attempts` and the old Grade 1-3 `learner_step_state` | Our player saves to the browser only today. The spec says every answer goes into a new server table linked to node IDs | `parentWeeklyReportService.js:81-86, 244-252` | Blocks us (pilot parents will see "No practice recorded" for our lessons). Fix is the section 2 answer table, which is not built |
| 4 | New quiz-only lesson player: straight to questions, multiple choice and matching allowed, "done" at 60% | I do, typed You do check (not multiple choice), We do, rounds set by BKT; understand-first, one idea per screen | `DatabaseLessonPlayer.tsx`, `lessonPlayerService.js:35-46, 335-339`, `lessonChooserLogic.js:23-26` | Needs a decision (keep only for old grades, or remove from the learner path) |
| 5 | Writes into the old `skill_attempts` / `skill_mastery` tables and adds tables keyed on old `lessons(id)` | Leave old tables alone; new tables keyed on node IDs | `lessonPlayerService.js:292-318`, `migration_learner_lesson_picker.sql:1-20` | Needs a decision |
| 6 | Two migrations committed with no sign the schema was shown first | Show Stiano the exact schema before any migration | `migration_learner_lesson_picker.sql`, `migration_parent_weekly_actions.sql` | Needs a decision (were they run?) |
| 7 | Next-new lesson goes family by family in CBC order | School order, families mixed over weeks | `nextTaskService.js:65-99` | Needs a decision (where school order comes from, spec item 6) |
| 8 | Spent work on retired Grades 1-3: single-lesson dashboard for Grades 1-3 (removed the journey board), parent report logic for the Grade 1-3 engine | Grade 1-3 material is retired; focus is Grades 7-9 | `Dashboard.tsx` diff in commit 7a9b110, `parentWeeklyReportService.js:297-303, 332-365` | Needs a decision (hide Grades 1-3 for the pilot?) |
| 9 | Parent screen still links a child by the child's email | Children are PIN profiles with no email; brief v2 says stop using link-by-email | `ParentDashboard.tsx:44-45, 235, 383-384` | Needs a decision (he kept an existing flow, but it no longer fits) |
| 10 | Chose alphabetical child order and a 4-day target | Both were "Stiano to confirm" | `ParentDashboard.tsx:89-93`, `parentWeeklyReportService.js:14` | Needs a decision |
| 11 | "Mastered" badge and family certificates use old `skill_mastery` status | Mastered = level 5 after about 3 months of spaced checks | `lessonChooserLogic.js:19-21`, `lessonCatalogService.js:337-354` | Minor (only matters once section 2 exists) |
| 12 | Kiswahili names are a small list built around Grade 1-3 words (addition, subtraction...); family names come from old sub-strands | Our 29 Grade 7-9 families | `parentWeeklyReportService.js:16-39` | Minor |
| 13 | Learn chooser lists every grade that has approved old lessons | Say clearly that only Grades 7-9 exist | `LessonCatalog.tsx:93-95` | Minor |

No conflict found:
- #38 M-Pesa payments: family or per-child plans, weekly or monthly, a pilot flag, and the gate stays off unless switched on in settings (`migration_payments.sql:55-60`, `subscriptionGate.js`). Matches the pilot decision.
- #39 removed the public demo account references; #40 deleted the root README. Neither touches our work.
