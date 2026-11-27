import '../config/loadEnv.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../app.js';
import { signAccountToken, signProfileToken } from '../utils/jwt.js';
import { clearAuthSessionStorage } from '../../frontend/src/store/authSession.js';

const parentId = 'token-flow-parent';
const childId = 'token-flow-child';
const accountToken = signAccountToken({
  id: parentId,
  name: 'Test Parent',
  role: 'parent'
});
const parentProfileToken = signProfileToken({
  id: parentId,
  name: 'Test Parent',
  role: 'parent'
});
const childProfileToken = signProfileToken({
  id: childId,
  name: 'Test Child',
  role: 'learner',
  parentId
}, parentId);

test('HTTP routes enforce account and profile token scopes', async () => {
  const app = createApp();

  const accountCannotAccessParentApi = await request(app)
    .get('/api/parent/children')
    .set('Authorization', `Bearer ${accountToken}`);
  assert.equal(accountCannotAccessParentApi.status, 403);

  const childCannotAccessParentApi = await request(app)
    .get('/api/parent/children')
    .set('Authorization', `Bearer ${childProfileToken}`);
  assert.equal(childCannotAccessParentApi.status, 403);

  const childCannotManageFamily = await request(app)
    .post('/api/profiles/children')
    .set('Authorization', `Bearer ${childProfileToken}`)
    .send({ name: 'Other Child', grade: 7, pin: '1234', consent: true });
  assert.equal(childCannotManageFamily.status, 403);

  const childCannotViewPaymentHistory = await request(app)
    .get('/api/payments/history')
    .set('Authorization', `Bearer ${childProfileToken}`);
  assert.equal(childCannotViewPaymentHistory.status, 403);

  const profileTokenCannotListProfiles = await request(app)
    .get('/api/profiles')
    .set('Authorization', `Bearer ${parentProfileToken}`);
  assert.equal(profileTokenCannotListProfiles.status, 403);

  const accountTokenCannotUseLearnerApi = await request(app)
    .get('/api/learner/profile')
    .set('Authorization', `Bearer ${accountToken}`);
  assert.equal(accountTokenCannotUseLearnerApi.status, 403);
});

test('switchProfile logout clears persisted account/profile tokens and learner quiz state', () => {
  const makeStorage = () => {
    const values = new Map();
    return {
      getItem: (key) => values.get(key) || null,
      setItem: (key, value) => values.set(key, String(value)),
      removeItem: (key) => values.delete(key),
      clear: () => values.clear(),
      get length() { return values.size; },
      key: (index) => [...values.keys()][index] || null
    };
  };
  const originalWindow = globalThis.window;
  const originalLocalStorage = globalThis.localStorage;
  const originalSessionStorage = globalThis.sessionStorage;
  globalThis.window = {};
  globalThis.localStorage = makeStorage();
  globalThis.sessionStorage = makeStorage();
  globalThis.localStorage.setItem('accountToken', accountToken);
  globalThis.localStorage.setItem('token', accountToken);
  globalThis.localStorage.setItem('accountUser', JSON.stringify({ id: parentId }));
  globalThis.localStorage.setItem('quiz_answers_lesson-1', '[]');
  globalThis.localStorage.setItem('failed_lesson_id', 'lesson-1');
  globalThis.sessionStorage.setItem('profileToken', childProfileToken);
  globalThis.sessionStorage.setItem('token', childProfileToken);
  globalThis.sessionStorage.setItem('user', JSON.stringify({ id: childId }));
  try {
    clearAuthSessionStorage(globalThis.localStorage, globalThis.sessionStorage);
    assert.equal(globalThis.localStorage.getItem('accountToken'), null);
    assert.equal(globalThis.localStorage.getItem('token'), null);
    assert.equal(globalThis.localStorage.getItem('accountUser'), null);
    assert.equal(globalThis.localStorage.getItem('quiz_answers_lesson-1'), null);
    assert.equal(globalThis.localStorage.getItem('failed_lesson_id'), null);
    assert.equal(globalThis.sessionStorage.getItem('profileToken'), null);
    assert.equal(globalThis.sessionStorage.getItem('user'), null);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    if (originalLocalStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = originalLocalStorage;
    if (originalSessionStorage === undefined) delete globalThis.sessionStorage;
    else globalThis.sessionStorage = originalSessionStorage;
  }
});
