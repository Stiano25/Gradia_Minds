import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as jb from '../engine/methods/jumpBackToTen.js';
import { ENGINE_THINGS } from '../engine/catalog.js';
import { isEngineScope, validateEnginePlan, buildEnginePlanPrompt } from '../engine/planner.js';
import { METHODS, getMethod, methodsForGrade } from '../engine/methods/index.js';

const here = dirname(fileURLToPath(import.meta.url));

test('jump_back_to_ten: steps and answer for 34 − 8', () => {
  assert.equal(jb.isValid({ a: 34, b: 8 }), true);
  assert.deepEqual(jb.steps({ a: 34, b: 8 }), [
    { from: 34, to: 30, size: 4 },
    { from: 30, to: 26, size: 4 }
  ]);
  assert.equal(jb.answerOf({ a: 34, b: 8 }), 26);
  assert.deepEqual(jb.lineRange({ a: 34, b: 8 }), { min: 20, max: 40 });
});

test('jump_back_to_ten: only fits subtractions that cross a ten', () => {
  assert.equal(jb.isValid({ a: 34, b: 3 }), false); // no ten crossed
  assert.equal(jb.isValid({ a: 30, b: 8 }), false); // already a ten
  assert.equal(jb.isValid({ a: 34, b: 12 }), false); // not single digit
  assert.equal(jb.isValid({ a: 7, b: 8 }), false);
});

test('jump_back_to_ten: names each mistake', () => {
  const n = { a: 34, b: 8 };
  assert.equal(jb.checkJump(n, 0, 34, 30).correct, true);
  assert.equal(jb.checkJump(n, 0, 34, 36).mistake, 'jumped_forward');
  assert.equal(jb.checkJump(n, 0, 34, 32).mistake, 'not_a_ten');
  assert.equal(jb.checkJump(n, 0, 34, 20).mistake, 'skipped_past_ten');
  assert.equal(jb.checkJump(n, 1, 30, 24).mistake, 'jumped_too_far');
  assert.equal(jb.checkJump(n, 1, 30, 28).mistake, 'jumped_too_short');
});

test('server and app engine catalogs list the same things', () => {
  const ts = readFileSync(join(here, '../../frontend/src/engine/things/catalog.ts'), 'utf8');
  const appIds = [...ts.matchAll(/^\s*t\('([a-z_0-9]+)'/gm)].map((m) => m[1]).sort();
  const serverIds = ENGINE_THINGS.map((t) => t.id).sort();
  assert.equal(appIds.length, 50);
  assert.deepEqual(serverIds, appIds);
});

test('engine scope: Grade 1–3 maths, Numbers strand only', () => {
  const ctx = (grade, subject, strand) => ({ gradeNumber: grade, subject: { name: subject }, strand: { name: strand } });
  assert.equal(isEngineScope(ctx(3, 'Mathematics Activities', 'Numbers')), true);
  assert.equal(isEngineScope(ctx(3, 'Mathematics', 'Measurement')), false);
  assert.equal(isEngineScope(ctx(4, 'Mathematics', 'Numbers')), false);
  assert.equal(isEngineScope(ctx(2, 'English', 'Numbers')), false);
});

test('plan validation keeps good items, drops bad numbers, falls back the rest', () => {
  const outcomes = ['Subtract crossing a ten', 'Subtract 3-digit numbers with borrowing'];
  const raw = {
    items: [
      { outcome: 1, method: 'jump_back_to_ten', thing: 'mango', story: 'Wanjiru has 34 mangoes.', show: { a: 34, b: 8 }, try: [{ a: 52, b: 7 }, { a: 40, b: 3 }, { a: 52, b: 7 }] },
      { outcome: 2, method: null }
    ]
  };
  const { items, notEngine } = validateEnginePlan(raw, { outcomes, gradeNumber: 3 });
  assert.equal(items.length, 2); // show + one valid try (40−3 invalid, duplicate dropped)
  assert.equal(items[0].mode, 'show');
  assert.deepEqual(items[0].numbers, { a: 34, b: 8 });
  assert.equal(items[1].mode, 'try');
  assert.deepEqual(notEngine.map((o) => o.outcomeIndex), [1]);
});

test('plan validation rejects invented methods, unknown things and Grade 1 numbers above 20', () => {
  const outcomes = ['Subtract within 20'];
  const bad = validateEnginePlan({ items: [{ outcome: 1, method: 'magic', show: { a: 14, b: 6 } }] }, { outcomes, gradeNumber: 1 });
  assert.equal(bad.items.length, 0);
  const big = validateEnginePlan({ items: [{ outcome: 1, method: 'jump_back_to_ten', show: { a: 34, b: 8 } }] }, { outcomes, gradeNumber: 1 });
  assert.equal(big.items.length, 0);
  const ok = validateEnginePlan({ items: [{ outcome: 1, method: 'jump_back_to_ten', thing: 'unicorn', show: { a: 14, b: 6 } }] }, { outcomes, gradeNumber: 1 });
  assert.equal(ok.items.length, 1);
  assert.equal(ok.items[0].thing, 'mango'); // unknown thing replaced by a safe default
});

test('plan prompt lists only engine methods and story things', () => {
  const p = buildEnginePlanPrompt(
    { grade: '3', gradeNumber: 3, strand: { name: 'Numbers' }, subStrand: { name: 'Subtraction' } },
    { title: 'Jumping back', outcomes: ['Subtract crossing a ten'] }
  );
  assert.match(p, /jump_back_to_ten/);
  assert.match(p, /mango/);
  assert.doesNotMatch(p, /coin_10/);
});

const M = (id) => getMethod(id);

test('registry: nine methods, each with the shared shape and a valid example', () => {
  assert.equal(METHODS.length, 9);
  for (const m of METHODS) {
    assert.ok(['add', 'sub', 'count', 'skip'].includes(m.op), m.id);
    assert.ok(['number_line', 'counting_tray', 'ten_frame'].includes(m.tool), m.id);
    assert.ok(m.label && m.teaches && m.numbersRule, m.id);
    assert.equal(m.isValid(m.example, m.grades[m.grades.length - 1]), true, `${m.id} example`);
    assert.ok(m.steps(m.example).length >= 2, `${m.id} steps`);
  }
  assert.deepEqual(methodsForGrade(1).map((m) => m.id).includes('jump_forward_to_ten'), false);
  assert.equal(methodsForGrade(2).map((m) => m.id).includes('jump_forward_to_ten'), true);
});

test('count_all: limits per grade, answer and steps', () => {
  const m = M('count_all');
  assert.equal(m.isValid({ a: 4, b: 3 }, 1), true);
  assert.equal(m.isValid({ a: 6, b: 5 }, 1), false); // 11 > 10
  assert.equal(m.isValid({ a: 6, b: 5 }, 2), true);
  assert.equal(m.isValid({ a: 10, b: 11 }, 3), false); // 21 > 20
  assert.equal(m.isValid({ a: 0, b: 3 }, 3), false);
  assert.equal(m.answer({ a: 4, b: 3 }), 7);
  assert.deepEqual(m.steps({ a: 4, b: 3 }), [{ from: 0, to: 4, size: 4 }, { from: 4, to: 7, size: 3 }]);
});

test('take_away: b is between 1 and a, a within the grade limit', () => {
  const m = M('take_away');
  assert.equal(m.isValid({ a: 8, b: 3 }, 1), true);
  assert.equal(m.isValid({ a: 8, b: 8 }, 1), true);
  assert.equal(m.isValid({ a: 8, b: 9 }, 1), false);
  assert.equal(m.isValid({ a: 8, b: 0 }, 1), false);
  assert.equal(m.isValid({ a: 12, b: 3 }, 1), false);
  assert.equal(m.isValid({ a: 12, b: 3 }, 2), true);
  assert.equal(m.answer({ a: 8, b: 3 }), 5);
  assert.deepEqual(m.steps({ a: 8, b: 3 }), [{ from: 0, to: 8, size: 8 }, { from: 8, to: 5, size: 3 }]);
});

test('count_on: 6 + 3 hops 7, 8, 9; limits', () => {
  const m = M('count_on');
  assert.equal(m.isValid({ a: 6, b: 3 }, 1), true);
  assert.equal(m.isValid({ a: 18, b: 5 }, 1), false); // 23 > 20
  assert.equal(m.isValid({ a: 18, b: 5 }, 2), true);
  assert.equal(m.isValid({ a: 6, b: 10 }, 3), false); // b > 9
  assert.equal(m.isValid({ a: 95, b: 9 }, 3), false); // 104 > 100
  assert.equal(m.answer({ a: 6, b: 3 }), 9);
  assert.deepEqual(m.steps({ a: 6, b: 3 }), [
    { from: 6, to: 7, size: 1 },
    { from: 7, to: 8, size: 1 },
    { from: 8, to: 9, size: 1 }
  ]);
  // starts at the bigger number: 2 + 7 hops on 2 from 7
  assert.deepEqual(m.steps({ a: 2, b: 7 }).map((s) => s.to), [8, 9]);
});

test('count_back: hops back one at a time', () => {
  const m = M('count_back');
  assert.equal(m.isValid({ a: 12, b: 3 }, 1), true);
  assert.equal(m.isValid({ a: 25, b: 3 }, 1), false);
  assert.equal(m.isValid({ a: 25, b: 3 }, 2), true);
  assert.equal(m.isValid({ a: 2, b: 3 }, 3), false); // below zero
  assert.equal(m.isValid({ a: 50, b: 10 }, 3), false);
  assert.equal(m.answer({ a: 12, b: 3 }), 9);
  assert.deepEqual(m.steps({ a: 12, b: 3 }).map((s) => s.to), [11, 10, 9]);
});

test('make_ten: 8 + 5 fills 2, leaves 3, makes 13', () => {
  const m = M('make_ten');
  assert.equal(m.isValid({ a: 8, b: 5 }, 1), true);
  assert.equal(m.isValid({ a: 5, b: 5 }, 1), false); // sum 10
  assert.equal(m.isValid({ a: 9, b: 9 }, 1), true); // 18
  assert.equal(m.isValid({ a: 1, b: 9 }, 1), false); // a < 2
  assert.equal(m.isValid({ a: 6, b: 4 }, 1), false); // sum 10
  assert.equal(m.answer({ a: 8, b: 5 }), 13);
  assert.deepEqual(m.steps({ a: 8, b: 5 }), [{ from: 8, to: 10, size: 2 }, { from: 10, to: 13, size: 3 }]);
});

test('jump_forward_to_ten: 27 + 5 goes 27, 30, 32; Grade 1 excluded', () => {
  const m = M('jump_forward_to_ten');
  assert.deepEqual(m.grades, [2, 3]);
  assert.equal(m.isValid({ a: 27, b: 5 }, 2), true);
  assert.equal(m.isValid({ a: 27, b: 3 }, 2), false); // lands exactly on a ten
  assert.equal(m.isValid({ a: 30, b: 5 }, 2), false); // already a ten
  assert.equal(m.isValid({ a: 97, b: 5 }, 3), false); // over 100
  assert.equal(m.answer({ a: 27, b: 5 }), 32);
  assert.deepEqual(m.steps({ a: 27, b: 5 }), [{ from: 27, to: 30, size: 3 }, { from: 30, to: 32, size: 2 }]);
});

test('count_up_missing: 26 + ? = 40 hops 4 then 10, answer 14', () => {
  const m = M('count_up_missing');
  assert.equal(m.isValid({ a: 26, b: 40 }, 2), true);
  assert.equal(m.isValid({ a: 26, b: 30 }, 2), false); // only reaches the ten
  assert.equal(m.isValid({ a: 30, b: 40 }, 2), false);
  assert.equal(m.isValid({ a: 26, b: 140 }, 3), false); // over 100
  assert.equal(m.isValid({ a: 8, b: 15 }, 1), true);
  assert.equal(m.isValid({ a: 26, b: 40 }, 1), false);
  assert.equal(m.answer({ a: 26, b: 40 }), 14);
  assert.deepEqual(m.steps({ a: 26, b: 40 }), [{ from: 26, to: 30, size: 4 }, { from: 30, to: 40, size: 10 }]);
});

test('skip_count: 5s from 10, four jumps; step and range rules', () => {
  const m = M('skip_count');
  const n = { a: 10, b: 5, count: 4 };
  assert.equal(m.isValid(n, 1), true);
  assert.equal(m.answer(n), 30);
  assert.deepEqual(m.steps(n).map((s) => s.to), [15, 20, 25, 30]);
  assert.equal(m.isValid({ a: 0, b: 3, count: 4 }, 3), false); // not 2, 5, 10, 100
  assert.equal(m.isValid({ a: 3, b: 5, count: 4 }, 3), false); // start not a multiple
  assert.equal(m.isValid({ a: 90, b: 10, count: 2 }, 3), false); // passes 100
  assert.equal(m.isValid({ a: 0, b: 5, count: 1 }, 3), false); // needs 2+ jumps
  assert.equal(m.isValid({ a: 200, b: 100, count: 4 }, 1), false); // 100s are Grade 2-3
  assert.equal(m.isValid({ a: 200, b: 100, count: 4 }, 2), true);
  assert.equal(m.isValid({ a: 800, b: 100, count: 4 }, 3), false); // over 1000
  assert.equal(m.isValid({ a: 10, b: 5 }, 3), false); // count missing
});

test('jump_back_to_ten through the registry behaves as before, with the Grade 1 cap', () => {
  const m = M('jump_back_to_ten');
  assert.equal(m.isValid({ a: 34, b: 8 }, 3), true);
  assert.equal(m.isValid({ a: 34, b: 8 }, 1), false);
  assert.equal(m.isValid({ a: 14, b: 6 }, 1), true);
  assert.deepEqual(m.steps({ a: 34, b: 8 }), jb.steps({ a: 34, b: 8 }));
});

test('plan validation: new methods, count numbers, out-of-grade numbers rejected', () => {
  const outcomes = ['Skip count in fives', 'Add by making a ten', 'Count on'];
  const raw = {
    items: [
      { outcome: 1, method: 'skip_count', thing: 'mango', story: 'Counting in fives.', show: { a: 10, b: 5, count: 4 }, try: [{ a: 0, b: 5, count: 5 }, { a: 10, b: 5, count: 4 }, { a: 0, b: 7, count: 3 }] },
      { outcome: 2, method: 'make_ten', thing: 'egg', show: { a: 8, b: 5 }, try: [{ a: 7, b: 6 }] },
      { outcome: 3, method: 'count_on', show: { a: 6, b: 30 } }
    ]
  };
  const { items, notEngine } = validateEnginePlan(raw, { outcomes, gradeNumber: 2 });
  const skip = items.filter((i) => i.method === 'skip_count');
  assert.equal(skip.length, 2); // show + the one new valid try
  assert.deepEqual(skip[0].numbers, { a: 10, b: 5, count: 4 });
  assert.equal(skip[0].tool, 'number_line');
  assert.equal(items.filter((i) => i.method === 'make_ten').length, 2);
  assert.equal(items.find((i) => i.method === 'make_ten').tool, 'ten_frame');
  assert.deepEqual(notEngine.map((o) => o.outcomeIndex), [2]); // b = 30 is out of range
  const g1 = validateEnginePlan({ items: [{ outcome: 1, method: 'jump_forward_to_ten', show: { a: 27, b: 5 } }] }, { outcomes: ['x'], gradeNumber: 1 });
  assert.equal(g1.items.length, 0); // not offered in Grade 1
  const g1big = validateEnginePlan({ items: [{ outcome: 1, method: 'count_all', show: { a: 8, b: 7 } }] }, { outcomes: ['x'], gradeNumber: 1 });
  assert.equal(g1big.items.length, 0); // sum 15 > 10 in Grade 1
});

test('plan prompt offers every method valid for the grade, with limits', () => {
  const ctx = (g) => ({ grade: String(g), gradeNumber: g, strand: { name: 'Numbers' }, subStrand: { name: 'Addition' } });
  const p1 = buildEnginePlanPrompt(ctx(1), { title: 'Adding', outcomes: ['Add within 10'] });
  for (const id of ['count_all', 'take_away', 'count_on', 'count_back', 'make_ten', 'count_up_missing', 'skip_count', 'jump_back_to_ten']) assert.match(p1, new RegExp(id));
  assert.doesNotMatch(p1, /jump_forward_to_ten/);
  assert.match(p1, /Numbers rule/);
  const p3 = buildEnginePlanPrompt(ctx(3), { title: 'Adding', outcomes: ['Add'] });
  assert.match(p3, /jump_forward_to_ten/);
});
