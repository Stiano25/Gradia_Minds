import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeStars, weekStartIso, RUSH_MS } from '../utils/rewards.js';

const main = (over = {}) => ({ phase: 'main', correct: true, responseTimeMs: 4000, ...over });

test('an honest finish earns one star and counts toward the goal', () => {
  const r = computeStars({ answered: [main(), main(), main()], firstTryPct: 60 });
  assert.equal(r.stars, 1);
  assert.equal(r.countsTowardGoal, true);
});

test('tapping through is not an honest finish', () => {
  const fast = { responseTimeMs: RUSH_MS - 200 };
  const r = computeStars({ answered: [main(fast), main(fast), main(fast), main()], firstTryPct: 100 });
  assert.equal(r.stars, 0);
  assert.equal(r.countsTowardGoal, false);
});

test('using a hint and finishing earns the second star', () => {
  const r = computeStars({ answered: [main({ hintUsed: true }), main()], firstTryPct: 50 });
  assert.equal(r.flags.keptTrying, true);
  assert.equal(r.stars, 2);
});

test('everything right first time earns the third star; so does beating your last try', () => {
  assert.equal(computeStars({ answered: [main()], firstTryPct: 100 }).flags.beatOwnBest, true);
  assert.equal(computeStars({ answered: [main()], firstTryPct: 70, previousPct: 50 }).flags.beatOwnBest, true);
  assert.equal(computeStars({ answered: [main()], firstTryPct: 50, previousPct: 70 }).flags.beatOwnBest, false);
});

test('repeating a lesson that was already done does not count toward the goal', () => {
  const r = computeStars({ answered: [main()], firstTryPct: 80, alreadyDone: true });
  assert.equal(r.stars >= 1, true);
  assert.equal(r.countsTowardGoal, false);
});

test('the week starts on Monday in Kenya time', () => {
  // Wed 2026-11-11 10:00 UTC -> Monday 2026-11-09 00:00 +03:00 = 2026-11-08T21:00Z
  assert.equal(weekStartIso(new Date('2026-11-11T10:00:00Z')), '2026-11-08T21:00:00.000Z');
  // Sunday 2026-11-15 20:59 UTC is still that week; 21:00 UTC is the next Monday.
  assert.equal(weekStartIso(new Date('2026-11-15T20:59:00Z')), '2026-11-08T21:00:00.000Z');
  assert.equal(weekStartIso(new Date('2026-11-15T21:00:00Z')), '2026-11-15T21:00:00.000Z');
});
