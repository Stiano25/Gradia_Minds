import test from 'node:test';
import assert from 'node:assert/strict';
import { computeStepState, BKT_STATE_RULES, isFinishedState } from '../engine/rules/bktState.js';
import { isOpen, recordRound } from '../engine/rules/path.js';
import { createStepPathService } from '../learner/services/stepPathService.js';
import { SKILL_STEPS } from '../engine/skillMap/index.js';

const att = (n, { correct = true, day = 'd1', type = 'tap', independent = true } = {}) =>
  Array.from({ length: n }, () => ({ correct, independent, evidenceDay: day, interactionType: type }));

test('Building: too little evidence or too low', () => {
  assert.equal(computeStepState({ pKnow: 0.9, attempts: att(2) }).state, 'Building');
  assert.equal(computeStepState({ pKnow: 0.5, attempts: att(6) }).state, 'Building');
});

test('Almost: 0.80 with 3 independent answers; hinted answers do not count', () => {
  assert.equal(computeStepState({ pKnow: 0.82, attempts: att(3) }).state, 'Almost');
  assert.equal(computeStepState({ pKnow: 0.82, attempts: [...att(2), ...att(5, { independent: false })] }).state, 'Building');
  assert.ok(isFinishedState('Almost'));
  assert.ok(!isFinishedState('Building') && !isFinishedState('Stuck'));
});

test('Mastered: 0.95 with 4 answers, one day and one format', () => {
  assert.equal(computeStepState({ pKnow: 0.96, attempts: att(4) }).state, 'Mastered');
});

test('Secure: Mastered plus 2 days and 2 formats', () => {
  const attempts = [...att(2, { day: 'd1', type: 'tap' }), ...att(2, { day: 'd2', type: 'drag' })];
  assert.equal(computeStepState({ pKnow: 0.97, attempts }).state, 'Secure');
  assert.equal(computeStepState({ pKnow: 0.97, attempts: [...att(2, { day: 'd1' }), ...att(2, { day: 'd2' })] }).state, 'Mastered');
});

test('Stuck: 12 answers, 2 days, low and flat', () => {
  const attempts = [...att(6, { day: 'd1' }), ...att(6, { day: 'd2', correct: false })];
  const flat = [...att(6, { day: 'd1', correct: false }), ...att(6, { day: 'd2', correct: false })];
  assert.equal(computeStepState({ pKnow: 0.3, attempts: flat }).state, 'Stuck');
  assert.equal(computeStepState({ pKnow: 0.3, attempts }).state, 'Stuck'); // last 6 all wrong
  assert.equal(computeStepState({ pKnow: 0.3, attempts: [...att(6, { day: 'd1', correct: false }), ...att(6, { day: 'd1', correct: false })] }).state, 'Struggling'); // one day only: provisional
  assert.equal(computeStepState({ pKnow: 0.3, attempts: [...att(6, { day: 'd1', correct: false }), ...att(6, { day: 'd2' })] }).state, 'Building'); // improving
  assert.equal(computeStepState({ pKnow: 0.6, attempts: flat }).state, 'Building');
  assert.equal(BKT_STATE_RULES.STUCK_ANSWERS, 12);
});

test('Fallback: no estimate or no attempt list means not available', () => {
  assert.deepEqual(computeStepState({ pKnow: null, attempts: att(5) }), { available: false, state: null });
  assert.equal(computeStepState({ pKnow: 0.9 }).available, false);
  assert.equal(computeStepState(undefined).available, false);
});

test('isOpen: needs lock, uses never block', () => {
  const mk = (id, grade, extra = {}) => ({ id, grade, subStrand: 's', kind: 'core', stages: [{}], buildsOn: [], needs: [], uses: [], ...extra });
  const a = mk('A', 1);
  const b = mk('B', 1);
  const c = mk('C', 1, { buildsOn: ['A', 'B'], needs: ['A'], uses: ['B'] });
  const steps = [a, b, c];
  const map = { SKILL_STEPS: steps, getStep: (id) => steps.find((s) => s.id === id) };
  const fin = { status: 'finished', rounds: [] };
  assert.equal(isOpen(map, c, {}, 1), false); // A (needed) not done
  assert.equal(isOpen(map, c, { A: fin }, 1), true); // B (used) not done: still open
  assert.equal(isOpen(map, c, { B: fin }, 1), false);
  assert.equal(isOpen(map, c, {}, 2), true); // earlier grade counts as done
});

test('recordRound: bktFinished overrides the old rule; ways rule still applies', () => {
  const step = SKILL_STEPS.find((s) => s.stages.length) ;
  const s1 = recordRound(step, null, { correct: false, hinted: false }, 1000, { bktFinished: true });
  assert.equal(s1.status, 'finished');
  const s2 = recordRound(step, null, { correct: true, hinted: false }, 1000, { bktFinished: false });
  assert.equal(s2.status, 'learning');
  const withWays = { ...step, ways: ['A', 'B'] };
  assert.equal(recordRound(withWays, null, { correct: true, hinted: false, way: 'A' }, 1000, { bktFinished: true }).status, 'learning');
});

test('submitRound: BKT state finishes a step, Stuck parks it, missing BKT falls back', async () => {
  const step = SKILL_STEPS.find((s) => s.stages.length);
  const mem = () => { const m = {}; return { load: async () => m, save: async (_, c) => Object.assign(m, c) }; };
  const items = [{ mode: 'youDo', correct: true, hinted: false }];
  const mkAttempts = (evidence) => ({ create: async () => {}, applyMastery: async () => {}, loadEvidence: async () => evidence });

  const good = createStepPathService(mem(), { attemptStore: mkAttempts({ pKnow: 0.9, attempts: att(3) }) });
  const r1 = await good.submitRound('kid', 1, { stepId: step.id, correct: false, hinted: false, items }, 1000);
  assert.equal(r1.finished, true);
  assert.equal(r1.bkt.state, 'Almost');

  const flat = [...att(6, { day: 'd1', correct: false }), ...att(6, { day: 'd2', correct: false })];
  const stuck = createStepPathService(mem(), { attemptStore: mkAttempts({ pKnow: 0.2, attempts: flat }) });
  const r2 = await stuck.submitRound('kid', 1, { stepId: step.id, correct: false, hinted: false, items }, 1000);
  assert.equal(r2.finished, false);
  assert.equal(r2.state.needsHelp, true);
  assert.ok(r2.state.parkedUntil > 1000);

  const none = createStepPathService(mem(), { attemptStore: mkAttempts({ pKnow: null, attempts: [] }) });
  const r3 = await none.submitRound('kid', 1, { stepId: step.id, correct: true, hinted: false, items }, 1000);
  assert.equal(r3.finished, false);
  assert.equal(r3.bkt, null);

  const broken = createStepPathService(mem(), { attemptStore: { create: async () => {}, applyMastery: async () => {}, loadEvidence: async () => { throw new Error('column missing'); } } });
  const r4 = await broken.submitRound('kid', 1, { stepId: step.id, correct: true, hinted: false, items }, 1000);
  assert.equal(r4.bkt, null);
});

test('accuracy gates: high p(Know) at chance-level accuracy is never Almost or Mastered', () => {
  const mixed = (n, rightEvery) => Array.from({ length: n }, (_, i) => ({ correct: i % rightEvery === 0, independent: true, evidenceDay: i < n / 2 ? 'd1' : 'd2', interactionType: i % 2 ? 'drag_to_target' : 'engine_step' }));
  assert.equal(computeStepState({ pKnow: 0.99, attempts: mixed(84, 3) }).state, 'Building'); // ~33% right
  assert.equal(computeStepState({ pKnow: 1, attempts: mixed(40, 2) }).state, 'Building'); // 50% right
});
