# Task 9a: Lesson generator, part 1 of 5: database migration (not run), draft store, and the checkers

Read `handover/vscode-prompts/09-admin-lesson-generator.md` first (shared rules, branch, who may edit what) and `handover/admin-lesson-generator-plan.md`. Create the branch as written there.

## Goal
The foundation, with no AI and no admin page yet: (1) the SQL migration for `lesson_drafts` (written, never run), (2) a draft store with a real Supabase version and a fake version for tests, (3) the checkers that decide whether a draft lesson is good enough: lesson format, understand-first teaching style, and bundle validity. All pure code, tested.

## Part 1: the migration (file only)
Create `backend/database/migration_lesson_drafts.sql`, in the style of `migration_step_content.sql`. Do NOT run it, do not edit existing migrations. Table `lesson_drafts`:
- `id uuid pk default gen_random_uuid()`, `node_id text not null`, `version int not null default 1`
- `status text not null default 'generating' check (status in ('generating','draft','failed_checks','needs_review','approved','rejected','live','retired'))`. `generating` is a row whose AI steps are still running (the hosted app runs on serverless functions with short time limits, so generation runs one AI call per request and saves progress each time; see 09c and 09d).
- `stage text` (which step runs next: `lesson`, `screens`, `spec`, `solve`, `bundle`, `review`, `done`), `stage_attempts int not null default 0`, `stage_log jsonb` (per step: what was tried, repair errors, tokens), `last_error text`
- `grade int`, `family_id text`
- `lesson_md text` (lesson text per FORMAT.md), `screens jsonb`, `question_spec jsonb`, `pool jsonb`, `mistakes jsonb`
- `checks jsonb` (results of every check), `ai_review jsonb` (teaching reviewer), `usage jsonb` (tokens, calls, cost), `providers jsonb` (which provider wrote or checked each part)
- `player_json jsonb` (the finished player lesson, filled by a later part)
- `reviewer_note text`, `rejected_reason text`
- `created_by uuid null`, `approved_by uuid null`, `live_by uuid null` (no foreign keys, same as step_content)
- `created_at`, `updated_at`, `approved_at`, `live_at` (timestamptz)
- index on `(node_id, version desc)`; unique partial index so there is at most one row with status `live` per `node_id`; unique `(node_id, version)`
- `alter table ... enable row level security;` and no policies (server uses the service-role key).
Add a header comment: what it is for, "run by Stiano after OK", and that nothing reads it until the admin code is turned on.

## Part 2: the draft store
New folder `backend/lessonGenerator/` (all new files are yours). Files:
- `config.js`: every number and list in one place: allowed statuses, allowed status moves (generating to needs_review or failed_checks; draft or failed_checks to needs_review or rejected; needs_review to approved or rejected or draft; approved to live or rejected; live to retired; retired to live), max versions kept per node, max regenerations per node (3), pool size 13, band counts 4/5/4, gold node ids (locked).
- `draftStore.js`: a store object with `listByNode(nodeId)`, `get(id)`, `latestFor(nodeId)`, `insert(row)`, `update(id, patch)`, `liveFor(nodeId)`, `listLive()`, `statusSummary(nodeIds)` (for the page: latest status per node). Real Supabase version using a lazy `await import('../config/supabase.js')` like `stepContentService.js`. Also export `createFakeDraftStore()` that keeps rows in memory and enforces the same rules (one live per node, unique version) so tests can rely on it.
- `draftLogic.js`: pure functions: `nextVersion(rows)`, `canMove(from, to)`, `assertLocked(nodeId)` (throws an error with code `GOLD_LOCKED` for the 6 gold nodes), `canRegenerate(rows)` (cap), `nodeIsGeneratable(nodeId)` (node exists in `concept-brain/nodes.json`, grade 7 to 9, not locked). Errors are a `LessonGeneratorError` class with `code`, `message`, `status` like `StepContentError`.

## Part 3: the checkers (pure, no AI)
In `backend/lessonGenerator/checks/`. Each returns `{ ok, errors: [{code, where, message}], warnings: [...] }` and never throws on bad input.
1. `lessonFormatCheck.js`: checks a lesson markdown text against `backend/concept-brain/lessons/FORMAT.md`: header line, the `##` sections in the exact order and names, step IDs `NODE/s1...` consecutive and 3 to 5, step-down targets that exist in `nodes.json` or are `ROOT-...` stubs or `stay (NODE)`, hard prerequisites match `edges.json`, band numbers match `nodes.json`. Reuse the parsing helpers already in `question-generation/export-player.js` where it exports them; do NOT edit `export-player.js` in this part. If a helper is not exported, copy the small logic and note it for Stiano.
2. `screensCheck.js`: checks a `screens.json` object. Reuse `validateBundle` rules from `export-player.js` if it can be called on screens alone; otherwise implement the rules listed in `UNDERSTAND-FIRST-SCREENS.md` ("Rules" section): 6 or more screens, at least one check, instruction line on every screen, the last screen is a recap, exactly one `ok` per check, a `why` on every choice, ids unique, targets exist, lure and twin pairs complete.
3. `teachingStyleCheck.js`: the understand-first rules that code CAN judge, on the screens: first screen shows the question and asks nothing to calculate; naming/marking the parts (a `tap`) comes before the first `rule`; a `check` appears before any screen with a `rule`; at least one screen shows when the rule does NOT apply (look for a screen id or `note` text field that the generator will set: `kind: "not-apply"`; define this optional field in `config.js` and document it); at least one spot-the-mistake check (`mistake` object with a `check`); no screen has more than one task (a screen may have only one of `tap`, `build`, `join`, `counters`, `check` as its main job, plus `reveal` buttons or `rule` as allowed by the format); the instruction line is under the length in `config.js` (e.g. 140 characters) and the child-wording limit (words per line, in config). Anything it cannot judge is NOT checked here (a later AI reviewer does that); do not guess.
4. `mistakeMapCheck.js`: every mistake has an id `NODE/mN`, a step that exists, `reveals` node ids that exist in `nodes.json`, and a feedback line.
5. `runAllChecks.js`: runs the checks above on a draft record, returns one `checks` object ready to store (`{ lessonFormat, screens, teachingStyle, mistakeMap, passed: boolean, failures: [...] }`). `passed` is false if any check has an error.

## Tests (`backend/test/lessonGenerator*.test.js`, `node --test`, no database, no network)
- The 6 gold lessons and their screens pass every checker (loop over them). If a gold lesson fails a rule, do NOT weaken the rule silently: report it with the file and rule, and ask whether the rule or the lesson is wrong (Stiano decides). Mark that case as a known exception in the test with a comment, only if it is a rule you are unsure of.
- Broken inputs fail with the right error code: missing section, wrong step id, bad step-down target, screen without instruction, two `ok` choices, check before tap missing, etc.
- `draftLogic` transitions, version numbers, the regeneration cap, gold lock.
- The fake store enforces one live row per node and unique versions.

## Do not
- Do not run the migration, touch other migrations, or edit any file with a Nzemia commit.
- Do not call any AI. Do not add an admin route or page yet.
- Do not edit `export-player.js`, the gold lessons, or `nodes.json`.

## Done when
`npm test` in `backend` passes, with the new tests included. One commit, e.g. `Lesson generator: lesson_drafts migration (not run), draft store with fake, lesson format and teaching-style checkers`.

## Report back
As in the overview. Also list any gold-lesson check failure, any helper you had to copy from `export-player.js`, and confirm the migration was NOT run.
