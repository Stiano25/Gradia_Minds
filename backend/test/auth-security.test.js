import '../config/loadEnv.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateRegister } from '../middleware/validate.js';
import { publicUser, registerLearner } from '../learner/controllers/authController.js';
import { User } from '../models/User.js';

test('validateRegister allows parent registration without grade', () => {
  const req = {
    body: {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123'
    }
  };
  let calledNext = false;
  const next = () => { calledNext = true; };
  const res = {
    status: () => res,
    json: () => res
  };

  validateRegister(req, res, next);
  assert.equal(calledNext, true);
  assert.equal(req.body.grade, null);
});

test('validateRegister validates grade when provided', () => {
  const req = {
    body: {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      grade: 99
    }
  };
  let statusCode = 0;
  let responseData = null;
  const res = {
    status: (code) => {
      statusCode = code;
      return {
        json: (data) => { responseData = data; }
      };
    }
  };
  const next = () => {};

  validateRegister(req, res, next);
  assert.equal(statusCode, 400);
  assert.match(responseData.message, /valid grade/i);
});

test('publicUser removes sensitive password information and does NOT guess role', () => {
  const learnerWithParentEmail = {
    id: 'user-123',
    name: 'Jane Doe (Parent)',
    email: 'parent@eduvibe.com',
    role: 'learner',
    grade: 8,
    avatar: 'avatar1.png',
    passwordHash: 'secret-hash',
    password_hash: 'secret-hash'
  };

  const sanitized = publicUser(learnerWithParentEmail);

  // Role guessing is removed: role remains learner
  assert.equal(sanitized.role, 'learner');
  // Sensitive fields are never exposed
  assert.equal(sanitized.passwordHash, undefined);
  assert.equal(sanitized.password_hash, undefined);
  assert.equal(sanitized.id, 'user-123');
  assert.equal(sanitized.name, 'Jane Doe (Parent)');
});

test('registerLearner ignores any passed role and always registers as parent', async () => {
  const originalCreate = User.create;
  const originalFindByEmail = User.findByEmail;

  let createdPayload = null;
  User.findByEmail = async () => null; // No existing user
  User.create = async (payload) => {
    createdPayload = payload;
    return {
      id: 'parent-123',
      name: payload.name,
      email: payload.email,
      role: payload.role,
      grade: payload.grade,
      avatar: null
    };
  };

  try {
    const req = {
      body: {
        name: 'Hacker Admin',
        email: 'hacker@example.com',
        password: 'password123',
        role: 'admin', // Attempt privilege escalation!
        is_adult: true
      }
    };

    let statusCode = 0;
    let responseBody = null;
    const res = {
      status: (code) => {
        statusCode = code;
        return {
          json: (body) => { responseBody = body; }
        };
      }
    };

    await registerLearner(req, res);

    // Verify created user role is strictly 'parent', not 'admin'
    assert.equal(statusCode, 201);
    assert.equal(createdPayload.role, 'parent');
    assert.equal(responseBody.user.role, 'parent');
    assert.equal(responseBody.user.passwordHash, undefined);
  } finally {
    User.create = originalCreate;
    User.findByEmail = originalFindByEmail;
  }
});
