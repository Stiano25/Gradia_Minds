# Task 9b: Lesson generator, part 2 of 5: question template spec and safe interpreter

Read `handover/vscode-prompts/09-admin-lesson-generator.md` first (shared rules, who may edit what) and `handover/admin-lesson-generator-plan.md` section 2. Needs part 09a done: `git switch feat/admin-lesson-generator` and check `git log -1`.

## Goal
Let an AI describe the questions for a node as DATA (a JSON "spec"), and let our code turn that spec into the same kind of template module the hand-written gold nodes use, so the existing pool builder and validator run on it unchanged. **No AI-written code is ever executed.** Done means: a hand-written example spec rebuilds a full pool of 13 that passes the validator rules, and bad specs are rejected with clear errors.

## Read first
`backend/question-generation/README.md` (all), `lib/engine.js` (`assemble`, `buildPool`, `rebuild`, `freshQuestions`), `lib/answers.js` (`rat`, `format`, `formatDecimal`, `equal`, `acceptedForms`, `mark`), `lib/rng.js`, `validate.js` (`validatePool`, `loadBrain`), and two gold template modules: `templates/DEC-7.03.js` and `templates/INT-9.02.js`. Note the module shape: `{ nodeId, displayStyle, steps, mistakes, templates: [{ id, band, kind, wording, sample(rng) -> params, build(params) -> { wording, context?, parts: [{ label?, prompt, marks?, answer, check, distractors: [{ value, mistake }] }] } }] }`.

## What to build (all new files; folder `backend/question-generation/spec/`)
1. `specSchema.md`: the spec format, in plain words, with one full example. It is also what the AI prompt in part 09c will quote, so keep it short and exact.
2. `expr.js`: a small, safe expression language. A hand-written tokenizer and recursive-descent parser. No `eval`, `Function`, `vm`, `new Function`, regex-built code or dynamic `import`. Exact rational arithmetic (use `rat` or BigInt-based fractions already in `lib/answers.js`; no floating point in answers). Supported: integers and decimals as exact rationals, parameter names, `+ - * /`, unary minus, `^` with a small whole-number exponent, parentheses, and functions `gcd(a,b)`, `lcm(a,b)`, `min`, `max`, `abs`, `floor`, `round(x, places)`, `pct(x, p)` (p percent of x), `share(total, a, b, which)` (ratio shares, `which` is 0 or 1 etc.; decide the smallest useful set by reading the node families), `frac(n,d)`. Hard limits from `spec/config.js`: expression length, nesting depth, exponent size, number size; exceeding a limit is an error, never a hang.
3. `spec/config.js`: all limits and lists: max parameters, max expression length, allowed answer types (v1: `rat` only), allowed formats for placeholders, allowed bands, required counts (4 easy, 5 standard, 4 exam), max sample retries.
4. `specValidate.js`: checks a spec object before it is used: shape, every id unique and prefixed with the node id, bands and counts, every expression parses, every parameter used exists, `answer` and `check` expressions are both present and **not the same text** (the check must be a different route to the same value), every distractor names a mistake that exists in the node's mistake map, no distractor equals the answer, placeholders in prompts all resolve. Returns `{ ok, errors: [{code, where, message}] }`.
5. `specToModule.js`: `specToModule(spec, { node, mistakes, steps, displayStyle })` returns a template module in exactly the shape above. For each spec template it creates `sample(rng)` (draws each parameter by its rule: `int` range, `choice` list, `derived` expression; retries until the template's constraints hold, up to the cap, then throws a clear error) and `build(params)` (fills the prompt placeholders using the allowed formats `int`, `dec1`, `dec2`, `dec3`, `frac`, `mixed`, `money` (writes `KSh 12.50`); evaluates `answer`, `check`, and distractor expressions into typed `rat` answers; takes distractors in order, skipping any equal to the answer or already taken, up to 3). Word questions: a template with `kind: "word"` carries a `contexts` list; the module picks one deterministically from `params`; a price or measure must begin the story with "Imagine" unless the spec marks it `factChecked: true` (add that rule to `specValidate.js`).
6. `proveSpec.js`: `buildAndValidate(spec, deps)` returns the pool and the validator result by calling the existing `buildPool` and `validatePool` on the module (import them; if `validatePool` needs `goldText` or a brain, take them as arguments and document what to pass for a generated node: use the generated lesson text). Do not copy the validator logic.
7. Unsupported answers: if a node's questions need an answer type outside `config.allowedAnswerTypes` (lists, expressions with letters, prime products), `specValidate` returns the error code `UNSUPPORTED_ANSWER_TYPE` and the message says "this node needs a hand-written template". The pipeline (09c) will mark such nodes that way and skip them. Do not try to support those types in v1.

## Edits to existing files
Allowed only if tiny and behaviour-preserving, in files with no Nzemia commit (check `git log`): export a helper from `lib/engine.js` or `validate.js` if you need to. Run the existing tests before and after; the 6 gold pools must come out byte-identical (`npm run questions:build` then `git diff --stat backend/question-generation/pools` shows no change).

## Proof (the main test)
Write `backend/question-generation/spec/examples/DEC-7.03.example.json`: a spec for DEC-7.03 (multiply a decimal by a decimal) using its REAL mistake map from `templates/DEC-7.03.js`, with 13 templates (4/5/4) like the gold ones. Test (in `backend/test/questionSpec.test.js`):
- `specValidate` passes it; `specToModule` + `buildAndValidate` give a pool of exactly 13, 4/5/4, with 0 validator errors; every answer equals its check; typing each distractor is recognised as its mistake; `freshQuestions` works on the module.
- Build twice: identical output (seeded by node id).
- Negative tests: unknown function, unknown parameter, expression too long, exponent too big, answer text equal to check text, distractor mistake missing from the map, wrong band counts, duplicate ids, a spec containing text that looks like code (`process.exit()`, backticks, `${}`, `require`) is only ever treated as a failed parse and nothing runs. Include a test that proves `eval`/`Function` are not used in `spec/*.js` (a grep over the source text of those files is enough).
- A second small example for a different family to prove it is not DEC-specific (for instance a percentage or integer node with a money word question using `money` and "Imagine").

## Do not
- Do not run AI. Do not add routes, pages or database code. Do not touch any file with a Nzemia commit. Do not change gold pools, templates, lessons or `nodes.json`.

## Done when
`npm test` in `backend` passes including the new tests; `npm run questions:validate` still reports the same as before (0 errors); one commit, e.g. `Question spec: safe expression language, spec validator and spec-to-module builder, proven on DEC-7.03`.

## Report back
As in the overview. Also say which expression functions you chose and why, and which answer types are NOT supported yet.
