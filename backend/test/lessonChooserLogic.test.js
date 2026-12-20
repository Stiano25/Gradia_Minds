import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isSupportedLessonQuestion,
  lessonAnswerIsCorrect,
  lessonIsMastered,
  sortPublishedGrades
} from '../learner/services/lessonChooserLogic.js';

test('sortPublishedGrades de-duplicates and sorts grade labels numerically', () => {
  assert.deepEqual(sortPublishedGrades(['9', '7', '10', '7', 'K']), ['K', '7', '9', '10']);
});

test('lessonIsMastered requires mastery for every outcome', () => {
  assert.equal(lessonIsMastered([], new Map()), false);
  assert.equal(
    lessonIsMastered(['a', 'b'], new Map([['a', { status: 'mastered' }], ['b', { status: 'developing' }]])),
    false
  );
  assert.equal(
    lessonIsMastered(['a', 'b'], new Map([['a', { status: 'mastered' }], ['b', { status: 'mastered' }]])),
    true
  );
});

test('lessonAnswerIsCorrect checks answer keys on the server-supported formats', () => {
  assert.equal(
    lessonAnswerIsCorrect({ correctAnswerIndex: 1 }, { optionIndex: 1 }),
    true
  );
  assert.equal(
    lessonAnswerIsCorrect({ correctAnswer: 12 }, { value: '12' }),
    true
  );
  assert.equal(
    lessonAnswerIsCorrect({ correctAnswer: 'Nairobi' }, { value: ' nairobi ' }),
    true
  );
  assert.equal(
    lessonAnswerIsCorrect({ correctPairs: [[0, 1], [1, 0]] }, { pairs: [[1, 0], [0, 1]] }),
    true
  );
  assert.equal(isSupportedLessonQuestion({ correctAnswer: false }), true);
  assert.equal(isSupportedLessonQuestion({ question: 'unkeyed question' }), false);
});

test('lessonLevel: 0 before completion, 1 when learned, 5 when every outcome is mastered', async () => {
  const { lessonLevel } = await import('../learner/services/lessonChooserLogic.js');
  const mastered = new Map([['a', { status: 'mastered' }]]);
  assert.equal(lessonLevel(false, ['a'], new Map()), 0);
  assert.equal(lessonLevel(true, ['a'], new Map([['a', { status: 'developing' }]])), 1);
  assert.equal(lessonLevel(true, ['a'], mastered), 5);
  assert.equal(lessonLevel(true, [], mastered), 1);
});
