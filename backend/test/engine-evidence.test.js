import test from 'node:test';
import assert from 'node:assert/strict';
import { buildEngineEvidence } from '../engine/evidence.js';
import { outcomeKey } from '../utils/outcomeKey.js';
import { guessForAttempt } from '../utils/bkt.js';

const OUTCOME = 'Add two-digit numbers with regrouping';
const lesson = {
  quiz: {
    engine: {
      items: [
        { id: 'a1', outcome: OUTCOME, method: 'place_value', mode: 'show' },
        { id: 'a2', outcome: OUTCOME, method: 'place_value', mode: 'try' },
        { id: 'a3', outcome: '  ', method: 'place_value', mode: 'alone' }
      ]
    }
  }
};
const body = (over = {}) => ({
  itemId: 'a2', correct: true, hintsUsed: 0, errorKind: null, toolLevel: null, methodId: null, ms: 1000, ...over
});

test('show items are rejected', () => {
  const r = buildEngineEvidence({ lesson, body: body({ itemId: 'a1' }) });
  assert.equal(r.status, 400);
});

test('unknown item and missing plan are rejected', () => {
  assert.equal(buildEngineEvidence({ lesson, body: body({ itemId: 'zzz' }) }).status, 404);
  assert.equal(buildEngineEvidence({ lesson: { quiz: {} }, body: body() }).status, 404);
});

test('empty outcome and bad types are rejected', () => {
  assert.equal(buildEngineEvidence({ lesson, body: body({ itemId: 'a3' }) }).status, 400);
  assert.equal(buildEngineEvidence({ lesson, body: body({ correct: 'yes' }) }).status, 400);
});

test('key matches the quiz key for the same outcome text', () => {
  const r = buildEngineEvidence({ lesson, body: body() });
  assert.equal(r.learningOutcomeKey, outcomeKey(OUTCOME));
  assert.equal(r.questionId, 'engine:a2');
  assert.equal(r.interactionType, 'engine_step');
  assert.equal(r.phase, 'main');
  assert.equal(r.responseValue.methodId, 'place_value');
});

test('hints make the attempt guided', () => {
  assert.equal(buildEngineEvidence({ lesson, body: body({ hintsUsed: 2 }) }).phase, 'guided');
});

test('wrong answer with errorKind sets misconceptionKey', () => {
  const r = buildEngineEvidence({ lesson, body: body({ correct: false, errorKind: 'regroup' }) });
  assert.equal(r.misconceptionKey, 'engine:regroup');
  assert.equal(buildEngineEvidence({ lesson, body: body({ errorKind: 'regroup' }) }).misconceptionKey, null);
});

test('ms and hintsUsed are clamped', () => {
  const r = buildEngineEvidence({ lesson, body: body({ ms: 9999999, hintsUsed: 500 }) });
  assert.equal(r.responseTimeMs, 600000);
  assert.equal(r.responseValue.hintsUsed, 50);
  assert.equal(buildEngineEvidence({ lesson, body: body({ ms: -5 }) }).responseTimeMs, 0);
});

test('engine_step guess chance is 0.1', () => {
  assert.equal(guessForAttempt({ interactionType: 'engine_step' }), 0.1);
});

test('a wrong pick from a named mistake is recorded with its id and class', () => {
  const r = buildEngineEvidence({ lesson, body: body({ correct: false, errorKind: 'calculation', mistake: 'forgot_carry' }) });
  assert.equal(r.misconceptionKey, 'engine:calculation');
  assert.equal(r.responseValue.errorKind, 'calculation');
  assert.equal(r.responseValue.mistake, 'forgot_carry');
  assert.equal(r.responseValue.mistakeClass, 'regroup');
  const f = buildEngineEvidence({ lesson, body: body({ correct: false, errorKind: 'calculation', mistake: 'near_one_more' }) });
  assert.equal(f.responseValue.mistakeClass, 'facts');
});

test('unlabelled, unknown or correct picks carry no mistake fields', () => {
  const none = buildEngineEvidence({ lesson, body: body({ correct: false, errorKind: 'calculation' }) });
  assert.equal('mistake' in none.responseValue, false);
  const unknown = buildEngineEvidence({ lesson, body: body({ correct: false, errorKind: 'calculation', mistake: 'zzz' }) });
  assert.equal('mistakeClass' in unknown.responseValue, false);
  const ok = buildEngineEvidence({ lesson, body: body({ mistake: 'forgot_carry' }) });
  assert.equal('mistake' in ok.responseValue, false);
});
