import test from 'node:test';
import assert from 'node:assert/strict';
import { SKILL_STEPS, getStep } from '../engine/skillMap/index.js';
import { WAYS_GRADE_1 } from '../engine/skillMap/waysGrade1.js';

const MODES = { drag: ['match', 'sort', 'group', 'build'], tap: ['count', 'pick', 'build'], draw: ['ring', 'line'], story: ['drag', 'tap'] };
const order = new Map(SKILL_STEPS.map((s, i) => [s.id, i]));

test('every Grade 1 step except the added 1C0 has three ways', () => {
  const ids = SKILL_STEPS.filter((s) => s.grade === 1 && s.id !== '1C0').map((s) => s.id);
  assert.deepEqual(Object.keys(WAYS_GRADE_1).sort(), [...ids].sort());
  for (const id of ids) assert.deepEqual(Object.keys(WAYS_GRADE_1[id].ways), ['A', 'B', 'C'], id);
});

test('each way names a known template and mode, and has an idea', () => {
  for (const [id, e] of Object.entries(WAYS_GRADE_1)) {
    for (const [w, v] of Object.entries(e.ways)) {
      assert.ok(MODES[v.template], `${id}${w} template`);
      assert.ok(MODES[v.template].includes(v.mode), `${id}${w} mode ${v.template}/${v.mode}`);
      assert.ok(v.idea.length > 10, `${id}${w} idea`);
    }
    assert.ok(e.hard.length > 0 && e.wrong.length > 0, id);
  }
});

test('step-back targets exist and come earlier', () => {
  for (const [id, e] of Object.entries(WAYS_GRADE_1)) {
    for (const t of e.stepBack) {
      assert.ok(getStep(t), `${id} -> ${t} exists`);
      assert.ok(order.get(t) < order.get(id), `${id} -> ${t} is earlier`);
    }
  }
});

test('only Grade 1 steps declare ways (the lesson UI reports a way only for those)', () => {
  assert.ok(SKILL_STEPS.filter((s) => s.ways).every((s) => s.grade === 1));
});
