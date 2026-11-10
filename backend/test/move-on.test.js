import { test } from 'node:test';
import assert from 'node:assert/strict';
import { skillsKnown, progressMeetsUnlock, MOVE_ON_P_KNOW } from '../utils/lessonUnlock.js';

const row = (key, bktPKnow, status = 'developing') => ({ learningOutcomeKey: key, bktPKnow, status });

test('moves on when every skill is known well enough', () => {
  assert.equal(skillsKnown(['a', 'b'], [row("a", 0.92), row("b", 0.95)]), true);
});

test('one weak skill keeps the lesson open', () => {
  assert.equal(skillsKnown(['a', 'b'], [row('a', 0.95), row('b', 0.5)]), false);
});

test('a skill with no mastery row is not known', () => {
  assert.equal(skillsKnown(['a', 'b'], [row('a', 0.95)]), false);
});

test('a lesson with no skills never counts', () => {
  assert.equal(skillsKnown([], [row('a', 0.99)]), false);
});

test('threshold is inclusive and mastered status always counts', () => {
  assert.equal(skillsKnown(['a'], [row('a', MOVE_ON_P_KNOW)]), true);
  assert.equal(skillsKnown(['a'], [row('a', null, 'mastered')]), true);
});

test('a high quiz score alone no longer unlocks the next lesson', () => {
  assert.equal(progressMeetsUnlock({ progress: 100, completed: false }), false);
  assert.equal(progressMeetsUnlock({ progress: 0, completed: true }), true);
});
