import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAnswer, validateAnswers } from '../learner/services/answerRecordLogic.js';
import { saveAnswers } from '../learner/services/answerRecordService.js';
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

test('attempt_number above smallint is rejected', () => {
  const r = validateAnswer('learner-1', goodItem({ attempt_number: 32768 }));
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'invalid attempt_number');
});

test('time_ms above 3600000 is rejected', () => {
  const r = validateAnswer('learner-1', goodItem({ time_ms: 3600001 }));
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'invalid time_ms');
});

test('round_number outside 0..2147483647 is rejected', () => {
  assert.equal(validateAnswer('learner-1', goodItem({ round_number: -1 })).ok, false);
  assert.equal(validateAnswer('learner-1', goodItem({ round_number: 2147483648 })).ok, false);
});

test('position_in_round outside 0..32767 is rejected', () => {
  assert.equal(validateAnswer('learner-1', goodItem({ position_in_round: -1 })).ok, false);
  assert.equal(validateAnswer('learner-1', goodItem({ position_in_round: 32768 })).ok, false);
});

test('tapped_line over 200 characters is rejected', () => {
  const r = validateAnswer('learner-1', goodItem({ tapped_line: 'x'.repeat(201) }));
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'invalid tapped_line');
});

test('a text field containing the NUL character is rejected', () => {
  const r = validateAnswer('learner-1', goodItem({ question_prompt: 'bad\u0000char' }));
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'invalid question_prompt');
});

test('answered_at must be a full ISO datetime and is normalised to UTC', () => {
  assert.equal(validateAnswer('learner-1', goodItem({ answered_at: '2026-12-01 10:00:00' })).ok, false);
  const r = validateAnswer('learner-1', goodItem({ answered_at: '2026-12-01T10:00:00+03:00' }));
  assert.equal(r.ok, true);
  assert.equal(r.row.answered_at, '2026-12-01T07:00:00.000Z');
});

test('two items with the same client_answer_id are de-duplicated and reported once', async () => {
  const logic = validateAnswers('learner-1', [goodItem(), goodItem({ typed_answer: '26' })]);
  assert.equal(logic.rows.length, 1);
  assert.deepEqual(logic.rows.map((r) => r.client_answer_id), ['aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa']);
  assert.deepEqual(logic.rejected, []);

  const handler = createAnswerHandler(async () => {});
  const { body } = await run(handler, {
    user: { id: 'learner-1' },
    body: { answers: [goodItem(), goodItem({ typed_answer: '26' })] },
  });
  assert.deepEqual(body.saved, ['aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa']);
});

test('close answers need a known slip; other results must not carry one', () => {
  const ok = validateAnswer('u1', goodItem({ result: 'close', slip: 'sign' }));
  assert.equal(ok.ok, true);
  assert.equal(ok.row.slip, 'sign');
  assert.equal(validateAnswer('u1', goodItem({ result: 'close' })).ok, false);
  assert.equal(validateAnswer('u1', goodItem({ result: 'close', slip: 'typo' })).ok, false);
  assert.equal(validateAnswer('u1', goodItem({ result: 'wrong', slip: 'sign' })).ok, false);
  const plain = validateAnswer('u1', goodItem());
  assert.equal('slip' in plain.row, false);
});

test('a picked unit chip is logged with the answer; items without one do not mention the column', () => {
  const picked = validateAnswer('u1', goodItem({ typed_answer: '24', result: 'wrong_form', unit_pick: 'kg' }));
  assert.equal(picked.ok, true);
  assert.equal(picked.row.result, 'wrong_form');
  assert.equal(picked.row.unit_pick, 'kg');
  assert.equal(validateAnswer('u1', goodItem({ unit_pick: 'battery packs' })).row.unit_pick, 'battery packs');
  const plain = validateAnswer('u1', goodItem());
  assert.equal('unit_pick' in plain.row, false);
  for (const bad of ['', 'x'.repeat(61), 7, true, 'kg\u0000']) {
    const r = validateAnswer('u1', goodItem({ unit_pick: bad }));
    assert.equal(r.ok, false, `unit_pick ${JSON.stringify(bad)} should be rejected`);
    assert.equal(r.reason, 'invalid unit_pick');
  }
});

test('the handler passes the picked unit chip through to the writer', async () => {
  let saved = null;
  const handler = createAnswerHandler(async (rows) => {
    saved = rows;
  });

  const { statusCode } = await run(handler, {
    user: { id: 'learner-1' },
    body: { answers: [goodItem({ unit_pick: 'bags' })] },
  });

  assert.equal(statusCode, 200);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].unit_pick, 'bags');
});

test('the newer slip names are accepted and kept', () => {
  for (const slip of ['point', 'sum', 'order']) {
    assert.equal(validateAnswer('u1', goodItem({ result: 'close', slip })).row.slip, slip);
  }
});

test('before the slip migration, newer slips are saved as plain wrong and nothing is lost', async () => {
  const rows = ['point', 'sign'].map((slip) => ({ client_answer_id: slip, result: 'close', slip }));
  const writes = [];
  await saveAnswers(rows, async (batch) => {
    writes.push(batch);
    return batch.some((r) => r.slip === 'point') ? { code: '23514' } : null;
  });
  assert.deepEqual(writes[1], [{ client_answer_id: 'point', result: 'wrong' }, rows[1]]);
});

test('other database errors are still raised, with no rewrite', async () => {
  let writes = 0;
  const upsert = async () => { writes += 1; return { code: '08006' }; };
  await assert.rejects(saveAnswers([{ result: 'close', slip: 'sum' }], upsert));
  assert.equal(writes, 1);
});
