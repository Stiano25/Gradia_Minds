import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BKT_DEFAULTS,
  guessForAttempt,
  isBktMastered,
  replayBkt,
  statusFromBkt,
  updateAfterObservation,
  updateAfterTwinPair
} from '../utils/bkt.js';

const seq = (pattern, extra = {}) =>
  [...pattern].map((c, i) => ({ id: `a${i}`, correct: c === '1', ...extra }));

test('core update: correct raises, wrong lowers, both stay in (0, 1)', () => {
  const up = updateAfterObservation(0.3, true);
  const down = updateAfterObservation(0.3, false);
  assert.ok(up > 0.3 && up < 1);
  assert.ok(down < 0.3 && down > 0);
});

test('two correct answers are no longer enough for mastery (was 0.95 with pT 0.3)', () => {
  const { pKnow, observations } = replayBkt(seq('11'));
  assert.ok(pKnow < 0.9, `p(Know) after 2 MCQ corrects = ${pKnow}`);
  assert.equal(isBktMastered(pKnow, observations), false);
});

test('all-wrong learner reads as not knowing (floor was 0.34 with pT 0.3)', () => {
  const { pKnow } = replayBkt(seq('00000000'));
  assert.ok(pKnow < 0.15, `floor = ${pKnow}`);
});

test('five MCQ corrects reach mastery', () => {
  const { pKnow, observations } = replayBkt(seq('11111'));
  assert.ok(isBktMastered(pKnow, observations), `p(Know) = ${pKnow}`);
});

test('mastery needs at least 4 observations even when p(Know) is high', () => {
  const r = replayBkt(seq('111', { interactionType: 'numeric_entry' }));
  assert.ok(r.pKnow >= 0.95);
  assert.equal(isBktMastered(r.pKnow, r.observations), false);
});

test('retry-phase attempts are not evidence', () => {
  const main = replayBkt([{ id: 'm', correct: false, phase: 'main' }]);
  const withRetry = replayBkt([
    { id: 'm', correct: false, phase: 'main' },
    { id: 'r', correct: true, phase: 'retry' }
  ]);
  assert.equal(withRetry.pKnow, main.pKnow);
  assert.equal(withRetry.observations, 1);
});

test('guess rate follows the item format', () => {
  assert.equal(guessForAttempt({ interactionType: 'numeric_entry' }), 0.05);
  assert.equal(guessForAttempt({ interactionType: 'multiple_choice', optionCount: 2 }), 0.5);
  assert.equal(guessForAttempt({ interactionType: 'multiple_choice', optionCount: 4 }), 0.25);
  assert.equal(guessForAttempt({}), BKT_DEFAULTS.pG);
});

test('a correct 2-picture tap is weaker evidence than a correct numeric answer', () => {
  const pic = replayBkt(seq('1', { interactionType: 'multiple_choice', optionCount: 2 }));
  const num = replayBkt(seq('1', { interactionType: 'numeric_entry' }));
  assert.ok(pic.pKnow < num.pKnow);
});

test('twin pair is one observation; consistent pair beats split pair', () => {
  const pair = (o, t) =>
    replayBkt([
      { id: 'o', correct: o, twinPairId: 'p', twinRole: 'original' },
      { id: 't', correct: t, twinPairId: 'p', twinRole: 'twist' }
    ]);
  assert.equal(pair(true, true).observations, 1);
  assert.ok(pair(true, true).pKnow > pair(true, false).pKnow);
  assert.ok(pair(true, false).pKnow > pair(false, false).pKnow);
  assert.ok(updateAfterTwinPair(0.3, true, true) > updateAfterObservation(0.3, true));
});

test('status: one slip on a mastered skill keeps it mastered (was: straight to "struggling")', () => {
  const r = replayBkt(seq('1111110'));
  assert.equal(
    statusFromBkt({ correct: false, consecutiveFails: 1, pKnow: r.pKnow, observations: r.observations }),
    'mastered'
  );
});

test('status: a slip on a half-learned skill is "developing"', () => {
  const r = replayBkt(seq('1110'));
  assert.ok(r.pKnow >= 0.6 && r.pKnow < 0.95, `p(Know) = ${r.pKnow}`);
  assert.equal(
    statusFromBkt({ correct: false, consecutiveFails: 1, pKnow: r.pKnow, observations: r.observations }),
    'developing'
  );
});

test('status: two misses in a row still raise the scaffolding alarm', () => {
  assert.equal(statusFromBkt({ correct: false, consecutiveFails: 2, pKnow: 0.99, observations: 10 }), 'scaffolding');
});

test('status: early wrong answers read as struggling, early correct as developing', () => {
  assert.equal(statusFromBkt({ correct: false, consecutiveFails: 1, pKnow: 0.1, observations: 1 }), 'struggling');
  assert.equal(statusFromBkt({ correct: true, consecutiveFails: 0, pKnow: 0.45, observations: 1 }), 'developing');
});

test('twin after a wrong answer counts as two separate observations', () => {
  const rows = [
    { id: 'o', correct: false, twinPairId: 'p', twinRole: 'original', twinTriggerReason: 'incorrect' },
    { id: 't', correct: true, twinPairId: 'p', twinRole: 'twist', twinTriggerReason: 'incorrect' }
  ];
  const r = replayBkt(rows);
  assert.equal(r.observations, 2);
  const singles = replayBkt([
    { id: 'o', correct: false },
    { id: 't', correct: true }
  ]);
  assert.equal(r.pKnow, singles.pKnow);
});

test('twin after a fast correct answer is still one joint observation', () => {
  const r = replayBkt([
    { id: 'o', correct: true, twinPairId: 'p', twinRole: 'original', twinTriggerReason: 'fast_correct' },
    { id: 't', correct: true, twinPairId: 'p', twinRole: 'twist', twinTriggerReason: 'fast_correct' }
  ]);
  assert.equal(r.observations, 1);
});

test('evidence ceiling: chance-level accuracy never reads as known, however many answers', () => {
  const run = (acc, n) => {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    return replayBkt(Array.from({ length: n }, (_, i) => ({ id: i, correct: rnd() < acc, interactionType: 'engine_step', phase: 'main' }))).pKnow;
  };
  assert.ok(run(0.32, 84) < 0.5);
  assert.ok(run(0.65, 84) < 0.8);
  assert.ok(run(0.04, 84) < 0.25);
});
