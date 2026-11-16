import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SKILL_STEPS } from '../engine/skillMap/index.js';
import { WAYS_GRADE_1 } from '../engine/skillMap/waysGrade1.js';

// The Grade 1 steps that declare `ways` must be exactly the steps with a spec in the app (one spec covers A, B and C).
const text = readFileSync(new URL('../../frontend/src/engine/ways/stepContent.ts', import.meta.url), 'utf8');
const specIds = [...text.matchAll(/^ {2}'(1[CWAS]\d)': \{/gm)].map((m) => m[1]);

test('every Grade 1 step with ways has a content spec, and every spec has a step with ways', () => {
  const declared = SKILL_STEPS.filter((s) => s.grade === 1 && s.ways).map((s) => s.id);
  assert.ok(declared.length > 0);
  assert.deepEqual([...specIds].sort(), [...declared].sort());
});

test('a step with ways declares all three, each in the ways data', () => {
  for (const s of SKILL_STEPS.filter((x) => x.grade === 1 && x.ways)) {
    assert.deepEqual(s.ways, ['A', 'B', 'C'], s.id);
    assert.deepEqual(Object.keys(WAYS_GRADE_1[s.id].ways), ['A', 'B', 'C'], s.id);
  }
});

test('activity items carry the step id, so the app can find the spec', async () => {
  const { buildActivity } = await import('../engine/rules/activity.js');
  const a = buildActivity(SKILL_STEPS.find((s) => s.id === '1C6'), null, { grade: 1, seed: 2 });
  for (const i of a.items) assert.equal(i.stepId, '1C6');
});
