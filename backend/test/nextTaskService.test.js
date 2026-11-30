import test from 'node:test';
import assert from 'node:assert/strict';
import { selectNextLessonCandidate } from '../learner/services/nextTaskSelection.js';

const candidate = (lessonId, { progress = null, isUnlocked = true } = {}) => ({
  lessonId,
  progress,
  isUnlocked
});

test('selectNextLessonCandidate continues an unfinished lesson before any new lesson', () => {
  const picked = selectNextLessonCandidate([
    candidate('new-lesson'),
    candidate('started-lesson', { progress: { progress: 35, completed: false } })
  ]);

  assert.equal(picked.lessonId, 'started-lesson');
  assert.equal(picked.reason, 'continue');
});

test('selectNextLessonCandidate picks the first unlocked, unfinished lesson in curriculum order', () => {
  const picked = selectNextLessonCandidate([
    candidate('first-lesson', { isUnlocked: true }),
    candidate('later-lesson', { isUnlocked: true })
  ]);

  assert.equal(picked.lessonId, 'first-lesson');
  assert.equal(picked.reason, 'next');
});

test('selectNextLessonCandidate does not let mastery guesses skip an unfinished first lesson', () => {
  const picked = selectNextLessonCandidate([
    { ...candidate('first-lesson'), mastery: { status: 'mastered' } },
    candidate('later-lesson')
  ]);

  assert.equal(picked.lessonId, 'first-lesson');
});

test('selectNextLessonCandidate returns null when no unlocked lesson remains', () => {
  assert.equal(
    selectNextLessonCandidate([
      candidate('completed-lesson', { progress: { progress: 100, completed: true } }),
      candidate('locked-lesson', { isUnlocked: false })
    ]),
    null
  );
});
