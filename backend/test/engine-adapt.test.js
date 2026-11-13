import test from 'node:test';
import assert from 'node:assert/strict';
import { adaptEnginePlan } from '../engine/adapt.js';
import { buildEngineEvidence } from '../engine/evidence.js';
import { validateEnginePlan } from '../engine/planner.js';
import { METHODS, METHOD_BY_ID } from '../engine/methods/index.js';
import { buildEngineQuizQuestions, twistEngineQuestion } from '../engine/quizItems.js';
import { expectedNumericForQuestion } from '../utils/numericEntry.js';
import { outcomeKey } from '../utils/outcomeKey.js';

const OUT = 'Subtract by jumping back to ten';
const OTHER = 'Something else';
const makeEngine = () => {
  const raw = { items: [{ outcome: 1, method: 'jump_back_to_ten', thing: 'mango', story: 's', show: { a: 34, b: 8 }, try: [{ a: 52, b: 7 }, { a: 43, b: 6 }], practice: [] }] };
  const plan = validateEnginePlan(raw, { outcomes: [OUT, OTHER], gradeNumber: 2 });
  plan.items.push({ id: 'eng-2-show', mode: 'show', outcomeIndex: 1, outcome: OTHER, method: 'place_value', tool: 'place_value', thing: '' });
  plan.items.push({ id: 'eng-2-try-1', mode: 'try', outcomeIndex: 1, outcome: OTHER, method: 'place_value', tool: 'place_value', thing: '' });
  return plan;
};
const row = (over) => ({ learningOutcomeKey: outcomeKey(OUT), bktPKnow: 0.6, bktNObservations: 2, status: 'learning', ...over });
// tool tries only: the CPA word steps are tries too, but adapt never rebuilds them
const tries = (e, o = 0) => e.items.filter((i) => i.outcomeIndex === o && i.mode === 'try' && i.tool !== 'word_problem');
const shape = (e, o = 0) => e.items.filter((i) => i.outcomeIndex === o).map((i) => `${i.mode}:${i.tool === 'word_problem' ? `${i.representation}${i.ladderLevel}` : 'tool'}`);

test('bands', () => {
  const e = makeEngine();
  assert.equal(adaptEnginePlan(e, [], { gradeNumber: 2 }).adapt['0'], 'core');
  assert.equal(adaptEnginePlan(e, [row({ bktPKnow: 0.2 })], {}).adapt['0'], 'support');
  assert.equal(adaptEnginePlan(e, [row({ bktPKnow: 0.9, bktNObservations: 4 })], {}).adapt['0'], 'stretch');
  assert.equal(adaptEnginePlan(e, [row({ bktPKnow: 0.9, bktNObservations: 3 })], {}).adapt['0'], 'core');
  assert.equal(adaptEnginePlan(e, [row({ status: 'struggling' })], {}).adapt['0'], 'support');
});

test('support uses 3 easy-first tries; ids map to pool sets; rescue uses unused easiest', () => {
  const e = makeEngine();
  const a = adaptEnginePlan(e, [row({ bktPKnow: 0.1 })], { gradeNumber: 2 });
  const t = tries(a);
  assert.equal(t.length, 3);
  const pool = e.pools['0'];
  t.forEach((it) => {
    const k = Number(/pool-(\d+)$/.exec(it.id)[1]) - 1;
    assert.deepEqual(it.numbers, pool.sets[k].numbers);
    assert.equal(it.mode, 'try');
  });
  assert.deepEqual(t.map((i) => i.id), ['eng-1-pool-1', 'eng-1-pool-2', 'eng-1-pool-3']);
  assert.equal(a.rescue['0'].show.id, 'eng-1-pool-4');
  assert.equal(a.rescue['0'].show.mode, 'show');
  assert.equal(a.rescue['0'].try.id, 'eng-1-pool-5');
  assert.equal(a.rescue['0'].try.mode, 'try');
});

test('stretch uses hard sets', () => {
  const e = makeEngine();
  const a = adaptEnginePlan(e, [row({ bktPKnow: 0.95, bktNObservations: 9 })], {});
  const t = tries(a);
  assert.equal(t.length, 2);
  for (const it of t) {
    const k = Number(/pool-(\d+)$/.exec(it.id)[1]) - 1;
    assert.equal(e.pools['0'].sets[k].level, 'hard');
  }
});

test('core keeps original tries; non-method outcomes untouched; input not mutated', () => {
  const e = makeEngine();
  const snap = JSON.stringify(e);
  const a = adaptEnginePlan(e, [row({ bktPKnow: 0.1 })], {});
  assert.equal(JSON.stringify(e), snap);
  assert.deepEqual(tries(a, 1), tries(e, 1));
  const core = adaptEnginePlan(e, [], {});
  // the plan keeps one tool try now (the other tries became CPA word steps)
  assert.deepEqual(tries(core).map((i) => i.id), ['eng-1-try-1']);
  assert.equal(core.rescue['0'].show.id, 'eng-1-pool-1');
  assert.equal(a.adapt['1'], undefined);
});

test('adapt keeps the CPA word and alone steps in order; stretch drops only the concrete word try', () => {
  const e = makeEngine();
  const full = ['show:tool', 'try:tool', 'try:concrete1', 'try:pictorial2', 'alone:abstract0', 'alone:pictorial4'];
  assert.deepEqual(shape(e), full);
  const word = (x) => x.items.filter((i) => i.outcomeIndex === 0 && i.tool === 'word_problem');
  const wordIds = word(e).map((i) => i.id);
  assert.deepEqual(shape(adaptEnginePlan(e, [], {})), full);
  const support = adaptEnginePlan(e, [row({ bktPKnow: 0.1 })], {});
  assert.deepEqual(shape(support), ['show:tool', 'try:tool', 'try:tool', 'try:tool', ...full.slice(2)]);
  assert.deepEqual(word(support).map((i) => i.id), wordIds);
  const stretch = adaptEnginePlan(e, [row({ bktPKnow: 0.95, bktNObservations: 9 })], {});
  assert.deepEqual(shape(stretch), ['show:tool', 'try:tool', 'try:tool', 'try:pictorial2', 'alone:abstract0', 'alone:pictorial4']);
  assert.deepEqual(word(stretch).map((i) => i.id), wordIds.filter((id) => id !== wordIds[0]));
});

test('engine without pools or bad input is returned unchanged', () => {
  const e = { items: [{ id: 'x' }], notEngine: [] };
  assert.equal(adaptEnginePlan(e, [], {}), e);
  assert.equal(adaptEnginePlan(null, [], {}), null);
  assert.equal(adaptEnginePlan({ items: 'no', pools: {} }, [], {}).items, 'no');
});

test('evidence accepts pool ids and rejects bad ones', () => {
  const engine = makeEngine();
  const lesson = { quiz: { engine } };
  const body = (itemId) => ({ itemId, correct: false, hintsUsed: 0 });
  const ok = buildEngineEvidence({ lesson, body: body('eng-1-pool-2') });
  assert.equal(ok.learningOutcomeKey, outcomeKey(OUT));
  assert.equal(ok.responseValue.mode, 'try');
  assert.equal(ok.responseValue.methodId, 'jump_back_to_ten');
  assert.equal(buildEngineEvidence({ lesson, body: body('eng-1-pool-99') }).status, 404);
  assert.equal(buildEngineEvidence({ lesson, body: body('eng-5-pool-1') }).status, 404);
});

test('twistEngineQuestion: different numbers, grading equals method.answer', () => {
  let covered = 0;
  for (const m of METHODS) {
    for (const g of m.grades) {
      const raw = { items: [{ outcome: 1, method: m.id, thing: 'mango', story: 's', show: m.exampleFor(g), try: [], practice: [] }] };
      const plan = validateEnginePlan(raw, { outcomes: [`O ${m.id}`], gradeNumber: g });
      if (!plan.pools['0']) continue;
      const qs = buildEngineQuizQuestions({ pools: plan.pools }, { gradeNumber: g });
      for (const q of qs.slice(0, 2)) {
        const r = twistEngineQuestion(q, { gradeNumber: g });
        assert.ok(r.ok, `${m.id} g${g}`);
        const t = r.question;
        assert.ok(t.params.a !== q.params.a || t.params.b !== q.params.b || t.params.count !== q.params.count || t.params.c !== q.params.c);
        assert.equal(t.id, q.id);
        assert.equal(t.learningOutcomeKey, q.learningOutcomeKey);
        assert.equal(t.difficulty, q.difficulty);
        assert.equal(expectedNumericForQuestion(t), METHOD_BY_ID.get(m.id).answer({ a: t.params.a, b: t.params.b, ...(t.params.count !== undefined ? { count: t.params.count } : {}), ...(t.params.c !== undefined ? { c: t.params.c } : {}) }));
        covered++;
      }
    }
  }
  assert.ok(covered > 0);
  assert.equal(twistEngineQuestion({ engineMethod: 'nope', params: {} }).ok, false);
});
