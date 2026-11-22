import test from 'node:test';
import assert from 'node:assert/strict';
import * as map from '../engine/skillMap/index.js';
import { buildActivity, buildReviewActivity, chooseWay } from '../engine/rules/activity.js';

// A step taught through ways must get the same way spec on a review as on a normal round,
// or the player falls back to a legacy tool that may draw nothing (a blank Grade 1 screen).
test('review items of a step with ways carry the way spec, like a normal round', () => {
  let checked = 0;
  for (const step of map.SKILL_STEPS) {
    if (!chooseWay(step, undefined)) continue;
    for (const grade of [1, 2, 3]) {
      const review = buildReviewActivity(step, { status: 'finished', rounds: [] }, { grade, seed: 1 });
      const round = buildActivity(step, undefined, { grade, seed: 1 });
      assert.ok(review.items.length > 0, `${step.id}: review has items`);
      for (const it of review.items) {
        assert.ok(it.way && it.template && it.stepId === step.id, `${step.id} g${grade}: review item has way, template and stepId`);
      }
      assert.ok(round.items.every((i) => i.way), `${step.id}: round items have a way`);
      checked += 1;
    }
  }
  assert.ok(checked > 0);
});

test('the Order by size review (1C3) uses the ways tool, not the legacy sorting tool', () => {
  const review = buildReviewActivity(map.getStep('1C3'), { status: 'finished', rounds: [] }, { grade: 1, seed: 1 });
  assert.ok(review.items.every((i) => i.way && i.template));
});

import { isPlayableActivity, createStepPathService } from '../learner/services/stepPathService.js';
import { buildActivity as build } from '../engine/rules/activity.js';

test('isPlayableActivity: empty, missing or undrawable items are not playable', () => {
  assert.equal(isPlayableActivity(null), false);
  assert.equal(isPlayableActivity({ items: [] }), false);
  assert.equal(isPlayableActivity({ items: [{ id: 'a' }] }), false);
  assert.equal(isPlayableActivity({ items: [{ id: 'a', tool: 'counting' }, {}] }), false);
  assert.equal(isPlayableActivity({ items: [{ id: 'a', tool: 'counting' }] }), true);
  assert.equal(isPlayableActivity({ items: [{ id: 'a', way: 'A', template: 'drag', stepId: '1C3' }] }), true);
});

test('every step, grade and mode in the real skill map builds a playable activity', () => {
  for (const step of map.SKILL_STEPS) for (const grade of [1, 2, 3]) for (const showMe of [true, false]) {
    assert.ok(isPlayableActivity(build(step, undefined, { grade, showMe, seed: 1 })), `${step.id} g${grade}`);
  }
});

test('the next activity the service serves is always playable', async () => {
  const svc = createStepPathService({ load: async () => ({}), save: async () => {} });
  for (const g of [1, 2, 3]) {
    const out = await svc.getNext('t', g, Date.now());
    assert.ok(out.type === 'none' || isPlayableActivity(out.activity));
  }
});
