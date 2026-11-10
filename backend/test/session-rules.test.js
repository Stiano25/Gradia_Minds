import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createAdaptiveSession,
  advanceAdaptiveSession,
  STOP_AFTER_MISSES
} from '../learner/services/adaptiveQuizService.js';
import { mergeRetakeProgress } from '../learner/services/retakeProgress.js';

const mcq = (id, outcome) => ({
  id,
  question: `Question ${id}?`,
  options: ['a', 'b', 'c', 'd'],
  correctAnswerIndex: 0,
  learningOutcomeKey: outcome,
  skillFocus: outcome,
  explanation: `Because ${id}.`
});

const lesson = {
  id: 'lesson-1',
  grade: '4',
  learningObjectives: ['fractions', 'decimals'],
  quiz: {
    questions: [
      ...[1, 2, 3, 4, 5].map((n) => mcq(`f${n}`, 'fractions')),
      ...[1, 2, 3, 4, 5].map((n) => mcq(`d${n}`, 'decimals'))
    ]
  }
};

const outcomeOf = (id) => (id.startsWith('f') ? 'fractions' : 'decimals');

/** Answer wrong on the first outcome served, right on everything else. */
const play = (start, { missOutcome } = {}) => {
  let state = { session: start.session, question: start.question, meta: start.meta };
  const served = [state.question.id];
  const metas = [];
  for (let guard = 0; guard < 60 && state.question; guard += 1) {
    const wrong = outcomeOf(state.question.id) === missOutcome;
    // Display order may be shuffled: find the display index of the original correct option.
    const order = state.session.optionOrders?.[state.question.id];
    const correctDisplay = Array.isArray(order) ? order.indexOf(0) : 0;
    const pick = wrong ? (correctDisplay + 1) % 4 : correctDisplay;
    const res = advanceAdaptiveSession({ session: state.session, lesson, selectedOptionIndex: pick });
    metas.push(res.meta);
    state = res;
    if (res.question) served.push(res.question.id);
  }
  return { served, metas, session: state.session };
};

test(`stop rule: after ${STOP_AFTER_MISSES} misses in a row the outcome is paused`, () => {
  const start = createAdaptiveSession({ lesson });
  const missOutcome = outcomeOf(start.question.id);
  const { served, metas, session } = play(start, { missOutcome });

  const pausedAt = metas.findIndex((m) => m.pausedOutcome);
  assert.ok(pausedAt >= 0, 'a pausedOutcome meta was sent');
  assert.equal(metas[pausedAt].pausedOutcome.learningOutcomeKey, missOutcome);
  assert.equal(metas[pausedAt].pausedOutcome.misses, STOP_AFTER_MISSES);
  assert.ok(session.pausedOutcomes.includes(missOutcome));

  const missedServed = served.filter((id) => outcomeOf(id) === missOutcome);
  assert.equal(missedServed.length, STOP_AFTER_MISSES, `served ${missedServed.join(',')}`);
  assert.equal(metas.filter((m) => m.pausedOutcome).length, 1, 'pause is announced once');
  assert.ok(metas.at(-1).done, 'session still finishes');
});

test('stop rule does not fire when the child keeps getting it right', () => {
  const start = createAdaptiveSession({ lesson });
  const { metas } = play(start, {});
  assert.ok(metas.every((m) => !m.pausedOutcome));
});

test('retake prefers questions not seen last time', () => {
  const first = createAdaptiveSession({ lesson });
  const seen = play(first, {}).served;
  const retake = createAdaptiveSession({ lesson, avoidQuestionIds: seen });
  const unseen = lesson.quiz.questions.map((q) => q.id).filter((id) => !seen.includes(id));
  if (unseen.length) assert.ok(unseen.includes(retake.question.id), 'first retake question is new');
});

test('retake never lowers the best score and keeps completion', () => {
  const existing = {
    progress: 80,
    completed: true,
    completed_at: '2026-11-01T00:00:00.000Z',
    session_review: { score: { percentage: 80 }, completedAt: '2026-11-01T00:00:00.000Z' }
  };
  const merged = mergeRetakeProgress({ existing, pct: 40, passing: 60, review: { score: { percentage: 40 } } });
  assert.equal(merged.progress, 80);
  assert.equal(merged.completed, true);
  assert.equal(merged.completedAt, '2026-11-01T00:00:00.000Z');
  assert.equal(merged.review.attemptNumber, 2);
  assert.equal(merged.review.previousAttempts.length, 1);
  assert.deepEqual(merged.review.previousAttempts[0].score, { percentage: 80 });
});

test('retake that passes after a fail marks the lesson complete', () => {
  const existing = { progress: 30, completed: false, session_review: { score: { percentage: 30 } } };
  const merged = mergeRetakeProgress({ existing, pct: 70, passing: 60, review: {} });
  assert.equal(merged.progress, 70);
  assert.equal(merged.completed, true);
  assert.ok(merged.completedAt);
});

test('first attempt has attempt number 1 and no history', () => {
  const merged = mergeRetakeProgress({ existing: null, pct: 50, passing: 60, review: {} });
  assert.equal(merged.completed, false);
  assert.equal(merged.completedAt, null);
  assert.equal(merged.review.attemptNumber, 1);
  assert.equal(merged.review.previousAttempts, undefined);
});
