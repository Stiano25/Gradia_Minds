import '../config/loadEnv.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateRegister } from '../middleware/validate.js';
import { publicUser } from '../learner/controllers/authController.js';
import { User } from '../models/User.js';
import request from 'supertest';
import { createApp } from '../app.js';
import bcrypt from 'bcrypt';

test('validateRegister allows parent registration without grade', () => {
  const req = {
    body: {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      privacy_accepted: true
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
  const { registerParent } = await import('../learner/controllers/authController.js');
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
        is_adult: true,
        privacy_accepted: true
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

    await registerParent(req, res, {
      recordConsentFn: async () => ({ id: 'consent-1' })
    });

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

test('HTTP signup rejects role escalation without accepted privacy consent', async () => {
  const originalCreate = User.create;
  let created = false;
  User.create = async () => {
    created = true;
    throw new Error('User.create should not run without consent');
  };

  try {
    const response = await request(createApp())
      .post('/api/auth/register')
      .send({
        name: 'Test Parent',
        email: 'test-parent@example.com',
        password: 'password123',
        role: 'admin',
        is_adult: true,
        privacy_accepted: false
      });

    assert.equal(response.status, 400);
    assert.match(response.body.message, /privacy notice/i);
    assert.equal(created, false);
  } finally {
    User.create = originalCreate;
  }
});

test('HTTP login response never exposes a password hash', async () => {
  const originalFindByEmail = User.findByEmail;
  const passwordHash = await bcrypt.hash('password123', 4);
  User.findByEmail = async () => ({
    id: 'parent-login-test',
    name: 'Test Parent',
    email: 'parent@example.com',
    role: 'parent',
    passwordHash,
    password_hash: passwordHash
  });

  try {
    const response = await request(createApp())
      .post('/api/auth/login')
      .send({ email: 'parent@example.com', password: 'password123' });

    assert.equal(response.status, 200);
    assert.equal(response.body.user.passwordHash, undefined);
    assert.equal(response.body.user.password_hash, undefined);
    assert.equal(JSON.stringify(response.body).includes(passwordHash), false);
  } finally {
    User.findByEmail = originalFindByEmail;
  }
});
