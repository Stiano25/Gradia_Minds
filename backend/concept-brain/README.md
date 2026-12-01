# Concept brain (Grade 7-9 Maths)

Machine-readable version of the reviewed Grade 7-9 Maths ladders: 29 families, their nodes (steps), the prerequisite links between nodes, question-band targets, mistake seeds and the seven word-question roles. Status of every node is `draft`. It is a separate store from the knowledge bank. Nothing in the app reads it yet.

Words: family = one staircase for one concept; node = one small skill on it; level = grade and order in the family (`9.4`); band = easy, standard or exam-style questions.

## Files

| File | What it is |
|---|---|
| `source/g7-9-ladders.md`, `source/draft-g7-9-families.md` | Verbatim copies of the reviewed handover files. They are the build source. Edit them (or `cross-link-map.json`), never the JSON. |
| `cross-link-map.json` | Hand-curated table that resolves every free-text cross-family reference to a node. |
| `families.json`, `nodes.json`, `edges.json`, `mistake-seeds.json`, `word-roles.json` | Generated. Do not edit by hand. |
| `validation-exceptions.json` | Reasoned exceptions to the validator (start empty). |
| `build.js`, `validate.js`, `index.js` | Build script, validator, read-only query API. |
| `gap-stubs-report.md` | Generated list of the gap stubs (skills assumed but not taught) for review. |

## Rebuild and validate

From `backend/`:

    npm run brain:build       # node concept-brain/build.js
    npm run brain:validate    # node concept-brain/validate.js [--json]
    node --test test/conceptBrain.test.js

`build.js` is deterministic (same input, byte-identical output). It never guesses: it fails, writing nothing, if a reference in the ladders is not a key in `cross-link-map.json`, if a map key is unused, or if a map value is not an existing node.
`validate.js` exits 1 on any error. It re-parses `source/*.md` with its own parser and checks the JSON against it.

IDs are permanent labels: when a node is inserted later, never renumber the others.

## cross-link-map.json

`{ "<Family name>: <skill text without (H)/(S)>": value, ... }` where value is:
- a node id, for example `"FRAC-7.05"`;
- `"STUB:<slug>"`, which creates a root stub `ROOT-<slug>`. For keys starting `G1-6 root:` the stub is a plain Grade 1-6 skill (`gap` false). For a family prefix it is a Grade 7+ skill missing from that family (`gap` true, `claimedFamilyId` set);
- an array of the above, when one reference names several skills.

The prefix is the family name without its trailing bracket, as the ladders write it. Reserved key `rootAliases`: array of `{ key, mergedInto, reason }` listing every place two near-duplicate root skills were merged.

## Schemas

- `families.json`: `{ id, code, name, order, kicd, notAppTestable, notes }`. `id` equals `code` (WHL ... PROB). `notAppTestable` is the paragraph text or null. `notes` is an array of source lines that fit no other field.
- `nodes.json`: `{ id, kind, familyId, [claimedFamilyId], grade, order, level, name, onMainPath, sourceCheck, schoolOrder, [gap], [bands], status }`. `kind` is `node`, `refresher` (grade 6, order 0, level `R.1`), `fixup` (not on the main path) or `root` (grade 0, `familyId` null, `level` null, no `bands`). `claimedFamilyId` and `gap` exist only on roots. `sourceCheck` is `kicd` or `innodems-unchecked` (null on roots). `schoolOrder` is the KICD sub-strand order within a grade (`1, 2, 3, ...`, restarting in each grade; `null` for Grade 6 refreshers and roots). `bands` is `{ easy, standard, exam }`: node 4/5/4, refresher 4/5/3, fix-up 3/4/3. Id is `FAMILY-grade.order` (`POW-9.04`), `FAMILY-R.01` or `ROOT-slug`. Sorted by family, grade, order, roots last.
- `edges.json`: `{ from, to, type, note }`. `from` is the prerequisite. `type` is `hard` or `soft`. Sorted by `to`, then `from`.
- `mistake-seeds.json`: `{ familyId, wrong, reveals, raw }`. Family-level seeds only: `reveals` are node ids the wrong answer points to. The per-node mistake map is generated later.
- `word-roles.json`: `{ id, name, meaning, example, colour, mark }`, the seven roles.
- `validation-exceptions.json`: `{ rule: "rising" | "cycle", from, to, reason }`. `rising` allows one edge to break the grade/order rule. `cycle` leaves one soft edge out of the cycle check. Both are listed in the validator report.

## Query API (`index.js`, ES modules, pure after load)

`getNode(id)`, `getFamily(id)`, `ladder(familyId)`, `prerequisites(id, { type })` and `dependents(id, { type })` (return edge records, `type` optional), `allPrerequisites(id)` (hard only, transitive, prerequisites first), `stepDownPath(id)` (hard prerequisites nearest first, roots last), `mistakeSeeds(familyId)`, `wordRoles()`. Returned objects are frozen.

Word roles carry `colour` (fills and highlights, Okabe-Ito) and `markColour` (lines, circles, boxes; at least 3:1 contrast on white and on #FAF7F0, checked by the validator).
