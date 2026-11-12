import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import * as jb from '../engine/methods/jumpBackToTen.js';
import { ENGINE_THINGS } from '../engine/catalog.js';
import { isEngineScope, engineScopeCheck, validateEnginePlan, buildEnginePlanPrompt } from '../engine/planner.js';
import { METHODS, getMethod, methodsForGrade } from '../engine/methods/index.js';

const here = dirname(fileURLToPath(import.meta.url));

test('jump_back_to_ten: steps and answer for 34 − 8', () => {
  assert.equal(jb.isValid({ a: 34, b: 8 }), true);
  assert.deepEqual(jb.steps({ a: 34, b: 8 }).map((s) => s.to), [33, 32, 31, 30, 29, 28, 27, 26]); // one hop at a time
  assert.ok(jb.steps({ a: 34, b: 8 }).every((s) => s.size === 1));
  assert.deepEqual(jb.stages({ a: 34, b: 8 }), [
    { from: 34, to: 30, size: 1, hops: 4 },
    { from: 30, to: 26, size: 1, hops: 4 }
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

test('engineScopeCheck returns ok or a plain reason', () => {
  const ctx = (grade, subject, strand) => ({ gradeNumber: grade, subject: { name: subject }, strand: { name: strand } });
  assert.equal(engineScopeCheck(ctx(2, 'Mathematics', 'Numbers')).ok, true);
  const eng = engineScopeCheck(ctx(2, 'English', 'Reading'));
  assert.equal(eng.ok, false);
  assert.match(eng.reason, /doesn't cover English · Reading \(Grade 2\)/);
  assert.equal(engineScopeCheck(ctx(4, 'Mathematics', 'Numbers')).ok, false);
  assert.equal(engineScopeCheck(ctx(2, 'Mathematics', 'Measurement')).ok, false);
});

test('plan validation keeps good items, drops bad numbers, falls back the rest', () => {
  const outcomes = ['Subtract crossing a ten', 'Subtract 3-digit numbers with borrowing'];
  const raw = {
    items: [
      { outcome: 1, method: 'jump_back_to_ten', thing: 'mango', story: 'Wanjiru has 134 mangoes.', show: { a: 134, b: 8 }, try: [{ a: 152, b: 7 }, { a: 140, b: 3 }, { a: 152, b: 7 }] },
      { outcome: 2, method: null }
    ]
  };
  const { items, notEngine } = validateEnginePlan(raw, { outcomes, gradeNumber: 3 });
  // show + one valid try (40−3 invalid, duplicate dropped), then the CPA word steps (3-digit: Grade 3 joining/taking away stories)
  assert.deepEqual(items.map((i) => i.mode), ['show', 'try', 'try', 'try', 'alone', 'alone']);
  assert.equal(items[0].mode, 'show');
  assert.deepEqual(items[0].numbers, { a: 134, b: 8 });
  assert.equal(items[1].mode, 'try');
  assert.equal(items[1].tool, 'number_line');
  assert.deepEqual(notEngine.map((o) => o.outcomeIndex), [1]);
});

test('plan validation rejects invented methods, unknown things and Grade 1 numbers above 20', () => {
  const outcomes = ['Subtract within 20'];
  const bad = validateEnginePlan({ items: [{ outcome: 1, method: 'magic', show: { a: 14, b: 6 } }] }, { outcomes, gradeNumber: 1 });
  assert.equal(bad.items.length, 0);
  const big = validateEnginePlan({ items: [{ outcome: 1, method: 'jump_back_to_ten', show: { a: 34, b: 8 } }] }, { outcomes, gradeNumber: 1 });
  assert.equal(big.items.length, 0);
  const ok = validateEnginePlan({ items: [{ outcome: 1, method: 'jump_back_to_ten', thing: 'unicorn', show: { a: 14, b: 6 } }] }, { outcomes, gradeNumber: 1 });
  assert.equal(ok.items.length, 5); // show + the CPA word steps (no tool try was given)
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

test('registry: eleven methods, each with the shared shape and a valid example', () => {
  assert.equal(METHODS.length, 11);
  for (const m of METHODS) {
    assert.ok(['add', 'sub', 'count', 'skip'].includes(m.op), m.id);
    assert.ok(['number_line', 'counting_tray', 'ten_frame'].includes(m.tool), m.id);
    assert.ok(m.label && m.teaches && m.numbersRule, m.id);
    for (const g of m.grades) {
      assert.equal(m.isValid(m.exampleFor(g), g), true, `${m.id} example for Grade ${g}`);
      assert.ok(m.steps(m.exampleFor(g)).length >= 2, `${m.id} steps`);
      assert.ok(m.ruleFor(g), `${m.id} rule for Grade ${g}`);
    }
  }
  assert.deepEqual(methodsForGrade(1).map((m) => m.id).includes('jump_forward_to_ten'), false);
  assert.equal(methodsForGrade(2).map((m) => m.id).includes('jump_forward_to_ten'), true);
});

test('count_all: limits per grade, answer and steps', () => {
  const m = M('count_all');
  assert.equal(m.isValid({ a: 4, b: 3 }, 1), true);
  assert.equal(m.isValid({ a: 6, b: 5 }, 1), false); // 11 > 10
  assert.equal(m.isValid({ a: 6, b: 5 }, 2), false); // Grade 1 only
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
  assert.equal(m.isValid({ a: 12, b: 3 }, 2), false); // Grade 1 only
  assert.equal(m.isValid({ a: 2, b: 1 }, 1), false); // a is from 3
  assert.equal(m.answer({ a: 8, b: 3 }), 5);
  assert.deepEqual(m.steps({ a: 8, b: 3 }), [{ from: 0, to: 8, size: 8 }, { from: 8, to: 5, size: 3 }]);
});

test('count_on: 6 + 3 hops 7, 8, 9; limits', () => {
  const m = M('count_on');
  assert.equal(m.isValid({ a: 6, b: 3 }, 1), true);
  assert.equal(m.isValid({ a: 18, b: 5 }, 1), false); // 23 > 20
  assert.equal(m.isValid({ a: 47, b: 5 }, 2), true);
  assert.equal(m.isValid({ a: 18, b: 5 }, 2), false); // below 20 in Grade 2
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
  assert.deepEqual(m.steps({ a: 27, b: 5 }).map((s) => s.to), [28, 29, 30, 31, 32]);
  assert.deepEqual(m.stages({ a: 27, b: 5 }), [{ from: 27, to: 30, size: 1, hops: 3 }, { from: 30, to: 32, size: 1, hops: 2 }]);
});

test('count_up_missing: 26 + ? = 40 hops 1s to 30 then a 10, answer 14', () => {
  const m = M('count_up_missing');
  assert.equal(m.isValid({ a: 26, b: 40 }, 2), true);
  assert.equal(m.isValid({ a: 26, b: 30 }, 2), false); // only reaches the ten
  assert.equal(m.isValid({ a: 30, b: 40 }, 2), false);
  assert.equal(m.isValid({ a: 26, b: 140 }, 3), false); // over 100
  assert.equal(m.isValid({ a: 8, b: 15 }, 1), true);
  assert.equal(m.isValid({ a: 26, b: 40 }, 1), false);
  assert.equal(m.answer({ a: 26, b: 40 }), 14);
  assert.deepEqual(m.steps({ a: 26, b: 40 }).map((s) => [s.to, s.size]), [[27, 1], [28, 1], [29, 1], [30, 1], [40, 10]]);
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
  assert.equal(m.isValid({ a: 200, b: 100, count: 4 }, 1), false); // 100s are Grade 3
  assert.equal(m.isValid({ a: 200, b: 100, count: 4 }, 2), false); // 100s are Grade 3
  assert.equal(m.isValid({ a: 200, b: 100, count: 4 }, 3), true);
  assert.equal(m.isValid({ a: 800, b: 100, count: 4 }, 3), false); // over 1000
  assert.equal(m.isValid({ a: 10, b: 5 }, 3), false); // count missing
});

test('jump_back_to_ten through the registry behaves as before, with the Grade 1 cap', () => {
  const m = M('jump_back_to_ten');
  assert.equal(m.isValid({ a: 134, b: 8 }, 3), true);
  assert.equal(m.isValid({ a: 34, b: 8 }, 2), true);
  assert.equal(m.isValid({ a: 34, b: 8 }, 3), false); // below 101 in Grade 3
  assert.equal(m.isValid({ a: 34, b: 8 }, 1), false);
  assert.equal(m.isValid({ a: 14, b: 6 }, 1), true);
  assert.deepEqual(m.steps({ a: 34, b: 8 }), jb.steps({ a: 34, b: 8 }));
});

test('plan validation: new methods, count numbers, out-of-grade numbers rejected', () => {
  const outcomes = ['Skip count in fives', 'Add by making a ten', 'Count on'];
  const raw = {
    items: [
      { outcome: 1, method: 'skip_count', thing: 'mango', story: 'Counting in fives.', show: { a: 20, b: 5, count: 4 }, try: [{ a: 30, b: 5, count: 5 }, { a: 20, b: 5, count: 4 }, { a: 0, b: 7, count: 3 }] },
      { outcome: 2, method: 'make_ten', thing: 'egg', show: { a: 8, b: 5 }, try: [{ a: 7, b: 6 }] },
      { outcome: 3, method: 'count_on', show: { a: 60, b: 30 } }
    ]
  };
  const { items, notEngine } = validateEnginePlan(raw, { outcomes, gradeNumber: 2 });
  const skip = items.filter((i) => i.method === 'skip_count');
  assert.equal(skip.length, 2); // show + the one new valid try
  assert.deepEqual(skip[0].numbers, { a: 20, b: 5, count: 4 });
  assert.equal(skip[0].tool, 'number_line');
  assert.equal(items.filter((i) => i.method === 'make_ten').length, 2);
  assert.equal(items.find((i) => i.method === 'make_ten').tool, 'ten_frame');
  assert.deepEqual(notEngine.map((o) => o.outcomeIndex), [2]); // smaller number 30 is out of range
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

// ---------- Grade bands, hop sizes, stages ----------

/** Small seeded random so a run can be repeated and compared with the app copy. */
const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const NUMBER_LINE = METHODS.filter((m) => m.tool === 'number_line');

test('Grade 3 never gets 2 + 2 (or any tiny numbers), for every method', () => {
  for (const m of METHODS) {
    for (const n of [{ a: 2, b: 2 }, { a: 2, b: 2, count: 3 }, { a: 5, b: 3 }, { a: 12, b: 3 }, { a: 20, b: 5, count: 4 }]) {
      assert.equal(m.isValid(n, 3), false, `${m.id} Grade 3 accepted ${JSON.stringify(n)}`);
    }
  }
});

test('Grade 1 rejects 3-digit numbers, for every method', () => {
  for (const m of METHODS) {
    for (const n of [{ a: 134, b: 8 }, { a: 123, b: 4 }, { a: 200, b: 100, count: 4 }, { a: 105, b: 3 }, { a: 126, b: 150 }, { a: 134, b: 25 }]) {
      assert.equal(m.isValid(n, 1), false, `${m.id} Grade 1 accepted ${JSON.stringify(n)}`);
    }
  }
});

test('every number-line hop is 1, 10 or 100 (skip_count keeps its own step size)', () => {
  for (const m of NUMBER_LINE) {
    for (const g of m.grades) {
      const rand = seeded(g * 31 + m.id.length);
      for (let k = 0; k < 100; k++) {
        const n = m.random(g, rand);
        for (const s of m.steps(n)) {
          if (m.id === 'skip_count') assert.equal(s.size, n.b, m.id);
          else assert.ok([1, 10, 100].includes(s.size), `${m.id} hop of ${s.size} for ${JSON.stringify(n)}`);
        }
      }
    }
  }
});

test('stages flatten to steps and land on the answer', () => {
  const flat = (stages) =>
    stages.flatMap((s) => {
      const dir = s.to > s.from ? 1 : -1;
      return Array.from({ length: s.hops }, (_, i) => ({ from: s.from + dir * s.size * i, to: s.from + dir * s.size * (i + 1), size: s.size }));
    });
  for (const m of NUMBER_LINE) {
    assert.equal(typeof m.stages, 'function', m.id);
    for (const g of m.grades) {
      const rand = seeded(g * 17 + m.id.length);
      for (let k = 0; k < 100; k++) {
        const n = m.random(g, rand);
        const stages = m.stages(n);
        assert.ok(stages.every((s) => s.hops > 0 && Number.isInteger(s.hops)), `${m.id} empty stage`);
        assert.deepEqual(flat(stages), m.steps(n), `${m.id} ${JSON.stringify(n)}`);
        const end = m.steps(n).at(-1).to;
        // count_up_missing climbs from a to b; every other method lands on the answer
        const expected = m.id === 'count_up_missing' ? n.b : m.answer(n);
        assert.equal(end, expected, `${m.id} ${JSON.stringify(n)} ends at ${end}`);
      }
    }
  }
});

test('random(grade) gives valid numbers 200 times per method per supported grade', () => {
  for (const m of METHODS) {
    for (const g of m.grades) {
      const rand = seeded(g * 101 + m.id.length);
      for (let k = 0; k < 200; k++) {
        const n = m.random(g, rand);
        assert.equal(m.isValid(n, g), true, `${m.id} Grade ${g}: ${JSON.stringify(n)}`);
      }
    }
    // no grade: falls back to the lowest grade the method supports
    const rand = seeded(7);
    for (let k = 0; k < 50; k++) assert.equal(m.isValid(m.random(undefined, rand), m.grades[0]), true, `${m.id} no-grade fallback`);
  }
});

test('stage layouts: count_up_missing hops 1s, then 10s, then 1s', () => {
  const m = M('count_up_missing');
  assert.deepEqual(m.stages({ a: 26, b: 57 }), [
    { from: 26, to: 30, size: 1, hops: 4 },
    { from: 30, to: 50, size: 10, hops: 2 },
    { from: 50, to: 57, size: 1, hops: 7 }
  ]);
  assert.equal(m.answer({ a: 26, b: 57 }), 31);
});

test('add_tens_ones: 34 + 25 hops 44, 54, then 55 to 59', () => {
  const m = M('add_tens_ones');
  assert.deepEqual(m.grades, [2, 3]);
  const n = { a: 34, b: 25 };
  assert.equal(m.isValid(n, 2), true);
  assert.equal(m.isValid(n, 3), false); // Grade 3 starts from 100
  assert.equal(m.isValid({ a: 134, b: 25 }, 3), true);
  assert.equal(m.isValid({ a: 34, b: 5 }, 2), false); // b is not 2-digit
  assert.equal(m.isValid({ a: 34, b: 67 }, 2), false); // ones above 6
  assert.equal(m.isValid({ a: 34, b: 60 }, 2), false); // tens above 5
  assert.equal(m.isValid({ a: 80, b: 25 }, 2), false); // over 100
  assert.equal(m.answer(n), 59);
  assert.deepEqual(m.steps(n).map((s) => s.to), [44, 54, 55, 56, 57, 58, 59]);
  assert.deepEqual(m.stages(n), [{ from: 34, to: 54, size: 10, hops: 2 }, { from: 54, to: 59, size: 1, hops: 5 }]);
  assert.deepEqual(m.steps({ a: 34, b: 20 }).map((s) => s.to), [44, 54]); // no ones
});

test('sub_tens_ones: 76 - 41 hops 66, 56, 46, 36, then 35', () => {
  const m = M('sub_tens_ones');
  const n = { a: 76, b: 41 };
  assert.equal(m.isValid(n, 2), true);
  assert.equal(m.isValid(n, 3), false);
  assert.equal(m.isValid({ a: 176, b: 41 }, 3), true);
  assert.equal(m.isValid({ a: 30, b: 56 }, 2), false); // would go below zero
  assert.equal(m.isValid({ a: 29, b: 12 }, 2), false); // a from 30
  assert.equal(m.answer(n), 35);
  assert.deepEqual(m.steps(n).map((s) => s.to), [66, 56, 46, 36, 35]);
  assert.deepEqual(m.stages(n), [{ from: 76, to: 36, size: 10, hops: 4 }, { from: 36, to: 35, size: 1, hops: 1 }]);
});

test('planner prompt shows only the grade rule and example', () => {
  const ctx = (g) => ({ grade: String(g), gradeNumber: g, strand: { name: 'Numbers' }, subStrand: { name: 'Addition' } });
  const p1 = buildEnginePlanPrompt(ctx(1), { title: 'Adding', outcomes: ['Add within 20'] });
  const p3 = buildEnginePlanPrompt(ctx(3), { title: 'Adding', outcomes: ['Add'] });
  assert.match(p1, /from 5 to 17/); // Grade 1 count_on rule
  assert.doesNotMatch(p1, /from 100 to 998/);
  assert.doesNotMatch(p1, /add_tens_ones/);
  assert.match(p3, /from 100 to 998/);
  assert.doesNotMatch(p3, /from 5 to 17/);
  assert.doesNotMatch(p3, /count_all/); // Grade 1 only
  assert.match(p3, /add_tens_ones/);
  assert.match(p3, /sub_tens_ones/);
});

test('app copy (TypeScript) and server copy agree on random ranges and validity', async (t) => {
  let ts;
  try {
    ts = (await import(pathToFileURL(join(here, '../../frontend/node_modules/typescript/lib/typescript.js')).href)).default;
  } catch {
    t.skip('typescript is not installed in frontend/node_modules');
    return;
  }
  const dir = mkdtempSync(join(tmpdir(), 'engine-mirror-'));
  const compile = (name) => {
    const src = readFileSync(join(here, `../../frontend/src/engine/methods/${name}.ts`), 'utf8');
    let out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
    out = out.replace(/from '\.\/jumpBackToTen'/g, "from './jumpBackToTen.mjs'");
    writeFileSync(join(dir, `${name}.mjs`), out);
  };
  compile('jumpBackToTen');
  compile('index');
  const app = await import(pathToFileURL(join(dir, 'index.mjs')).href);
  try {
    assert.deepEqual(app.METHODS.map((m) => m.id), METHODS.map((m) => m.id));
    for (const m of METHODS) {
      const a = app.METHODS.find((x) => x.id === m.id);
      assert.deepEqual(a.grades, m.grades, `${m.id} grades`);
      assert.equal(a.op, m.op, `${m.id} op`);
      assert.equal(a.tool, m.tool, `${m.id} tool`);
      assert.equal(typeof a.stages, typeof m.stages, `${m.id} stages`);
      for (const g of [undefined, 1, 2, 3, 4]) {
        const r1 = seeded(99 + m.id.length);
        const r2 = seeded(99 + m.id.length);
        for (let k = 0; k < 200; k++) {
          const n1 = m.random(g, r1);
          const n2 = a.random(g, r2);
          assert.deepEqual(n2, n1, `${m.id} random(${g}) differs`);
          for (const gg of [undefined, 1, 2, 3]) assert.equal(a.isValid(n1, gg), m.isValid(n1, gg), `${m.id} isValid ${JSON.stringify(n1)} grade ${gg}`);
          if (m.stages) assert.deepEqual(a.stages(n1), m.stages(n1), `${m.id} stages`);
          assert.deepEqual(a.steps(n1), m.steps(n1), `${m.id} steps`);
        }
      }
      // same verdicts on a grid of hand-made numbers
      for (let x = 0; x <= 1005; x += 7) {
        for (const y of [0, 1, 2, 5, 9, 10, 25, 56, 100, 150, 1000]) {
          for (const count of [undefined, 3, 8]) {
            const n = count === undefined ? { a: x, b: y } : { a: x, b: y, count };
            for (const gg of [undefined, 1, 2, 3]) assert.equal(a.isValid(n, gg), m.isValid(n, gg), `${m.id} ${JSON.stringify(n)} grade ${gg}`);
          }
        }
      }
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
