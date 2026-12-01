import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAnswer, validateAnswers } from '../learner/services/answerRecordLogic.js';
import { createAnswerHandler } from '../learner/controllers/answerController.js';

const goodItem = (overrides = {}) => ({
  client_answer_id: 'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa',
  session_id: 'bbbbbbbb-2222-4222-8222-bbbbbbbbbbbb',
  lesson_node_id: 'POW-9.04',
  node_id: 'POW-9.04',
  question_id: 'POW-9.04/we-1',
  question_prompt: 'Simplify 5^2.',
  phase: 'we_do',
  slot: 'node',
  band: null,
  is_word_question: null,
  typed_answer: '25',
  result: 'correct',
  attempt_number: 1,
  hint_used: false,
  mistake_id: null,
  failing_step_id: null,
  time_ms: 4200,
  confidence_stars: null,
  tapped_line: null,
  round_number: null,
  position_in_round: null,
  answered_at: '2026-12-01T10:00:00.000Z',
  ...overrides,
});

test('a good item is accepted and shaped into a row', () => {
  const result = validateAnswer('learner-1', goodItem());
  assert.equal(result.ok, true);
  assert.equal(result.row.learner_id, 'learner-1');
  assert.equal(result.row.client_answer_id, 'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa');
  assert.equal(result.row.phase, 'we_do');
  assert.equal(result.row.slot, 'node');
});

test('unknown node, bad phase and too-long answer are rejected without blocking others', () => {
  const good = goodItem();
  const unknownNode = goodItem({ client_answer_id: 'cccccccc-3333-4333-8333-cccccccccccc', node_id: 'NOPE-1.01' });
  const badPhase = goodItem({ client_answer_id: 'dddddddd-4444-4444-8444-dddddddddddd', phase: 'bogus' });
  const tooLong = goodItem({ client_answer_id: 'eeeeeeee-5555-4555-8555-eeeeeeeeeeee', typed_answer: 'x'.repeat(201) });

  const result = validateAnswers('learner-1', [good, unknownNode, badPhase, tooLong]);

  assert.equal(result.rows.length, 1);
  assert.equal(result.rows[0].client_answer_id, good.client_answer_id);
  assert.equal(result.rejected.length, 3);
  assert.deepEqual(
    result.rejected.map((r) => r.reason),
    ['unknown node', 'invalid phase', 'invalid typed_answer']
  );
});

function run(handler, req) {
  let statusCode = 200;
  let body = null;
  const res = {
    status(code) {
      statusCode = code;
      return res;
    },
    json(payload) {
      body = payload;
      return res;
    },
  };
  return handler(req, res).then(() => ({ statusCode, body }));
}

test('the learner id comes from the token, not the body', async () => {
  let saved = null;
  const handler = createAnswerHandler(async (rows) => {
    saved = rows;
  });

  const { statusCode, body } = await run(handler, {
    user: { id: 'token-learner-id' },
    body: {
      answers: [{ ...goodItem(), learner_id: 'body-learner-id' }],
    },
  });

  assert.equal(statusCode, 200);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].learner_id, 'token-learner-id');
  assert.equal(body.saved[0], 'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa');
});

test('the response has only saved and rejected', async () => {
  const handler = createAnswerHandler(async () => {});

  const { statusCode, body } = await run(handler, {
    user: { id: 'learner-1' },
    body: { answers: [goodItem()] },
  });

  assert.equal(statusCode, 200);
  assert.deepEqual(Object.keys(body).sort(), ['rejected', 'saved']);
  assert.deepEqual(body.rejected, []);
});

test('a database error returns a 500 so the device keeps the answers and retries', async () => {
  const handler = createAnswerHandler(async () => {
    throw new Error('db down');
  });

  const { statusCode } = await run(handler, {
    user: { id: 'learner-1' },
    body: { answers: [goodItem()] },
  });

  assert.equal(statusCode, 500);
});
