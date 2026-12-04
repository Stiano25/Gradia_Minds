# Task 9c: Lesson generator, part 3 of 5: the AI pipeline for one node (script only, no admin page)

Read `handover/vscode-prompts/09-admin-lesson-generator.md` first (shared rules, who may edit what) and `handover/admin-lesson-generator-plan.md` section 5. Needs 09a and 09b done: `git switch feat/admin-lesson-generator`, check `git log -1`.

## Goal
One function that turns a node id into a complete, checked draft, and a command-line script that runs it for one node. This is the proof that the pipeline can make a lesson that passes every check, BEFORE any admin page exists. If it cannot, we stop and show Stiano. Tests use a fake AI only. **Do not call a real AI provider in this task unless Stiano tells you to**; build everything so a real run is one command later.

## Read first
`backend/providers/contentProvider.js` (and the three provider files it imports), `backend/admin/services/stepContentService.js` (how the existing generator parses AI output, retries and tallies tokens), `backend/concept-brain/index.js`, `families.json` (is there KICD outcome text? what fields?), `nodes.json`, `edges.json`, `mistake-seeds.json`, `gold-lessons/` for the family, `backend/question-generation/export-player.js` (`buildNode`, `validateBundle`, `parseCheck`, `parseWeDo`), and what you built in 09a and 09b.

## What to build
### 1. Make the player bundle buildable from parts (small refactor, behaviour-preserving)
`export-player.js` (Claude and Stiano25 only, yours to edit) reads lesson and screens from files. Add and export `buildNodeFromParts({ mod, node, lessonText, screensObj, pool, edges, nodes, byId, warnings })` containing the existing build logic, and make `buildNode` call it. After the change `npm run player:export` must leave `frontend/public/player-data/*.json` byte-identical (check with `git diff --stat`) and existing tests pass. If it cannot be done without changing output, stop and report.

### 2. Provider choice per call (tiny, backward compatible)
`contentProvider.js` uses one global `GENERATION_PROVIDER`. Add an optional `options.provider` ('deepseek' | 'claude' | 'gemini') that overrides it for that call only; default behaviour unchanged. Test with fakes. (File has only Stiano25 commits: allowed.)

### 3. `backend/lessonGenerator/` additions (new files)
- `config.js` (extend): `callProviders` (A, B, C on 'deepseek'; D and E on 'claude' by default, because they must be a different provider from the writer; if the key for a provider is missing the pipeline stops with a clear error, it does NOT silently use the same provider), `maxRepairTries` (2), `maxTokensPerRun`, per-call `maxTokens`, `pricePerMillionTokens` per provider with `null` for input and output until Stiano confirms real prices (cost is then shown as "unknown", tokens always shown; do not invent prices), `fallbackGoldNodes` (['FRAC-7.02','WHL-7.15']), the context library (Kenya-ambitious, world, future/imagination; take the lists from `decision-g9-11-node-generation.md` and the gold lessons; do not invent real prices), the fact table path (use one if the repo has one, else an empty file `backend/lessonGenerator/factTable.json` with `[]` and a note: real prices must come from here or be marked "Imagine").
- `inputs.js`: `gatherInputs(nodeId, deps)`: node record, family, hard prerequisites with titles, the node's mistake seeds (`mistake-seeds.json` if it has any), KICD outcome text IF the repo stores it (report exactly where it found it, or that it is missing), knowledge-bank chunks through `knowledgeRetrieveService.retrieveLessonExemplars` imported lazily and wrapped so any failure gives an empty list, the family's gold lesson text and screens (or a fallback gold with a warning "no gold lesson for this family"), the context library and the previous version's reviewer note if regenerating.
- `prompts/`: one prompt builder file per call, each a pure function from inputs to `{ system, user }` text (no network). Prompts are plain text templates in the repo so Stiano can read and edit them.
  - A `lessonPrompt.js`: writes the lesson markdown per `FORMAT.md`, following the gold lesson. Must say: understand-first (assume the learner has never seen the concept), step boxes with ids, a crossed-out common mistake in I do with a margin note that lets the learner sense-check, two examples (A plain, B one layer harder), one typed You do check whose wrong answers come from this question's numbers, 2 to 3 We do items, mistake map with each mistake tied to a step and to real node ids from the list given (the model may ONLY use node ids from the list), re-teach options. Short plain child wording. Output the markdown only.
  - B `screensPrompt.js`: writes `screens.json` per `UNDERSTAND-FIRST-SCREENS.md` and `handover/player-test/understand-first-storyboard.md`: one idea per screen, a clear instruction line on every task screen, name and mark the parts first, why-same/why-different checks, let the learner find the rule before it is stated, a screen that shows when the rule does NOT apply (set `kind: "not-apply"` as defined in 09a), a spot-the-mistake check, calculation last, recap last; wrong choices come from the mistake map. Include the full format document and one gold screens file as the example. Output JSON only.
  - C `questionSpecPrompt.js`: writes the question spec per `spec/specSchema.md` from 09b: 13 templates (4 easy, 5 standard, 4 exam), 30 to 40 percent exam style, plain and word tagged, contexts mixed from the library, no repeated context, word stories with any price or measure start "Imagine" unless from the fact table, at least 3 different instruction wordings, distractors only from the mistake map, `answer` and `check` computed by different routes. Tell it plainly: if the node's answers are not a single number or fraction, return `{ "unsupported": true, "reason": "..." }`. Output JSON only.
  - D `solvePrompt.js`: gives ONLY the question texts (and the You do and We do questions), never the answers; asks for the final answer in the form a learner would type, JSON `{ id: answer }`.
  - E `teachingReviewPrompt.js`: gives the screens and lesson, the understand-first rules and the storyboard as the rubric; returns JSON `{ verdict: "pass" | "concerns", items: [{ where, rule, problem, suggestion }] }`. It judges only what code cannot: is it understandable from zero, one idea per screen really, wording short and plain, nothing assumed.
- `aiCall.js`: `callJson(label, promptParts, { provider, maxTokens, parse })` wraps `generateContent`, strips code fences, `JSON.parse` only (never evaluate), returns `{ ok, data, error }`; token usage tallied per call through `runWithGenerationUsage`/`getGenerationUsage`.
- `solveCompare.js`: pure. Compares D's answers to our computed answers using the existing marking (`mark`, `parseTyped` in `lib/answers.js`); returns per-question agree/disagree.
- `pipeline.js`: a RESUMABLE stage machine, because the hosted app runs on serverless functions with short time limits and cannot hold five slow AI calls in one request. Everything injected (`ai`, `store`, `now`) so tests use fakes.
  - `startDraft(nodeId, { store, createdBy, note })`: runs the guards (step 1 below), inserts a row with status `generating`, stage `lesson`, and returns it. No AI call.
  - `runNextStage(draftId, deps)`: makes AT MOST ONE AI call, saves the result (`lesson_md`, `screens`, `question_spec`, `pool`, `usage`, `stage_log`...) and moves `stage` on, then returns the row. A failed check is not an immediate failure: it saves the error list in `stage_log`, adds 1 to `stage_attempts`, and the NEXT call repeats the same stage as a repair with the errors appended, up to `maxRepairTries`; after that the draft becomes `failed_checks`. Stages with no AI call (`bundle`) run together with the next AI stage's request. Calling it on a draft that is not `generating` returns it unchanged. Calling it twice at once must not run a stage twice (compare-and-set on `stage` and `stage_attempts` in the store; add that to the store and fake store in 09a's files if missing).
  - `generateNodeDraft(nodeId, deps)`: `startDraft`, then loops `runNextStage` until the status is no longer `generating`. Used by the script and by tests.
  The stages, in order:
  1. `assertLocked`, `nodeIsGeneratable`, `canRegenerate` from 09a. If `LESSON_GENERATOR_ENABLED` is not exactly `true`, throw code `GENERATOR_DISABLED` (read through a function so tests can set it).
  2. `gatherInputs`.
  3. Call A, then `lessonFormatCheck`; on errors, repair (call again with the error list appended) up to `maxRepairTries`, then record `failed_checks`.
  4. Call B, then `screensCheck` and `teachingStyleCheck`, same repair loop.
  5. Call C, then `specValidate`; on `unsupported` or `UNSUPPORTED_ANSWER_TYPE`, store the draft as `failed_checks` with the reason "needs a hand-written template" and stop (cheap exit). Otherwise `specToModule`, `buildAndValidate`.
  6. Call D on a different provider; `solveCompare`. Any disagreement is a hard failure listed with the question id.
  7. Build the bundle with `buildNodeFromParts`, then `validateBundle`. Store it as `player_json`.
  8. Call E; store `ai_review`. A "concerns" verdict does not block; it is shown to the reviewer.
  9. `runAllChecks` result stored in `checks`. Status `needs_review` only if every hard check passed; otherwise `failed_checks`. Always save the draft (even failed) with usage, providers and the list of failures, so nothing is lost.
  10. Stop early with status `failed_checks` and reason `COST_CAP` if `maxTokensPerRun` is exceeded.
  Return the stored row.
- `scripts` file `backend/scripts/generate-lesson-draft.js`: `node scripts/generate-lesson-draft.js <NODE-ID> [--fake] [--out <dir>]`. `--fake` uses a built-in fake AI that returns the gold lesson, screens and spec for a gold family node renamed (only to prove wiring). `--out` writes the draft as JSON files into a folder instead of the database (default `backend/lessonGenerator/local-drafts/<NODE>/`, which contains a `.gitignore` with `*` so nothing is committed). Without `--out` it uses the real store and refuses to run if `LESSON_GENERATOR_ENABLED` is not `true`. Print a short summary: status, failures, tokens per call, cost (or "price not set").

## Tests (`node --test`, fake AI, fake store, no network)
- Happy path with a scripted fake AI: status `needs_review`, `player_json` valid, usage tallied, D agreed.
- `runNextStage` makes at most one AI call per call (assert with a counting fake); two concurrent calls on the same stage run it once; a draft left half-done can be resumed from its saved stage.
- Each failure path stores a `failed_checks` draft with the right reason: bad lesson format after repairs, screens fail teaching style, `unsupported` spec, a D disagreement (fake AI answers one question wrongly), provider key missing, cost cap, gold node refused, disabled flag, regeneration cap, repair succeeds on the second try.
- The writer and the checker providers differ (assert the calls were made with different providers).
- `callJson` rejects non-JSON and code-looking text without evaluating anything.
- `npm run player:export` output unchanged (byte-identical player-data), existing tests pass.

## Do not
- Do not call a real AI, run SQL, add routes or pages, or edit any file with a Nzemia commit. Do not write into `frontend/public/player-data/` or `concept-brain/lessons/` from the pipeline: drafts go only to the store (or the local drafts folder).
- Do not touch the 6 gold nodes' files.

## Done when
`npm test` passes; one commit, e.g. `Lesson generator pipeline: gather inputs, five AI calls with repair loop, independent solve on another provider, draft saved with checks and usage (fake AI only)`.

## Report back
As in the overview. Also: where the KICD outcome text and fact table were (or were not) found; which families have no gold lesson (so the fallback applies); the exact command Stiano runs for a first real attempt, for example `LESSON_GENERATOR_ENABLED=true node scripts/generate-lesson-draft.js FRAC-7.05 --out local-drafts`, and which env keys must be set (names only, never values). The first real run is waiting for Stiano's go-ahead and AI spend.
