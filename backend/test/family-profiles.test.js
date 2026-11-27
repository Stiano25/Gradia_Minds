import '../config/loadEnv.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import {
  signAccountToken,
  signProfileToken,
  verifyAccountToken,
  verifyProfileToken
} from '../utils/jwt.js';
import {
  authenticate,
  requireAccountToken,
  requireProfileToken,
  requireRole
} from '../middleware/auth.js';
import {
  setupParentPin,
  enterProfile,
  createChildProfile,
  deleteChildProfile
} from '../family/services/profileService.js';
import { User } from '../models/User.js';
import * as consentService from '../family/services/consentService.js';

test('JWT: dual token architecture distinguishes account vs profile tokens', () => {
  const parent = { id: 'parent-uuid-1', name: 'John Parent', email: 'parent@test.com', role: 'parent' };
  const child = { id: 'child-uuid-1', name: 'Alice Learner', role: 'learner', grade: 8, parentId: parent.id };

  const accountToken = signAccountToken(parent);
  const profileToken = signProfileToken(child, parent.id);

  // Account token checks
  const decodedAccount = verifyAccountToken(accountToken);
  assert.equal(decodedAccount.role, 'account');
  assert.equal(decodedAccount.tokenType, 'account');
  assert.throws(() => verifyProfileToken(accountToken), /expected profile token/);

  // Profile token checks
  const decodedProfile = verifyProfileToken(profileToken);
  assert.equal(decodedProfile.role, 'learner');
  assert.equal(decodedProfile.tokenType, 'profile');
  assert.equal(decodedProfile.grade, 8);
  assert.equal(decodedProfile.parentId, parent.id);
  assert.throws(() => verifyAccountToken(profileToken), /expected account token/);
});

test('Middleware: account token cannot reach learner or parent routes without profile PIN unlock', () => {
  const accountUser = { id: 'parent-uuid-1', role: 'account', tokenType: 'account' };

  // Helper to test middleware
  const testMiddleware = (mw, reqUser, tokenType) => {
    let nextCalled = false;
    let statusCode = 200;
    let responseData = null;

    const req = { user: reqUser, tokenType };
    const res = {
      status: (c) => {
        statusCode = c;
        return { json: (d) => { responseData = d; } };
      }
    };
    const next = () => { nextCalled = true; };

    mw(req, res, next);
    return { nextCalled, statusCode, responseData };
  };

  // 1. Account token trying to access learner route
  const learnerGuard = requireRole('learner');
  const res1 = testMiddleware(learnerGuard, accountUser, 'account');
  assert.equal(res1.nextCalled, false);
  assert.equal(res1.statusCode, 403);

  // 2. Account token trying to access parent dashboard route
  const parentGuard = requireRole('parent');
  const res2 = testMiddleware(parentGuard, accountUser, 'account');
  assert.equal(res2.nextCalled, false);
  assert.equal(res2.statusCode, 403);

  // 3. Child profile token trying to access parent dashboard
  const childProfile = { id: 'child-uuid-1', role: 'learner', tokenType: 'profile' };
  const res3 = testMiddleware(parentGuard, childProfile, 'profile');
  assert.equal(res3.nextCalled, false);
  assert.equal(res3.statusCode, 403);

  // 4. Child profile token accessing learner route -> ALLOWED
  const res4 = testMiddleware(learnerGuard, childProfile, 'profile');
  assert.equal(res4.nextCalled, true);
  assert.equal(res4.statusCode, 200);

  // 5. Learner profile token trying to call profile picker management -> BLOCKED
  const res5 = testMiddleware(requireAccountToken, childProfile, 'profile');
  assert.equal(res5.nextCalled, false);
  assert.equal(res5.statusCode, 403);
});

test('Profile Service: PIN verification and 5-attempt lockout security', async () => {
  const parentId = 'parent-lockout-test';
  const childId = 'child-lockout-test';
  const correctPin = '1234';
  const pinHash = await bcrypt.hash(correctPin, 10);

  let mockUser = {
    id: childId,
    name: 'Test Child',
    role: 'learner',
    grade: 7,
    parentId,
    pinHash,
    hasPin: true,
    profileFailedPins: 0,
    profileLockedUntil: null
  };

  // Mock User methods
  const originalFindById = User.findById;
  const originalUpdateById = User.updateById;

  User.findById = async (id) => {
    if (id === childId) {
      return User.mapToModel(mockUser, { includePinHash: true });
    }
    return null;
  };

  User.updateById = async (id, updates) => {
    mockUser = { ...mockUser, ...updates };
    return User.mapToModel(mockUser, { includePinHash: true });
  };

  try {
    // 1. Wrong PIN attempt 1
    const res1 = await enterProfile(parentId, childId, '0000');
    assert.equal(res1.success, false);
    assert.equal(res1.locked, false);
    assert.equal(res1.remainingAttempts, 4);

    // 2. Wrong PIN attempts 2, 3, 4
    await enterProfile(parentId, childId, '0000');
    await enterProfile(parentId, childId, '0000');
    const res4 = await enterProfile(parentId, childId, '0000');
    assert.equal(res4.remainingAttempts, 1);

    // 3. 5th consecutive failed attempt -> TRIGGERS 15-MINUTE LOCKOUT
    const res5 = await enterProfile(parentId, childId, '0000');
    assert.equal(res5.success, false);
    assert.equal(res5.locked, true);
    assert.equal(res5.remainingAttempts, 0);
    assert.ok(mockUser.profile_locked_until);

    // 4. Attempt while locked (even with correct PIN) -> BLOCKED
    const resLocked = await enterProfile(parentId, childId, correctPin);
    assert.equal(resLocked.success, false);
    assert.equal(resLocked.locked, true);

    // 5. Unlock time expires -> Correct PIN unlocks and resets failed counter
    mockUser.profileLockedUntil = new Date(Date.now() - 1000).toISOString(); // Expired lock
    mockUser.profile_locked_until = mockUser.profileLockedUntil;
    const resSuccess = await enterProfile(parentId, childId, correctPin);
    assert.equal(resSuccess.success, true);
    assert.ok(resSuccess.profileToken);
    assert.equal(mockUser.profile_failed_pins, 0);
  } finally {
    User.findById = originalFindById;
    User.updateById = originalUpdateById;
  }
});

test('Profile Service: child creation enforces KDPA consent and pilot grade restriction', async () => {
  const parentId = 'parent-create-test';

  const originalCount = User.countChildrenByParentId;
  const originalCreate = User.create;
  const originalDelete = User.deleteById;

  User.countChildrenByParentId = async () => 2;
  User.create = async (payload) => {
    return {
      id: 'child-new-id',
      ...payload
    };
  };
  User.deleteById = async () => true;
  const deps = {
    recordConsentFn: async () => ({ id: 'consent-child' }),
    db: {
      from: () => ({
        upsert: async () => ({ error: null })
      })
    }
  };

  try {
    // 1. Rejects if consent not granted
    await assert.rejects(
      () => createChildProfile(parentId, { name: 'Bob', grade: 7, pin: '1234', consent: false }, {}, deps),
      /consent is required/i
    );

    // 2. Rejects if grade is not 7, 8, or 9
    await assert.rejects(
      () => createChildProfile(parentId, { name: 'Bob', grade: 4, pin: '1234', consent: true }, {}, deps),
      /grade must be 7, 8, or 9/i
    );

    // 3. Rejects if PIN is not 4 digits
    await assert.rejects(
      () => createChildProfile(parentId, { name: 'Bob', grade: 7, pin: '12', consent: true }, {}, deps),
      /4-digit code/i
    );

    // 4. Successfully creates child profile when valid
    const child = await createChildProfile(
      parentId,
      { name: 'Bob', grade: 8, birthMonth: 5, birthYear: 2012, pin: '5678', consent: true },
      { ip: '127.0.0.1', userAgent: 'TestRunner' },
      deps
    );

    assert.equal(child.name, 'Bob');
    assert.equal(child.grade, 8);
    assert.equal(child.role, 'learner');
    assert.equal(child.hasPin, true);
  } finally {
    User.countChildrenByParentId = originalCount;
    User.create = originalCreate;
    User.deleteById = originalDelete;
  }
});

test('Profile Service: a seventh child is rejected', async () => {
  const originalCount = User.countChildrenByParentId;
  const originalCreate = User.create;
  let created = false;
  User.countChildrenByParentId = async () => 6;
  User.create = async () => {
    created = true;
    return { id: 'should-not-be-created' };
  };

  try {
    await assert.rejects(
      () => createChildProfile(
        'parent-at-capacity',
        { name: 'Seventh Child', grade: 7, pin: '1234', consent: true },
        {},
        { recordConsentFn: async () => ({ id: 'consent' }) }
      ),
      /maximum of 6 children/i
    );
    assert.equal(created, false);
  } finally {
    User.countChildrenByParentId = originalCount;
    User.create = originalCreate;
  }
});
