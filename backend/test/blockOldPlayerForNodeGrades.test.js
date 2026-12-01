import '../config/loadEnv.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { blockOldPlayerForNodeGrades } from '../learner/middleware/blockOldPlayerForNodeGrades.js';

const makeRes = () => {
  const res = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
  return res;
};

test('grade 7 responds 410 and does not call next', async () => {
  const res = makeRes();
  let nextCalled = false;
  await blockOldPlayerForNodeGrades(
    { user: { id: 'u1', grade: '7' } },
    res,
    () => {
      nextCalled = true;
    }
  );

  assert.equal(res.statusCode, 410);
  assert.equal(res.body.error, 'This lesson player is not used for your grade.');
  assert.equal(nextCalled, false);
});

test('grade 8 responds 410', async () => {
  const res = makeRes();
  await blockOldPlayerForNodeGrades({ user: { id: 'u1', grade: '8' } }, res, () => {});
  assert.equal(res.statusCode, 410);
});

test('grade 9 (numeric) responds 410', async () => {
  const res = makeRes();
  await blockOldPlayerForNodeGrades({ user: { id: 'u1', grade: 9 } }, res, () => {});
  assert.equal(res.statusCode, 410);
});

test('grade 6 calls next and does not respond', async () => {
  const res = makeRes();
  let nextCalled = false;
  await blockOldPlayerForNodeGrades(
    { user: { id: 'u1', grade: '6' } },
    res,
    () => {
      nextCalled = true;
    }
  );
  assert.equal(nextCalled, true);
  assert.equal(res.statusCode, null);
});

test('grade 3 calls next and does not respond', async () => {
  const res = makeRes();
  let nextCalled = false;
  await blockOldPlayerForNodeGrades(
    { user: { id: 'u1', grade: '3' } },
    res,
    () => {
      nextCalled = true;
    }
  );
  assert.equal(nextCalled, true);
  assert.equal(res.statusCode, null);
});
