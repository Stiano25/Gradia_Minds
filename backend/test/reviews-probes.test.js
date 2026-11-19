// B8: probes (memory questions from earlier steps inside a later activity) and saved review answers.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as map from '../engine/skillMap/index.js';
import { buildActivity, MAX_PROBES_PER_ACTIVITY } from '../engine/rules/activity.js';
import { createStepPathService } from '../learner/services/stepPathService.js';

const DAY = 24 * 3600 * 1000;
const fakeStore = (initial = {}) => {
  const rows = new Map(Object.entries(initial));
  return { rows, load: async (id) => JSON.parse(JSON.stringify(rows.get(id) || {})), save: async (id, changed) => rows.set(id, { ...(rows.get(id) || {}), ...JSON.parse(JSON.stringify(changed)) }) };
};
const finished = (id, dueAt = 99 * DAY) => {
  const last = map.getStep(id).stages.length - 1;
  return { status: 'finished', stageIndex: last, whyAsked: true, review: { intervalMs: DAY, ease: 2.5, dueAt, count: 0, checkpoint: 0, finishedAt: 1 },
    rounds: [{ correct: true, hinted: false, at: 1, stageIndex: last }, { correct: true, hinted: false, at: 2, stageIndex: last }] };
};
const learning = () => ({ status: 'learning', stageIndex: 0, whyAsked: false, showMeDone: true, review: { intervalMs: 0, ease: 2.5, dueAt: null, count: 0 }, rounds: [{ correct: true, hinted: false, at: 1, stageIndex: 0 }] });
const recorder = () => {
  const created = [];
  const mastery = [];
  return { created, mastery, create: async (r) => { created.push(r); return r; }, applyMastery: async (a) => { mastery.push(a); } };
};

test('probes: at most 2 per activity (cap 3), never in section 1 or on a demo, marked with fromStep', () => {
  const step = map.getStep('1C1');
  const earlier = ['1C0', '1C2', '1C3', '1C4'].map((id) => map.getStep(id));
  const a = buildActivity(step, learning(), { grade: 1, showMe: true, seed: 7, probeSteps: earlier });
  const probes = a.items.filter((i) => i.probe);
  assert.ok(probes.length >= 1 && probes.length <= 2 && probes.length <= MAX_PROBES_PER_ACTIVITY);
  for (const p of probes) {
    assert.ok(p.section >= 2, 'never in section 1');
    assert.notEqual(p.mode, 'show');
    assert.ok(earlier.some((e) => e.id === p.fromStep));
  }
  assert.equal(a.items.filter((i) => i.mode !== 'show').length, 10, 'still 10 counted questions');
  const none = buildActivity(step, learning(), { grade: 1, seed: 7 });
  assert.equal(none.items.some((i) => i.probe), false, 'no probe steps, no probes');
});

test('getNext probes the needed earlier step, but not in the first activity of a step', async () => {
  const store = fakeStore({ kid: { '1C0': finished('1C0'), '1C1': learning() } });
  const svc = createStepPathService(store, { attemptStore: recorder() });
  const next = await svc.getNext('kid', 1, 5 * DAY);
  assert.equal(next.stepId, '1C1');
  const probes = next.activity.items.filter((i) => i.probe);
  assert.ok(probes.length >= 1);
  assert.ok(probes.every((p) => p.fromStep === '1C0'));
  const fresh = createStepPathService(fakeStore({ kid: { '1C0': finished('1C0') } }), { attemptStore: recorder() });
  const first = await fresh.getNext('kid', 1, 5 * DAY);
  assert.equal(first.activity.items.some((i) => i.probe), false);
});

test('a wrong probe is saved for the earlier step, marks it for a 1-day review, and does not change this round', async () => {
  const probe = { mode: 'review', probe: true, fromStep: '1C0', correct: false, hinted: false, interactionType: 'choice' };
  const mine = [{ mode: 'youDo', correct: true, hinted: false, interactionType: 'choice' }];
  const run = async (items) => {
    const rec = recorder();
    const store = fakeStore({ kid: { '1C0': finished('1C0'), '1C1': learning() } });
    const svc = createStepPathService(store, { attemptStore: rec });
    const res = await svc.submitRound('kid', 1, { stepId: '1C1', correct: true, hinted: false, items }, 7 * DAY);
    return { rec, res, store };
  };
  const withProbe = await run([...mine, probe]);
  const without = await run(mine);
  assert.deepEqual(withProbe.res.state.rounds, without.res.state.rounds, 'probe is not a round result');
  assert.equal(withProbe.res.state.stageIndex, without.res.state.stageIndex);
  const saved = withProbe.rec.created.filter((r) => r.learningOutcomeKey === 'step:1C0');
  assert.equal(saved.length, 1);
  assert.equal(saved[0].correct, false);
  assert.equal(saved[0].independent, true);
  assert.equal(withProbe.rec.created.filter((r) => r.learningOutcomeKey === 'step:1C1').length, 1);
  const earlier = withProbe.store.rows.get('kid')['1C0'];
  assert.equal(earlier.review.checkpoint, 0);
  assert.equal(earlier.review.dueAt, 7 * DAY + DAY);
});

test('a probe for a step this one does not need is ignored', async () => {
  const rec = recorder();
  const store = fakeStore({ kid: { '1C0': finished('1C0'), '1C1': learning() } });
  const svc = createStepPathService(store, { attemptStore: rec });
  await svc.submitRound('kid', 1, { stepId: '1C1', correct: true, hinted: false, items: [{ mode: 'review', probe: true, fromStep: '1C4', correct: false }] }, 7 * DAY);
  assert.equal(rec.created.length, 0);
});

test('submitReview saves its answers as review evidence and a wrong review goes back to 1 day', async () => {
  const rec = recorder();
  const store = fakeStore({ kid: { '1C0': finished('1C0', 5 * DAY) } });
  const svc = createStepPathService(store, { attemptStore: rec });
  const items = [{ mode: 'review', correct: true, hinted: false, interactionType: 'choice' }, { mode: 'review', correct: false, hinted: false, interactionType: 'drag' }];
  const res = await svc.submitReview('kid', 1, { stepId: '1C0', correct: false, hinted: false, items }, 6 * DAY);
  assert.equal(rec.created.length, 2);
  assert.ok(rec.created.every((r) => r.learningOutcomeKey === 'step:1C0' && r.phase === 'main' && r.independent === true && r.evidenceDay));
  assert.equal(rec.mastery.length, 1);
  assert.equal(res.state.status, 'finished');
  assert.equal(res.state.review.dueAt, 7 * DAY);
});
