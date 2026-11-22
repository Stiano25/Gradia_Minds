import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseWay, buildActivity } from '../engine/rules/activity.js';
import { getStep } from '../engine/skillMap/index.js';

const step = getStep('1C1');

test('way choice: A first, then the first way not yet clean, then the least used', () => {
  assert.equal(chooseWay(step, null).way, 'A');
  assert.equal(chooseWay(step, { waysClean: { A: 1, B: 0, C: 0 } }).way, 'B');
  assert.equal(chooseWay(step, { waysClean: { A: 1, B: 1, C: 0 } }).way, 'C');
  assert.equal(chooseWay(step, { waysClean: { A: 2, B: 1, C: 1 } }).way, 'B');
});

test('way choice: carries template and wayMode, and a step without ways data gets none', () => {
  const w = chooseWay(step, null);
  assert.equal(w.template, 'drag');
  assert.equal(w.wayMode, 'sort');
  assert.equal(chooseWay({ id: 'nope' }, null), null);
});

test('way choice: activity items carry way and keep their own mode', () => {
  const a = buildActivity(step, null, { grade: 1, seed: 3 });
  assert.equal(a.items.filter((i) => i.mode !== 'show').length, 10);
  // section 1 (and 3) use the first way; section 2 uses the other way
  for (const i of a.items) {
    if (i.section === 2) assert.notEqual(i.way, 'A');
    else {
      assert.equal(i.way, 'A');
      assert.equal(i.template, 'drag');
    }
    assert.ok(['try', 'alone', 'show'].includes(i.mode));
  }
});
