import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compareActionPractice,
  isLowScore,
  endedWithStepBack,
  nairobiDateKey,
  nairobiWeekWindow,
  parentFamilyStatus,
  summarizeAttemptAccuracy
} from '../parent/services/parentWeeklyReportLogic.js';

test('Nairobi weekly window starts Monday at midnight EAT', () => {
  const monday = nairobiWeekWindow(new Date('2026-11-30T12:00:00.000Z'));
  assert.equal(monday.weekStartDate, '2026-11-30');
  assert.equal(monday.weekEndDate, '2026-12-06');
  assert.equal(monday.weekStart.toISOString(), '2026-11-29T21:00:00.000Z');

  const sunday = nairobiWeekWindow(new Date('2026-11-29T20:59:00.000Z'));
  assert.equal(sunday.weekStartDate, '2026-11-23');
  assert.equal(nairobiDateKey(new Date('2026-11-29T21:01:00.000Z')), '2026-11-30');
});

test('family wording only marks a gap with evidence and otherwise distinguishes missing data', () => {
  assert.equal(parentFamilyStatus({ hasGap: true, hasOnTrackEvidence: true }), 'likely_gap');
  assert.equal(parentFamilyStatus({ hasGap: false, hasOnTrackEvidence: true }), 'on_track');
  assert.equal(parentFamilyStatus({ hasGap: false, hasOnTrackEvidence: false }), 'not_enough_data');
});

test('parent action comparison ignores retry and guided attempts', () => {
  const baseline = summarizeAttemptAccuracy([
    { correct: true, phase: 'main' },
    { correct: false, phase: 'main' },
    { correct: true, phase: 'retry' },
    { correct: true, phase: 'guided' },
    { correct: false, twin_role: 'twist' }
  ]);
  assert.deepEqual(baseline, { correct: 1, total: 2 });
  assert.equal(compareActionPractice(baseline, { correct: 2, total: 2 }), 'improved');
  assert.equal(compareActionPractice(baseline, { correct: 0, total: 2 }), 'not_improved');
  assert.equal(compareActionPractice({ correct: 0, total: 0 }, { correct: 1, total: 1 }), 'not_enough_data');
  assert.equal(compareActionPractice(baseline, { correct: 0, total: 0 }), 'waiting');
});

test('a score below 60% is low, 60% and above is not, and no answers is not', () => {
  assert.equal(isLowScore({ correct: 2, total: 5 }), true);
  assert.equal(isLowScore({ correct: 3, total: 5 }), false);
  assert.equal(isLowScore({ correct: 0, total: 0 }), false);
  assert.equal(isLowScore(), false);
});

test('a step whose latest round ended with a step back is flagged, until a later round or finishing', () => {
  assert.equal(endedWithStepBack({ stepBackAtRound: 3, rounds: [1, 2, 3] }), true);
  assert.equal(endedWithStepBack({ stepBackAtRound: 3, rounds: [1, 2, 3, 4] }), false);
  assert.equal(endedWithStepBack({ stepBackAtRound: 3, rounds: [1, 2, 3], status: 'finished' }), false);
  assert.equal(endedWithStepBack({ rounds: [1] }), false);
});
