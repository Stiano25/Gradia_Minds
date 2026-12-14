// The player's shared marker (frontend/.../marking.ts) must spot the predictable slips, for every decimal node.
// Imports the real file, so a change there that breaks a slip fails here and in `npm run questions:validate`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { markAnswer } from '../../frontend/src/pages/learner/player/marking.ts';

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
