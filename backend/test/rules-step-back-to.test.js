import test from 'node:test';
import assert from 'node:assert/strict';
import * as realMap from '../engine/skillMap/index.js';
import { recordRound, stepBackTarget, noteStepBack, shouldPark, START_EASE } from '../engine/rules/path.js';

const DAY = 24 * 3600000;
const bad = { correct: false, hinted: false };
const fin = () => ({
  status: 'finished', stageIndex: 2, whyAsked: true, review: { intervalMs: DAY, ease: START_EASE, dueAt: null, count: 0 },
  rounds: [{ correct: true, hinted: false, at: 1, stageIndex: 2 }, { correct: true, hinted: false, at: 2, stageIndex: 2 }]
});
const wrong3 = (step) => [bad, bad, bad].reduce((st, r, i) => recordRound(step, st, r, 1000 + i), undefined);

const ROUTES = {
  '2A3': ['2W2', '2W3'], '2A6': ['2W2', '2W3'], '2S5': ['2W2', '2W3'],
  '3A2': ['3W2', '3W3'], '3A5': ['3W2', '3W3'], '3S2': ['3W2', '3W3']
};

for (const [id, [first, second]] of Object.entries(ROUTES)) {
  test(`${id}: 3 wrong rounds step back to place value, not facts`, () => {
    const step = realMap.getStep(id);
    assert.deepEqual(step.stepBackTo, [first, second]);
    const states = { [id]: wrong3(step) };
    assert.equal(stepBackTarget(realMap, step, states, 5000).id, first);
    states[first] = fin();
    assert.equal(stepBackTarget(realMap, step, states, 5000).id, second);
  });

  test(`${id}: place value finished -> facts once, then park`, () => {
    const step = realMap.getStep(id);
    const states = { [id]: wrong3(step), [first]: fin(), [second]: fin() };
    const t = stepBackTarget(realMap, step, states, 5000);
    assert.ok(t && step.buildsOn.includes(t.id));
    assert.equal(shouldPark(realMap, step, states, 5000), false);
    // the facts step-back happens, then 3 fresh wrong rounds
    let st = noteStepBack(states[id], true);
    st = [bad, bad, bad].reduce((s2, r, i) => recordRound(step, s2, r, 2000 + i), st);
    const after = { ...states, [id]: st };
    assert.equal(stepBackTarget(realMap, step, after, 5000), null);
    assert.equal(shouldPark(realMap, step, after, 5000), true);
  });
}

test('other steps have no stepBackTo and keep buildsOn routing', () => {
  const withField = realMap.SKILL_STEPS.filter((s) => s.stepBackTo).map((s) => s.id).sort();
  assert.deepEqual(withField, Object.keys(ROUTES).sort());
  const step = realMap.getStep('2A7');
  const t = stepBackTarget(realMap, step, { '2A7': wrong3(step) }, 5000);
  assert.equal(t.id, step.buildsOn[0]);
});

test('invalid stepBackTo ids (unknown, later in the map) fall back to buildsOn', () => {
  const base = realMap.getStep('2A3');
  const unknown = { ...base, stepBackTo: ['NOPE'] };
  const later = { ...base, stepBackTo: ['3W2'] };
  for (const step of [unknown, later]) {
    const t = stepBackTarget(realMap, step, { '2A3': wrong3(base) }, 5000);
    assert.equal(t.id, '2A1');
  }
});
