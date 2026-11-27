import test from 'node:test';
import assert from 'node:assert/strict';
import { wrongAnswers, wrongColumnTotals, regroups, columnRegroups } from '../engine/core/mistakes.js';
import { columnChips, columnPlan } from '../engine/packs/maths/placeValue/column.js';

const find = (list, value) => list.find((c) => c.value === value);

test('14 - 6: the named subtraction mistakes appear', () => {
  const w = wrongAnswers('subtract', 14, 6, 4);
  assert.match(find(w, 12).mistake, /smaller digit from the larger/);
  assert.equal(find(w, 20).mistake, 'added instead of subtracted');
  assert.match(find(w, 18).mistake, /untied a ten/);
});

test('34 + 5: adding to the tens digit gives 84', () => {
  const w = wrongAnswers('add', 34, 5, 3);
  assert.equal(find(w, 84).mistake, 'added to the tens digit');
  assert.equal(find(w, 29).mistake, 'took away instead of adding');
});

test('a carrying sum includes forgot to carry', () => {
  const w = wrongAnswers('add', 38, 5, 4);
  assert.equal(find(w, 33).mistake, 'forgot to carry');
  assert.equal(find(w, 88).mistake, 'added to the tens digit');
});

test('wrong answers are unique, whole, never the answer, never negative, and labelled', () => {
  for (const op of ['add', 'subtract'])
    for (let a = 1; a <= 120; a += 7)
      for (let b = 1; b <= 99; b += 5) {
        if (op === 'subtract' && a <= b) continue;
        const right = op === 'add' ? a + b : a - b;
        for (const n of [2, 3, 4]) {
          const w = wrongAnswers(op, a, b, n);
          assert.ok(w.length <= n);
          assert.equal(new Set(w.map((c) => c.value)).size, w.length, `${op} ${a} ${b}`);
          for (const c of w) {
            assert.notEqual(c.value, right);
            assert.ok(Number.isInteger(c.value) && c.value >= 0);
            assert.ok(typeof c.mistake === 'string' && c.mistake.length > 0);
          }
        }
        if (right > 3) assert.equal(wrongAnswers(op, a, b, 3).length, 3, `${op} ${a} ${b}`);
      }
});

test('near misses only fill what the named mistakes leave', () => {
  const w = wrongAnswers('add', 20, 30, 3);
  assert.equal(w.length, 3);
  assert.ok(w.every((c) => c.mistake));
  assert.deepEqual(wrongAnswers('subtract', 3, 5), []);
});

test('regroups tells carry and untie apart', () => {
  assert.ok(regroups('add', 38, 5));
  assert.ok(!regroups('add', 34, 5));
  assert.ok(regroups('subtract', 14, 6));
  assert.ok(!regroups('subtract', 56, 23));
});

test('column totals: named, unique, in 0 to 19, never the right total; matches the plan', () => {
  for (const [op, a, b] of [['add', 38, 5], ['add', 67, 58], ['add', 248, 175], ['subtract', 52, 27], ['subtract', 304, 128], ['subtract', 14, 6]]) {
    const plan = columnPlan(op, a, b);
    for (const s of plan.steps.filter((x) => x.kind === 'sum' || x.kind === 'take')) {
      const c = s.frame.cells[s.place];
      const slip = { op, top: c.top, bottom: c.bottom, carryIn: c.carryIn, was: c.was };
      const w = wrongColumnTotals(slip, 3);
      assert.equal(w.length, 3, `${op} ${a} ${b} ${s.place}`);
      assert.equal(new Set(w.map((x) => x.value)).size, 3);
      for (const x of w) {
        assert.notEqual(x.value, s.total);
        assert.ok(x.value >= 0 && x.value <= 19 && x.mistake);
      }
      const chips = columnChips(s.total, c.top, c.bottom, slip);
      assert.ok(chips.includes(s.total));
      assert.equal(new Set(chips).size, chips.length);
      if (columnRegroups(slip)) assert.equal(chips.length, 4);
    }
  }
});

test('a column that does not regroup keeps the old chips', () => {
  assert.deepEqual(columnChips(7, 3, 4, { op: 'add', top: 3, bottom: 4, carryIn: 0 }), columnChips(7, 3, 4));
});

test('every wrong choice has a stable kind and a class', async () => {
  const { mistakeClass } = await import('../engine/core/mistakes.js');
  const w = wrongAnswers('add', 38, 5, 4);
  assert.equal(find(w, 33).kind, 'forgot_carry');
  assert.equal(mistakeClass('forgot_carry'), 'regroup');
  assert.equal(mistakeClass('took_away_instead'), 'facts');
  assert.equal(mistakeClass('near_one_more'), 'facts');
  assert.equal(mistakeClass('nope'), null);
  assert.equal(mistakeClass(undefined), null);
  for (const op of ['add', 'subtract'])
    for (const c of wrongAnswers(op, 83, 47, 5)) assert.ok(mistakeClass(c.kind), c.kind);
  const slip = { op: 'add', top: 8, bottom: 5, carryIn: 1 };
  for (const c of wrongColumnTotals(slip, 3)) assert.ok(mistakeClass(c.kind), c.kind);
});
