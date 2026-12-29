import test from 'node:test';
import assert from 'node:assert/strict';

import {
  evaluateChildCreationAccess,
  getFamilyAccessSummary,
  hasFamilyAccess
} from '../middleware/subscriptionGate.js';
import { createStartTrialOnFirstAnswer, startTrialOnAnswerBatch } from '../learner/middleware/startTrialOnFirstAnswer.js';
import { createAnswerHandler } from '../learner/controllers/answerController.js';

// A valid answer item (same shape as answerRecords.test.js)
const ANSWER = {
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
};

const NOW = new Date('2026-12-01T12:00:00.000Z');

const withGate = async (value, run) => {
  const previous = process.env.SUBSCRIPTION_GATE_ENABLED;
  process.env.SUBSCRIPTION_GATE_ENABLED = value;
  try {
    await run();
  } finally {
    if (previous === undefined) delete process.env.SUBSCRIPTION_GATE_ENABLED;
    else process.env.SUBSCRIPTION_GATE_ENABLED = previous;
  }
};

/** One family: the parent row, its subscription rows and the trial database function. */
const family = ({ parent = {}, rows = [], rpcResult } = {}) => {
  const db = {
    parent: { is_pilot: false, pilot_until: null, has_used_trial: false, ...parent },
    rows: [...rows],
    calls: 0,
    from(table) {
      const filters = [];
      const query = {
        select() { return this; },
        eq(key, value) { if (key === 'status') filters.push((r) => r.status === value); return this; },
        lte(key, value) { filters.push((r) => r[key] <= value); return this; },
        gt(key, value) { filters.push((r) => r[key] > value); return this; },
        order() { return this; },
        limit() { return this; },
        async maybeSingle() {
          const data = table === 'users' ? db.parent : db.rows.find((r) => filters.every((f) => f(r))) || null;
          return { data, error: null };
        }
      };
      return query;
    },
    async rpc(name, args) {
      assert.equal(name, 'activate_family_free_trial');
      assert.deepEqual(args, { p_parent_id: 'parent-1' });
      db.calls += 1;
      if (rpcResult) return rpcResult;
      db.parent.has_used_trial = true;
      db.rows.push({ id: 'trial', status: 'active', is_trial: true, starts_at: '2026-12-01T00:00:00.000Z', ends_at: '2027-12-04T00:00:00.000Z' });
      return { data: { success: true }, error: null };
    }
  };
  return db;
};

const expired = { id: 'old', status: 'active', is_trial: false, starts_at: '2026-10-01T00:00:00.000Z', ends_at: '2026-11-01T00:00:00.000Z' };

const answer = async (db) => {
  let passed = false;
  await createStartTrialOnFirstAnswer(() => db)({ user: { id: 'child-1', parentId: 'parent-1' } }, {}, () => { passed = true; });
  assert.equal(passed, true);
};

test('gate off: no pending trial and no trial is used', () => withGate('false', async () => {
  const db = family();
  assert.equal(await hasFamilyAccess('parent-1', db, NOW), false);
  assert.equal((await getFamilyAccessSummary('parent-1', db, NOW)).reason, 'none');
  await answer(db);
  assert.equal(db.calls, 0);
}));

test('pending family has access, may add up to six children, and the first answer starts the trial once', () => withGate('true', async () => {
  const db = family();
  assert.equal(await hasFamilyAccess('parent-1', db, NOW), true);
  const access = await getFamilyAccessSummary('parent-1', db, NOW);
  assert.equal(access.allowed, true);
  assert.equal(access.reason, 'trial_pending');
  assert.equal(evaluateChildCreationAccess(access, 5).allowed, true);
  assert.equal(evaluateChildCreationAccess(access, 6).code, 'MAX_CHILDREN_REACHED');

  await answer(db);
  await answer(db);
  assert.equal(db.calls, 1);
}));

test('used trial, expired plan without a trial and pilot families are not pending', () => withGate('true', async () => {
  const cases = [
    [family({ parent: { has_used_trial: true } }), false, 'none'],
    [family({ rows: [expired] }), false, 'expired'],
    [family({ rows: [{ ...expired, status: 'cancelled' }] }), false, 'cancelled'],
    [family({ parent: { is_pilot: true } }), true, 'pilot']
  ];
  for (const [db, allowed, reason] of cases) {
    assert.equal(await hasFamilyAccess('parent-1', db, NOW), allowed, reason);
    assert.equal((await getFamilyAccessSummary('parent-1', db, NOW)).reason, reason);
    await answer(db);
    assert.equal(db.calls, 0, reason);
  }
}));

test('a refusal from the database function lets the answer through', () => withGate('true', async () => {
  const db = family({ rpcResult: { data: { success: false, status: 409 }, error: null } });
  await answer(db);
  assert.equal(db.calls, 1);
}));

test('the answer is still saved when starting the trial fails', () => withGate('true', async () => {
  const db = family({ rpcResult: { data: null, error: new Error('rpc down') } });
  const originalError = console.error;
  console.error = () => {};
  try {
    await answer(db);
  } finally {
    console.error = originalError;
  }
  assert.equal(db.calls, 1);

  let saved = 0;
  const handler = createAnswerHandler(async () => { saved += 1; });
  const req = { user: { id: 'child-1', parentId: 'parent-1' }, body: { answers: [ANSWER] } };
  const res = { status() { return this; }, json(body) { this.body = body; return this; } };
  console.error = () => {};
  try {
    await createStartTrialOnFirstAnswer(() => db)(req, res, () => handler(req, res));
  } finally {
    console.error = originalError;
  }
  assert.equal(saved, 1);
  assert.deepEqual(res.body.saved, [ANSWER.client_answer_id]);
}));

test('POST /answers without answers does not start a trial', () => withGate('true', async () => {
  for (const body of [undefined, {}, { answers: [] }]) {
    let passed = false;
    startTrialOnAnswerBatch({ user: { parentId: 'parent-1' }, body }, {}, () => { passed = true; });
    assert.equal(passed, true);
  }
}));
