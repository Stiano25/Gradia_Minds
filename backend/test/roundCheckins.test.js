import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRoundCheckin, validateRoundCheckins } from '../learner/services/roundCheckinLogic.js';
import { createRoundCheckinHandler } from '../learner/controllers/roundCheckinController.js';

const goodItem = (overrides = {}) => ({
  client_checkin_id: 'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa',
  session_id: 'bbbbbbbb-2222-4222-8222-bbbbbbbbbbbb',
  lesson_node_id: 'POW-9.04',
  round_number: 1,
  rating: 'just_right',
  answered_at: '2026-12-01T10:00:00.000Z',
  ...overrides,
});

test('a good item is accepted and shaped into a row', () => {
  const result = validateRoundCheckin('learner-1', goodItem());
  assert.equal(result.ok, true);
  assert.equal(result.row.learner_id, 'learner-1');
  assert.equal(result.row.client_checkin_id, 'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa');
  assert.equal(result.row.rating, 'just_right');
  assert.equal(result.row.round_number, 1);
});

test('unknown lesson, bad rating and bad round number are rejected without blocking others', () => {
  const good = goodItem();
  const unknownNode = goodItem({ client_checkin_id: 'cccccccc-3333-4333-8333-cccccccccccc', lesson_node_id: 'NOPE-1.01' });
  const badRating = goodItem({ client_checkin_id: 'dddddddd-4444-4444-8444-dddddddddddd', rating: 'bogus' });
  const badRound = goodItem({ client_checkin_id: 'eeeeeeee-5555-4555-8555-eeeeeeeeeeee', round_number: 0 });

  const result = validateRoundCheckins('learner-1', [good, unknownNode, badRating, badRound]);

  assert.equal(result.rows.length, 1);
  assert.equal(result.rows[0].client_checkin_id, good.client_checkin_id);
  assert.equal(result.rejected.length, 3);
  assert.deepEqual(
    result.rejected.map((r) => r.reason),
    ['unknown lesson node', 'invalid rating', 'invalid round_number']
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
  const handler = createRoundCheckinHandler(async (rows) => {
    saved = rows;
  });

  const { statusCode, body } = await run(handler, {
    user: { id: 'token-learner-id' },
    body: {
      checkins: [{ ...goodItem(), learner_id: 'body-learner-id' }],
    },
  });

  assert.equal(statusCode, 200);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].learner_id, 'token-learner-id');
  assert.equal(body.saved[0], 'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa');
});

test('the response has only saved and rejected', async () => {
  const handler = createRoundCheckinHandler(async () => {});
  const { statusCode, body } = await run(handler, {
    user: { id: 'learner-1' },
    body: { checkins: [goodItem()] },
  });

  assert.equal(statusCode, 200);
  assert.deepEqual(Object.keys(body).sort(), ['rejected', 'saved']);
  assert.deepEqual(body.rejected, []);
});

test('a database error returns a 500 so the device keeps the check-ins and retries', async () => {
  const handler = createRoundCheckinHandler(async () => {
    throw new Error('db down');
  });

  const { statusCode } = await run(handler, {
    user: { id: 'learner-1' },
    body: { checkins: [goodItem()] },
  });

  assert.equal(statusCode, 500);
});

test('round_number below 1 is rejected', () => {
  assert.equal(validateRoundCheckin('learner-1', goodItem({ round_number: 0 })).ok, false);
  assert.equal(validateRoundCheckin('learner-1', goodItem({ round_number: -1 })).ok, false);
  assert.equal(validateRoundCheckin('learner-1', goodItem({ round_number: 2147483648 })).ok, false);
});

test('answered_at must be a full ISO datetime and is normalised to UTC', () => {
  assert.equal(validateRoundCheckin('learner-1', goodItem({ answered_at: '2026-12-01 10:00:00' })).ok, false);
  const r = validateRoundCheckin('learner-1', goodItem({ answered_at: '2026-12-01T10:00:00+03:00' }));
  assert.equal(r.ok, true);
  assert.equal(r.row.answered_at, '2026-12-01T07:00:00.000Z');
});
