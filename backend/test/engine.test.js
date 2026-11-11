import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as jb from '../engine/methods/jumpBackToTen.js';
import { ENGINE_THINGS } from '../engine/catalog.js';
import { isEngineScope, validateEnginePlan, buildEnginePlanPrompt } from '../engine/planner.js';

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
