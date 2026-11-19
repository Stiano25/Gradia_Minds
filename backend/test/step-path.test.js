import test from 'node:test';
import assert from 'node:assert/strict';
import * as map from '../engine/skillMap/index.js';
import { buildActivity, buildReviewActivity, chooseWays } from '../engine/rules/activity.js';
import { blankState, recordRound, nextTeachingWay } from '../engine/rules/path.js';
import { createStepPathService } from '../learner/services/stepPathService.js';

const DAY = 24 * 3600 * 1000;
const learning = (stageIndex, rounds = []) => ({ ...blankState(), status: 'learning', stageIndex, rounds });
const find = (pred) => map.SKILL_STEPS.find((s) => s.stages.length && pred(s));
const stageIdx = (step, pred) => step.stages.findIndex(pred);

/** Expected modes of the counted items, per section (4/4/2): the first counted 'try', the rest 'alone'; stage 0 section 1 all 'try';
 *  section 2 starts with 'try' only for a step with ways data (it uses 2 kinds there). */
const expectedCounted = (step, stageIndex) => {
  const ways = chooseWays(step, null).length > 1;
  const sec = (size, firstTry, allTry) => Array.from({ length: size }, (_, c) => (allTry || (firstTry && c === 0) ? 'try' : 'alone'));
  return [...sec(4, true, stageIndex === 0), ...sec(4, ways, false), ...sec(2, false, false)];
};

const fakeStore = () => {
  const rows = new Map();
  return {
    rows,
    load: async (id) => ({ ...(rows.get(id) || {}) }),
    save: async (id, changed) => rows.set(id, { ...(rows.get(id) || {}), ...JSON.parse(JSON.stringify(changed)) })
  };
};

test('buildActivity: method stage, show me leads with an uncounted show, then 10 counted items', () => {
  const step = find((s) => s.stages[0].kind === 'method');
  const a = buildActivity(step, null, { grade: step.grade, showMe: true, seed: 3 });
  assert.equal(a.stepId, step.id);
  assert.equal(a.stageIndex, 0);
  assert.equal(a.items[0].mode, 'show');
  assert.equal(a.items.filter((i) => i.mode === 'show').length, chooseWays(step, null).length > 1 ? 2 : 1);
  assert.deepEqual(a.items.filter((i) => i.mode !== 'show').map((i) => i.mode), expectedCounted(step, 0));
  assert.deepEqual(a.items.filter((i) => i.mode !== 'show').map((i) => i.section), [1,1,1,1,2,2,2,2,3,3]);
  assert.ok(a.items.filter((i) => i.mode !== 'show').every((i) => i.method === step.stages[0].tool && i.numbers && i.tool && i.id));
  assert.equal(a.why, undefined);
});

test('buildActivity: not show me gives 4 try in section 1 at the first stage, then first-try-rest-alone at later stages', () => {
  const step = find((s) => s.stages.length >= 2 && s.stages[0].kind === 'method');
  const first = buildActivity(step, learning(0, [{ correct: true, hinted: true, at: 1, stageIndex: 0 }]), { grade: step.grade }).items;
  assert.deepEqual(first.filter((i) => i.mode !== 'show').map((i) => i.mode), expectedCounted(step, 0));
  assert.ok(first.filter((i) => i.section === 1).every((i) => i.mode === 'try'));
  const later = buildActivity(step, learning(1, [{ correct: true, hinted: false, at: 1, stageIndex: 0 }, { correct: true, hinted: true, at: 2, stageIndex: 1 }]), { grade: step.grade });
  assert.equal(later.stageIndex, 1);
  assert.deepEqual(later.items.filter((i) => i.mode !== 'show').map((i) => i.mode), expectedCounted(step, 1));
});

test('buildActivity: pack stage with tasks rotates through them', () => {
  const step = find((s) => s.stages.some((st) => st.kind === 'pack' && st.tasks?.length > 1));
  if (!step) return; // the map may list no multi-task stage
  const i = stageIdx(step, (st) => st.kind === 'pack' && st.tasks?.length > 1);
  const st = step.stages[i];
  const a = buildActivity(step, learning(i, [{ correct: false, hinted: false, at: 1, stageIndex: i }]), { grade: step.grade, seed: 4 });
  assert.ok(a.items.every((it) => st.tasks.includes(it.task)));
  assert.ok(new Set(a.items.map((it) => it.task)).size > 1);
});

test('buildActivity: pack stage builds a topic item with its task', () => {
  const step = find((s) => s.stages[0].kind === 'pack' && s.stages[0].tool === 'bundles' && s.stages[0].task);
  const a = buildActivity(step, null, { grade: step.grade, showMe: true, seed: 9 });
  assert.equal(a.items.filter((it) => it.mode !== 'show').length, 10);
  assert.ok(a.items.every((it) => it.tool === 'bundles' && it.task === step.stages[0].task));
});

test('buildActivity: every teachable stage of every step builds 10 counted items', () => {
  for (const step of map.SKILL_STEPS.filter((s) => s.stages.length)) {
    step.stages.forEach((_, i) => {
      const a = buildActivity(step, learning(i), { grade: step.grade, showMe: true, seed: 2 });
      assert.equal(a.items.filter((it) => it.mode !== 'show').length, 10, `${step.id} stage ${i}`);
    });
  }
});

test('buildActivity: word stage uses the story type and moves up levels after clean rounds', () => {
  const step = find((s) => s.stages.some((st) => st.kind === 'word' && st.levels.length > 1));
  const i = stageIdx(step, (st) => st.kind === 'word' && st.levels.length > 1);
  const st = step.stages[i];
  const first = buildActivity(step, learning(i), { grade: step.grade, seed: 1 });
  assert.ok(first.items.every((it) => it.tool === 'word_problem' && it.storyType === st.storyType && it.ladderLevel === st.levels[0]));
  const clean = [{ correct: true, hinted: false, at: 1, stageIndex: i }, { correct: true, hinted: false, at: 2, stageIndex: i }, { correct: true, hinted: false, at: 3, stageIndex: i }];
  const later = buildActivity(step, learning(i, clean), { grade: step.grade, seed: 1 });
  assert.ok(later.items.every((it) => it.ladderLevel === st.levels[st.levels.length - 1]));
});

test('buildActivity: why is attached only when needsWhy is true', () => {
  const step = find((s) => s.why && s.stages.some((st) => st.kind !== 'word') && s.stages.length >= 2);
  const lastNonWord = step.stages.reduce((acc, st, i) => (st.kind !== 'word' ? i : acc), -1);
  const state = learning(lastNonWord, [{ correct: true, hinted: false, at: 1, stageIndex: lastNonWord }]);
  const why = buildActivity(step, state, { grade: step.grade }).why;
  assert.equal(why.decision, step.why.decision); // the engine adds its own short child prompt
  assert.ok(why.childPrompt);
  assert.equal(buildActivity(step, { ...state, whyAsked: true }, { grade: step.grade }).why, undefined);
});

test('buildReviewActivity: 3 alone items at the last stage', () => {
  const step = find((s) => s.stages.length >= 2);
  const a = buildReviewActivity(step, null, { grade: step.grade });
  assert.equal(a.stageIndex, step.stages.length - 1);
  assert.deepEqual(a.items.map((i) => i.mode), ['alone', 'alone', 'alone']);
});

test('service: a new child gets the first open Grade 1 step with show me', async () => {
  const svc = createStepPathService(fakeStore());
  const next = await svc.getNext('kid', 1, 1000);
  const first = map.SKILL_STEPS.find((s) => s.grade === 1 && s.stages.length && s.buildsOn.length === 0);
  assert.equal(next.type, 'step');
  assert.equal(next.stepId, first.id);
  assert.equal(next.showMe, true);
  assert.equal(next.childTitle, first.childTitle);
  assert.equal(next.activity.showMe, true);
  assert.equal(next.activity.items[0].mode, 'show');
});

test('service: clean rounds advance the step until it finishes, and the state is saved', async () => {
  const store = fakeStore();
  const svc = createStepPathService(store);
  const id = (await svc.getNext('kid', 1, 1000)).stepId;
  const step = map.getStep(id);
  let res;
  let t = 1000;
  for (let n = 0; n < step.stages.length + 2 && !res?.finished; n++) {
    res = await svc.submitRound('kid', 1, { stepId: id, correct: true, hinted: false }, (t += 1000));
  }
  assert.equal(res.finished, true);
  assert.equal(res.state.status, 'finished');
  assert.equal(res.steppedBackTo, null);
  assert.notEqual(res.next.stepId, id);
  assert.equal(store.rows.get('kid')[id].status, 'finished');
});

test('service: 3 wrong rounds in a row step back to a prerequisite', async () => {
  const store = fakeStore();
  const svc = createStepPathService(store);
  const step = map.SKILL_STEPS.find((s) => s.grade === 1 && s.stages.length && s.buildsOn.some((p) => map.getStep(p)?.stages.length));
  const prereq = step.buildsOn.find((p) => map.getStep(p)?.stages.length);
  // make every prerequisite look finished except the one we expect, which is untouched (not started)
  let res;
  for (let n = 0; n < 3; n++) res = await svc.submitRound('kid', 1, { stepId: step.id, correct: false, hinted: false }, 1000 + n * 5000);
  assert.ok(res.steppedBackTo, 'stepped back');
  assert.ok(step.buildsOn.includes(res.steppedBackTo));
  assert.equal(store.rows.get('kid')[res.steppedBackTo].status, 'learning');
  assert.ok(prereq);
});

test('service: a review comes back when due, and a clean review pushes it out', async () => {
  const store = fakeStore();
  const svc = createStepPathService(store);
  const id = (await svc.getNext('kid', 1, 1000)).stepId;
  const step = map.getStep(id);
  let res;
  let t = 1000;
  for (let n = 0; n < step.stages.length + 2 && !res?.finished; n++) {
    res = await svc.submitRound('kid', 1, { stepId: id, correct: true, hinted: false }, (t += 1000));
  }
  const dueAt = res.state.review.dueAt;
  assert.notEqual((await svc.getNext('kid', 1, t)).type === 'review', true);
  const due = await svc.getNext('kid', 1, dueAt + 1);
  assert.equal(due.type, 'review');
  assert.equal(due.stepId, id);
  assert.equal(due.activity.items.length, 3);
  assert.ok(due.activity.items.every((i) => i.mode === 'alone'));
  const rev = await svc.submitReview('kid', 1, { stepId: id, correct: true, hinted: false }, dueAt + 2);
  assert.ok(rev.state.review.dueAt > dueAt + 2);
  assert.ok(rev.state.review.dueAt - (dueAt + 2) >= DAY / 24);
  await assert.rejects(() => svc.submitReview('kid', 1, { stepId: 'nope', correct: true }, 1), { code: 'UNKNOWN_STEP' });
});

test('service: markWhy saves whyAsked', async () => {
  const store = fakeStore();
  const svc = createStepPathService(store);
  const id = (await svc.getNext('kid', 1, 1000)).stepId;
  const out = await svc.markWhy('kid', { stepId: id });
  assert.equal(out.state.whyAsked, true);
  assert.equal(store.rows.get('kid')[id].whyAsked, true);
});

test('1A7 skip counting always jumps in tens', async () => {
  const { buildActivity } = await import('../engine/rules/activity.js');
  const skillMap = await import('../engine/skillMap/index.js');
  const step = skillMap.getStep('1A7');
  for (let seed = 1; seed <= 20; seed++) {
    const act = buildActivity(step, null, { grade: 1, showMe: true, seed });
    for (const item of act.items) assert.equal(item.numbers.b, 10);
  }
});

test('service: 3 wrong rounds on a first step (nothing to step back to) park it and flag needs help', async () => {
  const store = fakeStore();
  const svc = createStepPathService(store);
  const step = map.SKILL_STEPS.find((s) => s.grade === 1 && s.stages.length && !s.buildsOn.some((p) => map.getStep(p)?.stages.length));
  let res;
  for (let n = 0; n < 3; n++) res = await svc.submitRound('kid', 1, { stepId: step.id, correct: false, hinted: false }, 1000 + n * 5000);
  assert.equal(res.steppedBackTo, null);
  assert.equal(res.state.needsHelp, true);
  assert.equal(res.state.parkedUntil, 11000 + DAY);
  assert.equal(store.rows.get('kid')[step.id].needsHelp, true);
  assert.notEqual(res.next.stepId, step.id); // 1C0 is parked; some later step only `uses` it (never blocked by it), so the path moves on
});

test('buildMap: sections cover the grade, current matches getNext', async () => {
  for (const grade of [1, 2, 3]) {
    const svc = createStepPathService(fakeStore());
    const now = 1_000_000;
    const check = async () => {
      const m = await svc.getMap('kid', grade, now);
      const next = await svc.getNext('kid', grade, now);
      assert.equal(m.grade, grade);
      assert.equal(m.currentStepId, next.stepId ?? null);
      assert.equal(m.sections.reduce((n, s) => n + s.total, 0), map.stepsForGrade(grade).length);
      for (const s of m.sections) {
        assert.equal(s.steps.length, s.total);
        assert.equal(s.done, s.steps.filter((x) => x.state === 'done').length);
        for (const st of s.steps) assert.ok(st.id && st.title && ['done', 'current', 'locked'].includes(st.state) && st.stars === null);
      }
      return m;
    };
    const fresh = await check();
    assert.equal(fresh.sections[0].title, 'First steps');
    assert.equal(fresh.sections.flatMap((s) => s.steps).filter((x) => x.state === 'current').length, 1);
    await svc.submitRound('kid', grade, { stepId: fresh.currentStepId, correct: true, hinted: false }, now);
    await check();
  }
});

// --- teaching ways ---
const oneStage = (extra = {}) => ({ id: 'T1', stages: [{ kind: 'pack', tool: 'sorting' }], buildsOn: [], ...extra });
const cleanR = (step, st, way, t) => recordRound(step, st, { correct: true, hinted: false, way }, t);

test('ways: a clean round records its way; hinted, wrong and invalid ways are not counted', () => {
  const step = oneStage();
  let st = cleanR(step, undefined, 'A', 1);
  assert.deepEqual(st.waysClean, { A: 1, B: 0, C: 0 });
  assert.equal(st.rounds[0].way, 'A');
  st = recordRound(step, st, { correct: true, hinted: true, way: 'B' }, 2);
  st = recordRound(step, st, { correct: false, hinted: false, way: 'C' }, 3);
  st = cleanR(step, st, 'Z', 4);
  assert.deepEqual(st.waysClean, { A: 1, B: 0, C: 0 });
});

test('ways: the service saves the way and an old saved state without waysClean loads', async () => {
  const store = fakeStore();
  const svc = createStepPathService(store);
  const id = (await svc.getNext('kid', 1, 1000)).stepId;
  await svc.submitRound('kid', 1, { stepId: id, correct: true, hinted: false, way: 'B' }, 2000);
  assert.equal(store.rows.get('kid')[id].waysClean.B, 1);
  const old = { ...store.rows.get('kid')[id] };
  delete old.waysClean;
  const store2 = fakeStore();
  store2.rows.set('kid', { [id]: old });
  const svc2 = createStepPathService(store2);
  assert.equal((await svc2.loadStates('kid'))[id].status, 'learning');
  const res = await svc2.submitRound('kid', 1, { stepId: id, correct: true, hinted: false, way: 'C' }, 9000);
  assert.deepEqual(res.state.waysClean, { A: 0, B: 0, C: 1 });
});

test('ways: a step with ways does not finish on one way only, and finishes with two', () => {
  const step = oneStage({ ways: ['A', 'B', 'C'] });
  let st = cleanR(step, undefined, 'A', 1);
  st = cleanR(step, st, 'A', 2);
  st = cleanR(step, st, 'A', 3);
  assert.notEqual(st.status, 'finished');
  st = cleanR(step, st, 'B', 4);
  assert.equal(st.status, 'finished');
});

test('ways: a step without ways finishes as before, even with no way given', () => {
  const step = oneStage();
  let st = cleanR(step, undefined, undefined, 1);
  st = cleanR(step, st, undefined, 2);
  assert.equal(st.status, 'finished');
});

// Miss order for steps that declare ways
const waysStep = (ways) => {
  const base = find((s) => s.stages.length >= 2);
  return { ...base, ways: ways || undefined };
};
const miss = (step, st, way, t) => recordRound(step, st, { correct: false, hinted: false, way }, t);

test('ways miss order: first miss keeps the way with support', () => {
  const step = waysStep(['A', 'B', 'C']);
  const st = miss(step, learning(1, [{ correct: true, hinted: false, at: 1, stageIndex: 0 }]), 'B', 10);
  assert.deepEqual(nextTeachingWay(step, st), { way: 'B', support: true });
});

test('ways miss order: second miss switches to a different declared way without support', () => {
  const step = waysStep(['A', 'B', 'C']);
  let st = miss(step, learning(1), 'B', 10);
  st = miss(step, st, 'B', 20);
  const w = nextTeachingWay(step, st);
  assert.equal(st.stageIndex, 1);
  assert.notEqual(w.way, 'B');
  assert.ok(['A', 'C'].includes(w.way));
  assert.equal(w.support, false);
});

test('ways miss order: third miss steps the stage down; non-ways steps down after two', () => {
  const step = waysStep(['A', 'B', 'C']);
  let st = miss(step, learning(1), 'A', 10);
  st = miss(step, st, 'A', 20);
  assert.equal(st.stageIndex, 1);
  st = miss(step, st, 'B', 30);
  assert.equal(st.stageIndex, 0);
  const plain = waysStep(null);
  let p = miss(plain, learning(1), null, 10);
  p = miss(plain, p, null, 20);
  assert.equal(p.stageIndex, 0);
  assert.equal(nextTeachingWay(plain, p), null);
});

test('ways: default is the first way not yet clean; no rounds gives null; old state loads', () => {
  const step = waysStep(['A', 'B', 'C']);
  assert.equal(nextTeachingWay(step, blankState()), null);
  const st = { ...learning(1, [{ correct: true, hinted: false, at: 1, stageIndex: 1 }]), waysClean: { A: 1, B: 0, C: 0 } };
  assert.deepEqual(nextTeachingWay(step, st), { way: 'B', support: false });
  const old = learning(1, [{ correct: true, hinted: false, at: 1, stageIndex: 1 }]);
  assert.deepEqual(nextTeachingWay(step, old), { way: 'A', support: false });
});

test('submitRound with items saves one attempt per item with phase and evidence fields, demo skipped', async () => {
  const step = find((s) => s.grade === 1);
  const created = [];
  const mastery = [];
  const attemptStore = { create: async (r) => { created.push(r); return r; }, applyMastery: async (a) => { mastery.push(a); } };
  const svc = createStepPathService(fakeStore(), { attemptStore });
  const items = [
    { mode: 'demo', way: 'A', correct: true },
    { mode: 'weDo', way: 'A', correct: true, hinted: true, options: 3, interactionType: 'drag', ms: 4000 },
    { mode: 'youDo', way: 'A', correct: false, hinted: false, options: 4, interactionType: 'choice', ms: 2500 },
    { mode: 'correction', way: 'A', correct: true, hinted: false, ms: 1500 },
    { mode: 'why', correct: true, hinted: false }
  ];
  const res = await svc.submitRound('kid', 1, { stepId: step.id, correct: true, hinted: false, items }, Date.UTC(2026, 0, 1, 22, 0));
  assert.ok(res.state);
  assert.equal(created.length, 5);
  assert.deepEqual(created.map((r) => r.phase), ['guided', 'main', 'retry', 'main', 'main']);
  assert.deepEqual(created.map((r) => r.learningOutcomeKey), [`step:${step.id}`, `step:${step.id}`, `step:${step.id}`, `step:${step.id}:why`, `step:${step.id}:why`]);
  assert.deepEqual(created.map((r) => r.independent), [false, true, false, true, true]);
  assert.deepEqual(created.map((r) => r.hintUsed), [true, false, false, false, false]);
  assert.equal(created[1].interactionType, 'choice');
  assert.equal(created[1].optionCount, 4);
  assert.equal(created[1].responseTimeMs, 2500);
  assert.equal(created[1].correct, false);
  assert.equal(created[0].evidenceDay, '2026-01-02'); // 22:00 UTC is already the next day in Nairobi
  assert.equal(mastery.length, 2); // one update per key (step and why); the correction (retry) never updates mastery
  const wrongWhy = [];
  await createStepPathService(fakeStore(), { attemptStore: { create: async (r) => wrongWhy.push(r), applyMastery: async () => {} } })
    .submitRound('kid2', 1, { stepId: step.id, correct: true, hinted: false, items: [{ mode: 'why', correct: false }] }, 1000);
  assert.equal(wrongWhy.length, 0);
});

test('submitRound without items, or when saving fails, still works', async () => {
  const step = find((s) => s.grade === 1);
  const attemptStore = { create: async () => { throw new Error('column missing'); }, applyMastery: async () => {} };
  const svc = createStepPathService(fakeStore(), { attemptStore });
  const res = await svc.submitRound('kid', 1, { stepId: step.id, correct: true, hinted: false, items: [{ mode: 'youDo', correct: true }] }, 1000);
  assert.ok(res.state);
  const plain = await createStepPathService(fakeStore(), { attemptStore }).submitRound('kid', 1, { stepId: step.id, correct: true, hinted: false }, 1000);
  assert.deepEqual(Object.keys(plain).sort(), Object.keys(res).sort());
});

test('corrections are saved as retry evidence, never independent, never update mastery, and do not change the round', async () => {
  const step = find((s) => s.grade === 1);
  const created = [];
  const mastery = [];
  const attemptStore = { create: async (r) => { created.push(r); return r; }, applyMastery: async (a) => { mastery.push(a); } };
  const items = [
    { mode: 'youDo', way: 'A', correct: false, hinted: false },
    { mode: 'correction', way: 'A', correct: false, hinted: false, ms: 900 },
    { mode: 'correction', way: 'A', correct: true, hinted: false, ms: 900 }
  ];
  const withCorr = await createStepPathService(fakeStore(), { attemptStore }).submitRound('kid', 1, { stepId: step.id, correct: false, hinted: false, items }, 1000);
  const plain = await createStepPathService(fakeStore(), { attemptStore: { create: async () => {}, applyMastery: async () => {} } }).submitRound('kid', 1, { stepId: step.id, correct: false, hinted: false, items: items.slice(0, 1) }, 1000);
  assert.deepEqual(created.map((r) => r.phase), ['main', 'retry', 'retry']);
  assert.deepEqual(created.map((r) => r.independent), [true, false, false]);
  assert.equal(mastery.length, 1);
  assert.equal(withCorr.state.stageIndex, plain.state.stageIndex);
  assert.equal(withCorr.state.rounds.length, plain.state.rounds.length);
  assert.equal(withCorr.finished, plain.finished);
});

test('sitting: counts activities in a row, survives reload, resets after 30 minutes, cycles after the break', async () => {
  const step = find((s) => s.grade === 1);
  const store = fakeStore();
  const svc = createStepPathService(store);
  const R = { stepId: step.id, correct: false, hinted: false };
  const MIN = 60 * 1000;
  const r1 = await svc.submitRound('kid', 1, R, 10 * MIN);
  assert.deepEqual(r1.sitting, { count: 1, lastAt: 10 * MIN });
  const r2 = await svc.submitRound('kid', 1, { ...R, correct: true }, 20 * MIN);
  assert.equal(r2.sitting.count, 2);
  // a fresh service on the same saved data (a reload) still knows
  const reload = createStepPathService(store);
  assert.equal((await reload.getNext('kid', 1, 25 * MIN)).sitting.count, 2);
  assert.equal((await reload.getNext('kid', 1, 20 * MIN + 31 * MIN)).sitting.count, 0);
  // after the break was due, the next activity starts a new count
  const r3 = await reload.submitRound('kid', 1, { ...R, correct: true }, 30 * MIN);
  assert.equal(r3.sitting.count, 1);
  // older than 30 minutes: starts again at 1
  const r4 = await reload.submitRound('kid', 1, { ...R, correct: true }, 30 * MIN + 31 * MIN);
  assert.equal(r4.sitting.count, 1);
  // no sitting saved: behaves as 0
  assert.equal((await createStepPathService(fakeStore()).getNext('new', 1, 5)).sitting.count, 0);
});

test('picture why: right pick saves two attempts under step:<id>:why and adds stars; wrong saves nothing', async () => {
  const made = [];
  const attemptStore = { create: async (r) => { made.push(r); }, applyMastery: async () => {} };
  const store = fakeStore();
  const svc = createStepPathService(store, { attemptStore });
  const id = (await svc.getNext('kid', 1, 1000)).stepId;
  const wrong = await svc.markWhy('kid', { stepId: id, correct: false }, 1, 2000);
  assert.equal(wrong.state.whyAsked, true);
  assert.equal(made.length, 0);
  assert.equal(Number(wrong.state.stars) || 0, 0);
  const right = await svc.markWhy('kid', { stepId: id, correct: true, ms: 4000 }, 1, 3000);
  assert.equal(made.length, 2);
  assert.ok(made.every((r) => r.learningOutcomeKey === `step:${id}:why` && r.correct === true));
  assert.ok(right.state.stars > 0);
});

test('picture why: grade 1 sorting gets colour, size and shape pictures; other steps keep the text question', async () => {
  const { whyPicturesFor } = await import('../engine/content/whyPictures.js');
  const skillMap = await import('../engine/skillMap/index.js');
  const sort = skillMap.SKILL_STEPS.find((s) => s.grade === 1 && s.why?.decision === 'sort_rule');
  const found = whyPicturesFor(sort);
  assert.deepEqual(found.pictures.map((p) => p.id), ['colour', 'size', 'shape']);
  assert.equal(found.correct, 'colour');
  assert.ok(found.pictures.every((p) => p.label.split(' ').length <= 3));
  assert.equal(whyPicturesFor(skillMap.SKILL_STEPS.find((s) => s.why?.decision === 'compare_how_check')), null);
});
