import test from 'node:test';
import assert from 'node:assert/strict';
import { SKILL_STEPS, getStep, waysForStep } from '../engine/skillMap/index.js';
import { WAYS_GRADE_2 } from '../engine/skillMap/waysGrade2.js';
import { WAYS_GRADE_3 } from '../engine/skillMap/waysGrade3.js';

const MODES = { drag: ['match', 'sort', 'group', 'build'], tap: ['count', 'pick', 'build'], draw: ['ring', 'line'], story: ['drag', 'tap'] };
const order = new Map(SKILL_STEPS.map((s, i) => [s.id, i]));
const GRADES = [[2, WAYS_GRADE_2], [3, WAYS_GRADE_3]];

for (const [grade, WAYS] of GRADES) {
  test(`every Grade ${grade} step has three ways`, () => {
    const ids = SKILL_STEPS.filter((s) => s.grade === grade).map((s) => s.id);
    assert.deepEqual(Object.keys(WAYS).sort(), [...ids].sort());
    for (const id of ids) assert.deepEqual(Object.keys(WAYS[id].ways), ['A', 'B', 'C'], id);
  });

  test(`Grade ${grade}: each way names a known template and mode, and has an idea`, () => {
    for (const [id, e] of Object.entries(WAYS)) {
      for (const [w, v] of Object.entries(e.ways)) {
        assert.ok(MODES[v.template], `${id}${w} template`);
        assert.ok(MODES[v.template].includes(v.mode), `${id}${w} mode ${v.template}/${v.mode}`);
        assert.ok(v.idea.length > 10, `${id}${w} idea`);
      }
      assert.ok(e.hard.length > 0 && e.wrong.length > 0, id);
      for (const x of e.wrong) assert.ok(x.when && x.means, `${id} wrong entry`);
    }
  });

  test(`Grade ${grade}: step-back targets exist and come earlier`, () => {
    for (const [id, e] of Object.entries(WAYS)) {
      assert.ok(e.stepBack.length > 0, `${id} has a step-back`);
      for (const t of e.stepBack) {
        assert.ok(getStep(t), `${id} -> ${t} exists`);
        assert.ok(order.get(t) < order.get(id), `${id} -> ${t} is earlier`);
      }
    }
  });
}

test('waysForStep finds steps in all three grades', () => {
  assert.ok(waysForStep('1C1') && waysForStep('2A3') && waysForStep('3D2'));
  assert.equal(waysForStep('nope'), null);
});
