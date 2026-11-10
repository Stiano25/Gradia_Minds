import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanHint } from '../utils/questionHint.js';
import { createAdaptiveSession, advanceAdaptiveSession } from '../learner/services/adaptiveQuizService.js';

test('keeps a short nudge', () => {
  assert.equal(cleanHint('  Count on from the bigger number. ', { options: ['5', '7'], correctAnswerIndex: 1 }), 'Count on from the bigger number.');
});

test('drops a hint that contains the correct answer', () => {
  assert.equal(cleanHint('The answer is 7.', { options: ['5', '7'], correctAnswerIndex: 1 }), null);
  assert.equal(cleanHint('Think of 7 and 5', { options: ['5', '7'], correctAnswerIndex: 0 }), null);
});

test('drops empty or very long hints', () => {
  assert.equal(cleanHint('', {}), null);
  assert.equal(cleanHint('x'.repeat(200), {}), null);
});

const lesson = {
  id: 'l1',
  grade: '4',
  learningObjectives: ['fractions'],
  quiz: {
    questions: [1, 2, 3].map((n) => ({
      id: `q${n}`,
      question: `Q${n}?`,
      options: ['a', 'b', 'c', 'd'],
      correctAnswerIndex: 0,
      learningOutcomeKey: 'fractions',
      skillFocus: 'fractions',
      explanation: 'Because.',
      hint: 'Look at the parts.'
    }))
  }
};

test('hint reaches the learner question and a hinted answer is guided practice', () => {
  const start = createAdaptiveSession({ lesson });
  assert.equal(start.question.hint, 'Look at the parts.');
  const order = start.session.optionOrders[start.question.id];
  const res = advanceAdaptiveSession({
    session: start.session,
    lesson,
    selectedOptionIndex: order.indexOf(0),
    hintUsed: true
  });
  assert.equal(res.attemptContext.phase, 'guided');
  assert.equal(res.session.answered[0].hintUsed, true);
  assert.equal(res.session.answered[0].phase, 'main', 'still counts toward the lesson score');
});

test('an answer without a hint is unchanged', () => {
  const start = createAdaptiveSession({ lesson });
  const order = start.session.optionOrders[start.question.id];
  const res = advanceAdaptiveSession({ session: start.session, lesson, selectedOptionIndex: order.indexOf(0) });
  assert.equal(res.attemptContext.phase, 'main');
  assert.equal(res.session.answered[0].hintUsed, undefined);
});
