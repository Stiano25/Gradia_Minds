import test from 'node:test';
import assert from 'node:assert/strict';
import * as map from '../engine/skillMap/index.js';
import { buildActivity, chooseWays } from '../engine/rules/activity.js';

const WAYS_STEPS = ['1C1', '1C2', '1C3'];
const plainStep = map.SKILL_STEPS.find((s) => s.stages.length && s.grade === 1 && !chooseWays(s, null).length);
const counted = (a) => a.items.filter((i) => i.mode !== 'show');
const build = (step, seed, showMe = true) => buildActivity(step, null, { grade: step.grade, showMe, seed });

const checkShape = (step, a) => {
  assert.equal(counted(a).length, 10, `${step.id}: counted items`);
  const sizes = [1, 2, 3].map((n) => counted(a).filter((i) => i.section === n).length);
  assert.deepEqual(sizes, [4, 4, 2], `${step.id}: section sizes`);
  assert.ok(a.items.every((i) => [1, 2, 3].includes(i.section)), `${step.id}: every item has a section`);
  assert.equal(new Set(a.items.map((i) => i.id)).size, a.items.length, `${step.id}: item ids unique`);
};

test('a non-ways step: 10 counted items in sections 4/4/2, one show demo, unique ids', () => {
  assert.ok(plainStep, 'a Grade 1 step without ways data exists');
  for (const seed of [1, 2, 3]) {
    const a = build(plainStep, seed);
    checkShape(plainStep, a);
    assert.equal(a.items.filter((i) => i.mode === 'show').length, 1);
    assert.equal(a.items[0].mode, 'show');
    assert.equal(build(plainStep, seed, false).items.filter((i) => i.mode === 'show').length, 0);
  }
});

for (const id of WAYS_STEPS) {
  test(`${id}: 10 counted items in 4/4/2, two kinds, a show leads the first item of each new kind`, () => {
    const step = map.getStep(id);
    for (const seed of [1, 2, 3]) {
      const a = build(step, seed);
      checkShape(step, a);
      const ways = new Set(a.items.map((i) => i.way));
      assert.ok(ways.size >= 2, `${id}: uses ${[...ways]}`);
      const seen = new Set();
      a.items.forEach((item, k) => {
        if (seen.has(item.way)) return;
        seen.add(item.way);
        if (item.mode === 'show') return;
        assert.equal(a.items[k - 1]?.mode, 'show', `${id}: no show before the first ${item.way} item`);
      });
      assert.equal(a.items.filter((i) => i.mode === 'show').length, 2);
      // without show me, the second kind still gets its own demo
      assert.equal(build(step, seed, false).items.filter((i) => i.mode === 'show').length, 1);
    }
  });
}

test('two seeds give different activities for the same step (ids do not carry the seed, so the item content differs)', () => {
  const body = (a) => JSON.stringify(a.items.map(({ id, ...rest }) => rest));
  for (const step of [...WAYS_STEPS.map((id) => map.getStep(id)), plainStep]) {
    assert.notEqual(body(build(step, 1)), body(build(step, 2)), `${step.id}: seeds 1 and 2 build the same items`);
  }
});
