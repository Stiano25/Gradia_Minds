// The player's shared marker (frontend/.../marking.ts) must spot the predictable slips, for every decimal node.
// Imports the real file, so a change there that breaks a slip fails here and in `npm run questions:validate`.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { markAnswer, LISTED_MISTAKE_NEVER_CLOSE } from '../../frontend/src/pages/learner/player/marking.ts';

const mark = (typed, answer, extra = {}) => markAnswer(typed, { answer, accepted: [], ...extra });

test('right answer is correct', () => assert.equal(mark('1.728', '1.728').status, 'correct'));

test('same digits with the decimal point moved is a point slip', () => {
  for (const typed of ['1728', '17.28', '172.8', '0.1728', '0.01728']) {
    const r = mark(typed, '1.728');
    assert.equal(r.status, 'wrong', typed);
    assert.equal(r.close?.slip, 'point', typed);
  }
  assert.equal(mark('0.144', '0.0144').close?.slip, 'point');
});

test('a plain wrong answer is not called a point slip', () => {
  for (const typed of ['3.6', '1.44', '2.0736', '4.2']) assert.equal(mark(typed, '1.728').close, undefined, typed);
});

test('whole numbers a power of ten apart are not treated as a point slip', () => assert.equal(mark('400', '40').close, undefined));

test('opposite sign is a sign slip', () => {
  assert.equal(mark('-1.728', '1.728').close?.slip, 'sign');
  assert.equal(mark('5', '-5').close?.slip, 'sign');
});

test('rounding slip is spotted when the question carries its rounding data', () => {
  const r = mark('3.4', '3.5', { round: { places: 1 }, exact: '3.46' });
  assert.equal(r.close?.slip, 'rounding');
});

const lesson = (id) => JSON.parse(fs.readFileSync(new URL(`../../frontend/public/player-data/${id}.json`, import.meta.url), 'utf8'));
// -29 - (-9) - 41 = -61, worked as -29 + 9 = -20, then -20 - 41 = -61.
const debt = () => lesson('INT-9.01').bands.standard.find((q) => q.id === 'INT-9.01/f18-01');

test('a sum one out is close, and the listed method mistakes are not', () => {
  const q = debt();
  assert.equal(q.answer, '-61');
  const r = markAnswer('-62', q);
  assert.equal(r.status, 'wrong');
  assert.equal(r.close?.slip, 'sum');
  assert.equal(r.close.hint, 'Check your calculation, one sum at a time.');
  assert.equal(r.close.range, undefined);
  for (const typed of ['-79', '79', '-21']) assert.equal(markAnswer(typed, q).close, undefined, typed);
});

test('a result from part way through is part of the way, not close', () => {
  const r = markAnswer('-20', debt());
  assert.equal(r.part, true);
  assert.equal(r.close, undefined);
});

test('two swapped digits are a digit-order slip', () => {
  assert.equal(markAnswer('-16', debt()).close?.slip, 'order');
});

test('one or ten out is not close where counting the start dot is the method mistake', () => {
  for (const id of ['INT-8.03', 'INT-8.04']) {
    for (const q of Object.values(lesson(id).bands).flat()) {
      for (const off of [-10, -1, 1, 10]) {
        const typed = String(Number(q.answer.replace('−', '-')) + off);
        assert.notEqual(markAnswer(typed, q).close?.slip, 'sum', `${q.id}: ${typed} for ${q.answer}`);
      }
    }
  }
});

test('no listed mistake in the exported lessons is called close', { skip: !LISTED_MISTAKE_NEVER_CLOSE }, () => {
  const dir = new URL('../../frontend/public/player-data/', import.meta.url);
  const called = [];
  for (const file of fs.readdirSync(dir).filter((f) => f !== 'index.json')) {
    const d = lesson(file.replace('.json', ''));
    for (const q of [d.youDoCheck, ...Object.values(d.bands).flat(), ...Object.values(d.partners).flat()]) {
      for (const x of q.distractors) if (markAnswer(x.value, q).close) called.push(`${d.nodeId} ${q.id ?? 'check'}: ${x.value}`);
    }
  }
  assert.deepEqual(called.slice(0, 10), [], `${called.length} listed mistakes called close`);
});

test('a listed sign slip is So close and names the sign', () => {
  const close = mark('5', '-5', { distractors: [{ value: '5' }] }).close;
  assert.equal(close?.slip, 'sign');
  assert.match(close.hint, /sign/i);
});

test('a ratio answer counts however its numbers are separated', () => {
  for (const typed of ['2 and 1', '2:1', '2 : 1', '2 to 1', '2, 1', '2,1', '2 1', '2 AND 1']) assert.equal(mark(typed, '2 and 1').status, 'correct', typed);
  assert.equal(mark('2:3:7', '2 and 3 and 7').status, 'correct');
  assert.equal(mark('4:1 and 10:7', '4 and 1 and 10 and 7').status, 'correct');
  assert.equal(mark('1,200 and 800', '1200 and 800').status, 'correct');
});

test('order still counts in a list answer', () => {
  for (const typed of ['1:2', '1 and 2', '21']) assert.equal(mark(typed, '2 and 1').status, 'wrong', typed);
});

test('part of a list is told what is missing, not marked wrong', () => {
  assert.equal(mark('24', '24 and 18').status, 'nudge');
  assert.equal(mark('2:3', '2 and 3 and 7').status, 'nudge');
  assert.equal(mark('42', '24 and 18').status, 'wrong');
});

test('a listed wrong ratio is still recognised when typed with a colon', () => {
  const r = mark('1:2', '2 and 1', { distractors: [{ value: '1 and 2' }] });
  assert.equal(r.status, 'wrong');
});

test('a fraction list is not accepted in another form', () => assert.notEqual(mark('2/4, 3/5', '1/2, 3/5').status, 'correct'));
