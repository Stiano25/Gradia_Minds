import test from 'node:test';
import assert from 'node:assert/strict';
import { getMethod, methodsForGrade, threePlan } from '../engine/methods/index.js';
import { addThreeDecision } from '../engine/packs/maths/decisions.js';
import { WHY_DECISION_POINTS } from '../engine/packs/maths/whyDecisions.js';
import { pickDecision, newDecisionState } from '../engine/core/decision.js';
import { columnFits, columnPair, columnTensPair, columnPlan, columnLookAlikes } from '../engine/packs/maths/placeValue/column.js';
import { makePlaceValueItem, isValidPlaceValueItem, placeValueNumbersFit } from '../engine/packs/maths/placeValue/items.js';
import { buildNsScene, makeNsItem, isValidNsItem } from '../engine/packs/maths/numberSense/items.js';
import { SKILL_STEPS, getStep, validateSkillMap } from '../engine/skillMap/index.js';
import { buildActivity } from '../engine/rules/activity.js';
import { registry } from '../engine/packs/index.js';
import { buildEnginePlanPrompt, validateEnginePlan } from '../engine/planner.js';
import { buildEngineQuizQuestions, twistEngineQuestion } from '../engine/quizItems.js';

const seeded = (seed) => {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};

// ---- A. add three numbers --------------------------------------------------------------------------------------

test('add_three: a ten frame method for Grades 1 to 3 with its own limits', () => {
  const m = getMethod('add_three');
  assert.equal(m.op, 'add');
  assert.equal(m.tool, 'ten_frame');
  assert.deepEqual(m.grades, [1, 2, 3]);
  for (const g of [1, 2, 3]) assert.ok(methodsForGrade(g).some((x) => x.id === 'add_three'));
  assert.equal(m.isValid({ a: 2, b: 3, c: 4 }, 1), true);
  assert.equal(m.isValid({ a: 4, b: 4, c: 4 }, 1), false); // sum 12 > 10
  assert.equal(m.isValid({ a: 2, b: 3 }, 1), false); // needs c
  assert.equal(m.isValid({ a: 6, b: 7, c: 4 }, 2), true);
  assert.equal(m.isValid({ a: 9, b: 9, c: 9 }, 2), false); // 27 > 20
  assert.equal(m.isValid({ a: 9, b: 9, c: 9 }, 3), true);
  assert.equal(m.isValid({ a: 9, b: 9, c: 9 }, 4), false);
  assert.equal(m.answer({ a: 6, b: 7, c: 4 }), 17);
  assert.deepEqual(m.steps({ a: 6, b: 7, c: 4 }), [{ from: 6, to: 10, size: 4 }, { from: 10, to: 17, size: 7 }]);
  assert.deepEqual(m.steps({ a: 7, b: 8, c: 3 }), [{ from: 7, to: 10, size: 3 }, { from: 10, to: 18, size: 8 }]);
});

test('add_three: random numbers always fit, a pair makes 10 (5 in Grade 1) most of the time, and sometimes none do', () => {
  const m = getMethod('add_three');
  for (const g of [1, 2, 3]) {
    const rand = seeded(g * 77);
    let pairs = 0;
    let none = 0;
    for (let k = 0; k < 400; k++) {
      const n = m.random(g, rand);
      assert.equal(m.isValid(n, g), true, `G${g} ${JSON.stringify(n)}`);
      threePlan(n).makes ? pairs++ : none++;
    }
    assert.ok(pairs > 150, `G${g} pairs ${pairs}`);
    if (g === 1) assert.equal(none, 0, 'Grade 1 always has a pair that makes 5');
    else assert.ok(none > 20, `G${g} sometimes no pair: ${none}`);
  }
});

test('add_three: the pair, the decision and the answer agree', () => {
  assert.deepEqual(threePlan({ a: 6, b: 7, c: 4 }), { first: 6, second: 4, third: 7, pair: [0, 2], target: 10, makes: 10, total: 17 });
  assert.equal(threePlan({ a: 2, b: 3, c: 4 }).makes, 5); // sum 9: a full row of five
  assert.equal(threePlan({ a: 9, b: 8, c: 7 }).makes, null);
  const m = getMethod('add_three');
  for (const g of [1, 2, 3]) {
    const rand = seeded(g * 5);
    for (let k = 0; k < 200; k++) {
      const n = m.random(g, rand);
      const p = threePlan(n);
      const d = addThreeDecision(n.a, n.b, n.c);
      assert.equal(d.id, 'add_three_pair');
      assert.ok(d.options.length === 4 && d.rule && d.prompt);
      for (const o of d.options) assert.ok(d.reasons[o.id], o.id);
      if (p.makes) {
        const right = d.options.find((o) => o.id === d.correct);
        assert.equal(right.label, `${p.first} and ${p.second}`);
        assert.equal(d.prompt, `Which two make ${p.makes} first?`);
      } else assert.equal(d.correct, 'none');
      assert.equal(pickDecision(d, newDecisionState(), d.correct).outcome, 'correct');
    }
  }
});

test('add_three: planner, quiz and catalog know the third number', () => {
  const cat = registry.catalog();
  assert.ok(cat.methods.some((x) => x.id === 'add_three'));
  const d = cat.decisions.find((x) => x.id === 'add_three_pair');
  assert.equal(d.tool, 'ten_frame');
  assert.deepEqual(d.methods, ['add_three']);
  assert.match(buildEnginePlanPrompt(
    { grade: '2', gradeNumber: 2, strand: { name: 'Numbers' }, subStrand: { name: 'Addition' } },
    { title: 'Three numbers', outcomes: ['Add three single digits'] }
  ), /add_three/);
  const raw = { items: [{ outcome: 1, method: 'add_three', thing: 'mango', story: 's', show: { a: 6, b: 7, c: 4 }, try: [{ a: 3, b: 9, c: 7 }, { a: 5, b: 5, c: 8 }], practice: [{ a: 2, b: 8, c: 9 }] }] };
  const plan = validateEnginePlan(raw, { outcomes: ['Add three numbers'], gradeNumber: 2 });
  const shows = plan.items.filter((i) => i.method === 'add_three');
  assert.ok(shows.length >= 2);
  assert.deepEqual(shows[0].numbers, { a: 6, b: 7, c: 4 });
  const qs = buildEngineQuizQuestions({ pools: plan.pools }, { gradeNumber: 2 });
  assert.ok(qs.length > 0);
  for (const q of qs) {
    assert.match(q.question || q.stem || '', /\d \+ \d \+ \d = \?/);
    assert.equal(q.params.target, q.params.a + q.params.b + q.params.c);
    const t = twistEngineQuestion(q, { gradeNumber: 2 });
    assert.ok(t.ok);
    assert.equal(t.question.params.target, t.question.params.a + t.question.params.b + t.question.params.c);
  }
});

// ---- B. column board in Grade 1 ---------------------------------------------------------------------------------

test('column board Grade 1: adding only, no carrying, multiples of 10 allowed; Grades 2 and 3 are unchanged', () => {
  assert.equal(columnFits('add', 23, 4, 1), true);
  assert.equal(columnFits('add', 30, 40, 1), true);
  assert.equal(columnFits('add', 25, 17, 1), false); // ones carry
  assert.equal(columnFits('add', 60, 50, 1), false); // tens carry (sum over 99)
  assert.equal(columnFits('add', 5, 4, 1), false); // the bigger number is 2-digit
  assert.equal(columnFits('subtract', 52, 27, 1), false);
  assert.equal(columnFits('add', 23, 4, 2), false); // Grade 2 needs 2-digit numbers, as before
  assert.equal(columnFits('add', 37, 25, 2), true);
  assert.equal(columnFits('add', 345, 278, 3), true);
  for (let seed = 1; seed <= 300; seed++) {
    const { a, b } = columnPair('add', 1, seed);
    assert.equal(columnFits('add', a, b, 1), true, `${a}+${b}`);
    const plan = columnPlan('add', a, b);
    assert.equal(plan.steps.filter((s) => s.kind === 'carry' && s.yes).length, 0, `${a}+${b} carries`);
    assert.equal(plan.answer, a + b);
    const t = columnTensPair(seed);
    assert.ok(t.a % 10 === 0 && t.b % 10 === 0 && t.a >= 10 && t.b >= 10 && columnFits('add', t.a, t.b, 1), JSON.stringify(t));
  }
  assert.equal(columnLookAlikes('add', 1, 1), null);
  assert.ok(columnLookAlikes('add', 1, 2));
  assert.equal(makePlaceValueItem({ tool: 'column_board', task: 'column_subtract', grade: 1, seed: 1, mode: 'try' }), null);
  const item = makePlaceValueItem({ tool: 'column_board', task: 'column_add', grade: 1, seed: 3, mode: 'try' });
  assert.ok(item && isValidPlaceValueItem(item) && placeValueNumbersFit('column_add', item.numbers, 1));
});

// ---- C. order by size -------------------------------------------------------------------------------------------

test('order_size: 3 to 5 things, up then back, then why the order flips', () => {
  const counts = new Set();
  for (const grade of [1, 2, 3]) for (let seed = 1; seed <= 60; seed++) {
    const item = makeNsItem({ tool: 'sorting', task: 'order_size', grade, seed, mode: 'try' });
    assert.ok(item && isValidNsItem(item), `G${grade} seed ${seed}`);
    const scene = buildNsScene('sorting', { task: 'order_size', grade, level: 4, seed });
    const n = scene.order;
    counts.add(n);
    assert.ok(n >= 3 && n <= (grade === 1 ? 4 : 5));
    assert.equal(scene.pieces.length, n);
    assert.equal(scene.steps.length, 2 * n + 1);
    const sizes = scene.pieces.map((p) => p.scale);
    assert.equal(new Set(sizes).size, n, 'every thing is a different size');
    assert.ok(sizes.some((s, i) => i > 0 && s < sizes[i - 1]) && sizes.some((s, i) => i > 0 && s > sizes[i - 1]), 'the tray is mixed up');
    const hist = [];
    scene.steps.slice(0, 2 * n).forEach((st, i) => {
      assert.equal(st.kind, 'tap');
      const want = st.target(hist);
      assert.equal(st.check(want, hist), null);
      const other = scene.pieces.find((p) => p.id !== want);
      assert.ok(st.check(other.id, hist), 'a wrong tap says why');
      hist.push(want);
      const rank = Number(want.slice(1));
      assert.equal(rank, i < n ? i : 2 * n - 1 - i, 'smallest to biggest, then biggest to smallest');
    });
    const flip = scene.steps[2 * n].decision;
    assert.equal(flip.id, 'order_flip');
    assert.equal(flip.prompt, 'Why does the order flip when you go back?');
    assert.equal(pickDecision(flip, newDecisionState(), flip.correct).outcome, 'correct');
    assert.deepEqual(Object.keys(flip.reasons).sort(), flip.options.map((o) => o.id).sort());
  }
  assert.deepEqual([...counts].sort(), [3, 4, 5]);
  const cat = registry.catalog();
  assert.ok(cat.tools.find((t) => t.id === 'sorting').tasks.some((t) => t.id === 'order_size'));
  assert.ok(cat.tools.find((t) => t.id === 'sorting').ladder.some((l) => l.id === 'order_by_size'));
  assert.ok(cat.decisions.some((d) => d.id === 'order_flip' && d.tool === 'sorting'));
});

// ---- E. the why questions ---------------------------------------------------------------------------------------

test('why decisions: every new why question is a well-formed decision in the catalog, and the map points at it', () => {
  const cat = registry.catalog();
  const ids = new Set(cat.decisions.map((d) => d.id));
  assert.equal(new Set(WHY_DECISION_POINTS.map((d) => d.id)).size, WHY_DECISION_POINTS.length);
  for (const d of WHY_DECISION_POINTS) {
    assert.match(d.id, /^[a-z][a-z0-9_]*$/);
    assert.ok(d.prompt && d.rule && d.options.length >= 2 && d.options.length <= 3, d.id);
    assert.ok(d.options.some((o) => o.id === d.correct), d.id);
    for (const o of d.options) assert.ok(d.reasons[o.id], `${d.id} ${o.id}`);
    assert.ok(ids.has(d.id), `${d.id} in catalog`);
    assert.equal(pickDecision(d, newDecisionState(), d.correct).outcome, 'correct');
    assert.equal(pickDecision(d, newDecisionState(), d.options.find((o) => o.id !== d.correct).id).outcome, 'wrong');
  }
  const asked = {
    '1C3': 'order_flip', '1C9': 'count_same_moved', '1A5': 'add_three_pair', '2A4': 'add_three_pair', '3A3': 'add_three_pair',
    '1A6': 'ones_only_change', '1A7': 'tens_only_change', '1S4': 'stop_at_ten', '1S5': 'add_finds_takeaway', '2A5': 'tens_with_tens',
    '2S2': 'add_checks_takeaway', '2M4': 'times_swap_same', '3A4': 'hundreds_with_hundreds', '3S3': 'add_finds_gap', '3M1': 'array_turn_answer'
  };
  for (const [step, id] of Object.entries(asked)) assert.deepEqual(getStep(step).why, { decision: id }, step);
  assert.deepEqual(validateSkillMap(), []);
});

// ---- F. the map -------------------------------------------------------------------------------------------------

test('skill map: the filled steps build real activities with the new tools', () => {
  const state = (stageIndex) => ({ stageIndex, rounds: [], status: 'learning' });
  for (const id of ['1A5', '2A4', '3A3']) {
    const step = getStep(id);
    const a = buildActivity(step, state(0), { grade: step.grade, showMe: true, seed: 5 });
    assert.equal(a.items.length, 3, id);
    for (const it of a.items) {
      assert.equal(it.method, 'add_three');
      assert.equal(it.tool, 'ten_frame');
      assert.equal(getMethod('add_three').isValid(it.numbers, step.grade), true, `${id} ${JSON.stringify(it.numbers)}`);
    }
  }
  const order = buildActivity(getStep('1C3'), state(0), { grade: 1, seed: 2 });
  assert.equal(order.items.length, 3);
  for (const it of order.items) assert.ok(it.tool === 'sorting' && it.task === 'order_size');
  const six = getStep('1A6');
  const board = six.stages.findIndex((s) => s.tool === 'column_board');
  assert.ok(board > 1);
  const cb = buildActivity(six, state(board), { grade: 1, seed: 9 });
  assert.equal(cb.items.length, 3);
  for (const it of cb.items) {
    assert.ok(it.tool === 'column_board' && it.task === 'column_add' && it.grade === 1);
    assert.equal(columnFits('add', it.numbers.a, it.numbers.b, 1), true);
  }
  const seven = getStep('1A7');
  const tens = buildActivity(seven, state(seven.stages.findIndex((s) => s.only === 'tens')), { grade: 1, seed: 4 });
  assert.equal(tens.items.length, 3);
  for (const it of tens.items) {
    assert.equal(it.tool, 'column_board');
    assert.ok(it.numbers.a % 10 === 0 && it.numbers.b % 10 === 0, JSON.stringify(it.numbers));
  }
  assert.ok(SKILL_STEPS.every((s) => s.stages.length > 0));
});
