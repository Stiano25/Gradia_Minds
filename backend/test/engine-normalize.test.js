import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateEnginePlan, normalizePlanEntry, buildEnginePlanPrompt } from '../engine/planner.js';

const outcomes = ['Outcome one'];
const run = (entry, gradeNumber = 3) => validateEnginePlan({ items: [entry] }, { outcomes, gradeNumber });

const CASES = [
  { key: 'fractions', alias: 'fractions', body: { tool: 'fraction_of_group', task: 'group_share' } },
  { key: 'groups', alias: 'groups', body: { tool: 'equal_groups', task: 'groups_equal' } },
  { key: 'place', alias: 'place_value', body: { tool: 'bundles', task: 'build' } },
  { key: 'sense', alias: 'number_sense', body: { tool: 'counting', task: 'count_line' } },
  { key: 'word', alias: 'word_problem', body: { storyType: 'taking_away', ladderLevel: 3, representation: 'pictorial' } }
];

for (const c of CASES) {
  const proper = { outcome: 1, story: 'A short story.', [c.key]: c.body };
  const expected = run(proper);
  test(`normalize ${c.key}: proper shape gives items`, () => {
    assert.ok(expected.items.length > 0);
    assert.deepEqual(normalizePlanEntry(proper), proper);
  });
  test(`normalize ${c.key}: method label with inline fields equals proper shape`, () => {
    for (const method of [c.key, c.alias.toUpperCase()]) {
      const entry = { outcome: 1, method, story: 'A short story.', thing: 'mango', ...c.body };
      const copy = JSON.parse(JSON.stringify(entry));
      assert.deepEqual(run(entry), expected);
      assert.deepEqual(entry, copy, 'input not mutated');
    }
  });
  test(`normalize ${c.key}: method label with nested fields equals proper shape`, () => {
    for (const nest of [c.key, 'params', 'item', 'numbers', 'details']) {
      const entry = { outcome: 1, method: c.alias, story: 'A short story.', [nest]: c.body };
      assert.deepEqual(run(entry), expected, nest);
    }
  });
}

test('normalize: tool id with no method maps to its section', () => {
  const expected = run({ outcome: 1, story: 's', fractions: { tool: 'fraction_of_group', task: 'group_share' } });
  assert.deepEqual(run({ outcome: 1, story: 's', tool: 'fraction_of_group', task: 'group_share' }), expected);
  assert.deepEqual(run({ outcome: 1, story: 's', method: 'fraction_of_group', tool: 'fraction_of_group', task: 'group_share' }), expected);
});

test('normalize: unknown real methods are still rejected and valid methods unchanged', () => {
  const bad = run({ outcome: 1, method: 'magic', show: { a: 14, b: 6 } });
  assert.equal(bad.items.length, 0);
  assert.match(bad.rejected[0].reason, /unknown method magic/);
  const entry = { outcome: 1, method: 'jump_back_to_ten', thing: 'mango', show: { a: 34, b: 8 } };
  assert.equal(normalizePlanEntry(entry), entry);
  assert.equal(normalizePlanEntry({ outcome: 1, method: null }).method, null);
});

test('prompt tells the AI not to set method for topic items', () => {
  const p = buildEnginePlanPrompt({ grade: 'Grade 3', gradeNumber: 3, strand: { name: 'Numbers' }, subStrand: { name: 'Fractions' } }, { title: 'T', outcomes });
  assert.match(p, /do NOT set "method"/);
});
