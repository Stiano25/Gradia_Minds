import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEnginePlan, buildEnginePlanPrompt } from '../engine/planner.js';
import { buildEngineQuizQuestions } from '../engine/quizItems.js';
import { METHODS, getMethod } from '../engine/methods/index.js';
import { expectedNumericForQuestion } from '../utils/numericEntry.js';
import { outcomeKey } from '../utils/outcomeKey.js';

const ctx = (extra = {}) => ({
  gradeNumber: 2, grade: 'Grade 2', subject: { name: 'Mathematics' }, strand: { name: 'Numbers' }, subStrand: { name: 'Subtraction' }, ...extra
});

test('prompt: curriculum section only when exemplarsBlock is given, trimmed to 1500 chars', () => {
  const withIt = buildEnginePlanPrompt(ctx({ exemplarsBlock: 'MARKER ' + 'x'.repeat(3000) }), { title: 'T', outcomes: ['o'] });
  assert.match(withIt, /Curriculum examples \(from the teacher's materials\)/);
  assert.match(withIt, /The method's numbers rule always wins/);
  assert.ok(!withIt.includes('x'.repeat(1500)));
  assert.match(withIt, /"practice"/);
  const without = buildEnginePlanPrompt(ctx({ exemplarsBlock: '' }), { title: 'T', outcomes: ['o'] });
  assert.ok(!without.includes('Curriculum examples'));
});

const rawPlan = (practice) => ({
  items: [{ outcome: 1, method: 'jump_back_to_ten', thing: 'mango', story: 's', show: { a: 34, b: 8 }, try: [{ a: 52, b: 7 }, { a: 43, b: 6 }], practice }]
});

test('pool: invalid and duplicate practice sets dropped, topped up to 6, levels assigned', () => {
  const practice = [{ a: 34, b: 8 }, { a: 52, b: 7 }, { a: 30, b: 8 }, { a: 61, b: 9 }, { a: 61, b: 9 }, { a: 75, b: 8 }];
  const res = validateEnginePlan(rawPlan(practice), { outcomes: ['Subtract'], gradeNumber: 2 });
  const pool = res.pools['0'];
  assert.equal(pool.sets.length, 6);
  const jb = getMethod('jump_back_to_ten');
  const keys = pool.sets.map((s) => `${s.numbers.a}-${s.numbers.b}`);
  assert.equal(new Set(keys).size, 6);
  for (const k of ['34-8', '52-7', '43-6', '30-8']) assert.ok(!keys.includes(k));
  assert.ok(pool.sets.every((s) => jb.isValid(s.numbers, 2)));
  assert.deepEqual(pool.sets.map((s) => s.level), ['easy', 'easy', 'medium', 'medium', 'hard', 'hard']);
  const answers = pool.sets.map((s) => jb.answer(s.numbers));
  assert.deepEqual(answers, [...answers].sort((x, y) => x - y));
});

test('pool: deterministic and absent for non-method outcomes', () => {
  const a = validateEnginePlan(rawPlan([]), { outcomes: ['Subtract'], gradeNumber: 2 });
  const b = validateEnginePlan(rawPlan(undefined), { outcomes: ['Subtract'], gradeNumber: 2 });
  assert.deepEqual(a.pools, b.pools);
  assert.equal(a.pools['0'].sets.length, 6);
  const none = validateEnginePlan({ items: [{ outcome: 1, method: null }] }, { outcomes: ['x'], gradeNumber: 2 });
  assert.deepEqual(none.pools, {});
});

test('quiz questions: server grading equals method.answer for every method', () => {
  let covered = 0;
  for (const m of METHODS) {
    for (const g of m.grades) {
      const outcome = `Outcome for ${m.id}`;
      const raw = { items: [{ outcome: 1, method: m.id, thing: 'mango', story: 's', show: m.exampleFor(g), try: [], practice: [] }] };
      const plan = validateEnginePlan(raw, { outcomes: [outcome], gradeNumber: g });
      const qs = buildEngineQuizQuestions({ pools: plan.pools }, { gradeNumber: g });
      if (!plan.pools['0']) continue;
      assert.ok(qs.length >= 1, `${m.id} g${g} produced questions`);
      covered++;
      qs.forEach((q, k) => {
        const set = plan.pools['0'].sets[k];
        assert.equal(expectedNumericForQuestion(q), m.answer(set.numbers), `${m.id} g${g}`);
        assert.equal(q.learningOutcomeKey, outcomeKey(outcome));
        assert.equal(q.id, `engine-q-1-${k + 1}`);
        assert.equal(q.learningOutcomeIndex, 1);
        assert.equal(q.interactionType, 'numeric_entry');
        assert.ok(['easy', 'intermediate', 'advanced'].includes(q.difficulty));
        assert.equal(q.source, 'engine');
      });
    }
  }
  assert.ok(covered >= METHODS.length);
});
