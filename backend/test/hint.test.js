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

test('after two misses on a skill the next question is taught another way', () => {
  const mods = ['visual', 'text_steps'];
  const bank = Array.from({ length: 8 }, (_, i) => ({
    id: `m${i}`,
    question: `M${i}?`,
    options: ['a', 'b', 'c', 'd'],
    correctAnswerIndex: 0,
    learningOutcomeKey: 'fractions',
    skillFocus: 'fractions',
    bloomLevel: 'understand',
    modality: mods[i % 2],
    explanation: 'x'
  }));
  const l = { id: 'l2', grade: '4', learningObjectives: ['fractions'], quiz: { questions: bank } };
  for (let run = 0; run < 15; run += 1) {
    let state = createAdaptiveSession({ lesson: l });
    const modalityOf = (id) => bank.find((q) => q.id === id).modality;
    const miss = (st) => {
      const order = st.session.optionOrders[st.question.id];
      return advanceAdaptiveSession({
        session: st.session,
        lesson: l,
        selectedOptionIndex: (order.indexOf(0) + 1) % 4
      });
    };
    state = miss(state);
    const second = state.question;
    state = miss(state);
    const third = state.question;
    assert.notEqual(modalityOf(third.id), modalityOf(second.id), `run ${run}`);
  }
});
