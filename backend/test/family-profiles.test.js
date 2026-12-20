import '../config/loadEnv.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import {
  signAccountToken,
  signProfileToken,
  signSetupToken,
  verifyAccountToken,
  verifyProfileToken
} from '../utils/jwt.js';
import {
  authenticate,
  authenticateSetup,
  requireAccountToken,
  requireProfileToken,
  requireRole
} from '../middleware/auth.js';
import {
  setupParentPin,
  enterProfile,
  createChildProfile,
  deleteChildProfile,
  cooldownSecondsForFailures,
  lookupGradiaId,
  loginWithGradiaId,
  setupChildPinAndAvatar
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

test('Profile Service: PIN verification and growing cooldown security', async () => {
  const previousSubscriptionGate = process.env.SUBSCRIPTION_GATE_ENABLED;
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

  process.env.SUBSCRIPTION_GATE_ENABLED = 'true';
  try {
    // 1. First three wrong PINs are free
    const res1 = await enterProfile(parentId, childId, '0000');
    assert.equal(res1.success, false);
    assert.equal(res1.locked, false);
    assert.equal(res1.remainingAttempts, 2);
    await enterProfile(parentId, childId, '0000');
    const res3 = await enterProfile(parentId, childId, '0000');
    assert.equal(res3.locked, false);
    assert.equal(res3.remainingAttempts, 0);

    // 2. 4th wrong PIN -> 30 second cooldown
    const res4 = await enterProfile(parentId, childId, '0000');
    assert.equal(res4.success, false);
    assert.equal(res4.locked, true);
    assert.equal(res4.retryAfterSeconds, 30);
    assert.ok(mockUser.profile_locked_until);

    // 3. Attempt while locked (even with correct PIN) -> BLOCKED
    const resLocked = await enterProfile(parentId, childId, correctPin);
    assert.equal(resLocked.success, false);
    assert.equal(resLocked.locked, true);

    // 4. Unlock time expires -> Correct PIN unlocks and resets failed counter
    mockUser.profileLockedUntil = new Date(Date.now() - 1000).toISOString(); // Expired lock
    mockUser.profile_locked_until = mockUser.profileLockedUntil;
    const resSuccess = await enterProfile(parentId, childId, correctPin, {
      hasFamilyAccessFn: async () => true
    });
    assert.equal(resSuccess.success, true);
    assert.ok(resSuccess.profileToken);
    assert.equal(mockUser.profile_failed_pins, 0);

    // 5. Expired family subscription blocks child profile entry (no token issued)
    const resExpired = await enterProfile(parentId, childId, correctPin, {
      hasFamilyAccessFn: async () => false
    });
    assert.equal(resExpired.success, false);
    assert.equal(resExpired.subscriptionRequired, true);
    assert.equal(resExpired.code, 'SUBSCRIPTION_REQUIRED');
    assert.equal(resExpired.profileToken, undefined);

    // 6. Parent profile entry stays unlocked even when subscription is expired
    const parentUser = {
      id: parentId,
      name: 'Parent User',
      role: 'parent',
      pinHash,
      hasPin: true,
      profileFailedPins: 0,
      profileLockedUntil: null
    };
    User.findById = async (id) => {
      if (id === parentId) return User.mapToModel(parentUser, { includePinHash: true });
      if (id === childId) return User.mapToModel(mockUser, { includePinHash: true });
      return null;
    };
    const resParentExpired = await enterProfile(parentId, parentId, correctPin, {
      hasFamilyAccessFn: async () => false
    });
    assert.equal(resParentExpired.success, true);
    assert.ok(resParentExpired.profileToken);
  } finally {
    User.findById = originalFindById;
    User.updateById = originalUpdateById;
    if (previousSubscriptionGate === undefined) delete process.env.SUBSCRIPTION_GATE_ENABLED;
    else process.env.SUBSCRIPTION_GATE_ENABLED = previousSubscriptionGate;
  }
});

test('Profile Service: child creation enforces KDPA consent and pilot grade restriction', async () => {
  const previousSubscriptionGate = process.env.SUBSCRIPTION_GATE_ENABLED;
  const parentId = 'parent-create-test';

  const originalCount = User.countChildrenByParentId;
  const originalCreate = User.create;
  const originalDelete = User.deleteById;
  const originalFindByGradiaId = User.findByGradiaId;

  User.countChildrenByParentId = async () => 2;
  User.findByGradiaId = async () => null;
  User.create = async (payload) => {
    return {
      id: 'child-new-id',
      ...payload
    };
  };
  User.deleteById = async () => true;
  const deps = {
    recordConsentFn: async () => ({ id: 'consent-child' }),
    getFamilyAccessSummaryFn: async () => ({
      allowed: true,
      reason: 'active',
      isPilot: false,
      subscription: { is_trial: false, children_count: 3, plan: { per_child: false } }
    }),
    db: {
      from: () => ({
        upsert: async () => ({ error: null })
      })
    }
  };

  process.env.SUBSCRIPTION_GATE_ENABLED = 'true';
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
    // The parent sets no PIN or picture: the child chooses both on first login
    assert.equal(child.hasPin, false);
    assert.equal(child.avatar, 'neutral');
    assert.match(child.gradiaId, /^bob\d$/);

    // 5. Rejects adding a child when subscription is expired
    await assert.rejects(
      () => createChildProfile(
        parentId,
        { name: 'Carol', grade: 7, pin: '1234', consent: true },
        {},
        {
          ...deps,
          getFamilyAccessSummaryFn: async () => ({
            allowed: false,
            reason: 'expired',
            isPilot: false,
            subscription: { status: 'expired' }
          })
        }
      ),
      (err) => err.status === 402 && err.code === 'SUBSCRIPTION_REQUIRED'
    );

    // 6. Rejects adding an extra child on an active per-child plan at slot capacity
    await assert.rejects(
      () => createChildProfile(
        parentId,
        { name: 'Carol', grade: 7, pin: '1234', consent: true },
        {},
        {
          ...deps,
          getFamilyAccessSummaryFn: async () => ({
            allowed: true,
            reason: 'active',
            isPilot: false,
            subscription: { is_trial: false, children_count: 2, plan: { per_child: true } }
          })
        }
      ),
      (err) => err.status === 402 && err.code === 'CHILD_SLOT_LIMIT_REACHED'
    );
  } finally {
    User.countChildrenByParentId = originalCount;
    User.create = originalCreate;
    User.deleteById = originalDelete;
    User.findByGradiaId = originalFindByGradiaId;
    if (previousSubscriptionGate === undefined) delete process.env.SUBSCRIPTION_GATE_ENABLED;
    else process.env.SUBSCRIPTION_GATE_ENABLED = previousSubscriptionGate;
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

test('Gradia ID: validation, uniqueness and auto-generation on child creation', async () => {
  const originals = {
    count: User.countChildrenByParentId,
    create: User.create,
    del: User.deleteById,
    find: User.findByGradiaId
  };
  const taken = new Set(['amani7']);
  let created = null;
  User.countChildrenByParentId = async () => 0;
  User.findByGradiaId = async (id) => (taken.has(id) ? { id: 'someone' } : null);
  User.create = async (payload) => {
    created = payload;
    return { id: 'new-child', ...payload };
  };
  User.deleteById = async () => true;
  const deps = {
    recordConsentFn: async () => ({ id: 'c' }),
    getFamilyAccessSummaryFn: async () => ({
      allowed: false,
      reason: 'none',
      isPilot: false,
      subscription: null
    }),
    db: { from: () => ({ upsert: async () => ({ error: null }) }) }
  };
  const base = { name: 'Amani Otieno', grade: 7, pin: '1234', consent: true };

  try {
    for (const bad of ['ab', '7amani', 'has space', 'under_score', 'a'.repeat(21)]) {
      await assert.rejects(
        () => createChildProfile('p1', { ...base, gradiaId: bad }, {}, deps),
        (err) => err.status === 400 && /gradia id/i.test(err.message),
        `should reject ${bad}`
      );
    }

    // Duplicate (case-insensitive) -> 409
    await assert.rejects(
      () => createChildProfile('p1', { ...base, gradiaId: 'Amani7' }, {}, deps),
      (err) => err.status === 409 && /already taken/i.test(err.message)
    );

    // Valid, lowercased
    const ok = await createChildProfile('p1', { ...base, gradiaId: 'Amani8' }, {}, deps);
    assert.equal(ok.gradiaId, 'amani8');
    assert.equal(created.gradiaId, 'amani8');

    // Auto-generated: first name, letters only, plus a digit, unique
    const auto = await createChildProfile('p1', { ...base, name: "Wa-njiru K." }, {}, deps);
    assert.match(auto.gradiaId, /^wanjiru\d$/);
    assert.match(auto.gradiaId, /^[a-z][a-z0-9]{2,19}$/);

    // Very short name still yields a valid ID
    const short = await createChildProfile('p1', { ...base, name: 'Jo' }, {}, deps);
    assert.match(short.gradiaId, /^jo\d$/);
  } finally {
    User.countChildrenByParentId = originals.count;
    User.create = originals.create;
    User.deleteById = originals.del;
    User.findByGradiaId = originals.find;
  }
});

test('Gradia ID: growing cooldown math', () => {
  assert.equal(cooldownSecondsForFailures(1), 0);
  assert.equal(cooldownSecondsForFailures(3), 0);
  assert.equal(cooldownSecondsForFailures(4), 30);
  assert.equal(cooldownSecondsForFailures(5), 60);
  assert.equal(cooldownSecondsForFailures(6), 120);
  assert.equal(cooldownSecondsForFailures(7), 240);
  assert.equal(cooldownSecondsForFailures(8), 480);
  assert.equal(cooldownSecondsForFailures(9), 900);
  assert.equal(cooldownSecondsForFailures(50), 900);
});

test('Gradia ID: lookup returns only the first name; login success, failure and cooldown', async () => {
  const previousSubscriptionGate = process.env.SUBSCRIPTION_GATE_ENABLED;
  const pinHash = await bcrypt.hash('4321', 10);
  let row = {
    id: 'kid-1',
    name: 'Amani Otieno',
    role: 'learner',
    grade: 7,
    parentId: 'parent-1',
    pin_hash: pinHash,
    gradia_id: 'amani7',
    profile_failed_pins: 0,
    profile_locked_until: null
  };
  const originalFind = User.findByGradiaId;
  const originalUpdate = User.updateById;
  User.findByGradiaId = async (id, opts = {}) =>
    String(id).toLowerCase() === 'amani7' ? User.mapToModel(row, { includePinHash: opts.includePinHash }) : null;
  User.updateById = async (id, updates) => {
    row = { ...row, ...updates };
    return User.mapToModel(row);
  };

  process.env.SUBSCRIPTION_GATE_ENABLED = 'true';
  try {
    // Lookup: first name only, nothing else
    const found = await lookupGradiaId('Amani7');
    assert.deepEqual(found, { displayName: 'Amani' });
    assert.equal(await lookupGradiaId('nobody1'), null);
    assert.equal(await lookupGradiaId('x'), null);

    // Not loggable: parent role. A child with no PIN yet is looked up with needsSetup
    const savedRow = row;
    row = { ...savedRow, role: 'parent' };
    assert.equal(await lookupGradiaId('amani7'), null);
    row = { ...savedRow, pin_hash: null };
    assert.deepEqual(await lookupGradiaId('amani7'), { displayName: 'Amani', needsSetup: true });
    row = savedRow;

    // Unknown ID gives the same generic failure as a wrong PIN would not reveal
    const unknown = await loginWithGradiaId('nobody1', '4321');
    assert.equal(unknown.success, false);
    assert.equal(unknown.locked, false);

    // Wrong PIN x3 free, 4th locks for 30s
    for (let i = 0; i < 3; i += 1) {
      const r = await loginWithGradiaId('amani7', '0000');
      assert.equal(r.success, false);
      assert.equal(r.locked, false);
    }
    const locked = await loginWithGradiaId('amani7', '0000');
    assert.equal(locked.locked, true);
    assert.equal(locked.retryAfterSeconds, 30);

    // Correct PIN during cooldown is still blocked
    const blocked = await loginWithGradiaId('amani7', '4321');
    assert.equal(blocked.locked, true);
    assert.ok(blocked.retryAfterSeconds >= 1 && blocked.retryAfterSeconds <= 30);

    // Cooldown expires; another wrong PIN doubles to 60s
    row = { ...row, profile_locked_until: new Date(Date.now() - 1000).toISOString() };
    const second = await loginWithGradiaId('amani7', '0000');
    assert.equal(second.retryAfterSeconds, 60);

    // Cooldown expires; correct PIN succeeds, resets counters, issues profile token
    row = { ...row, profile_locked_until: new Date(Date.now() - 1000).toISOString() };
    const ok = await loginWithGradiaId('AMANI7', '4321', {
      hasFamilyAccessFn: async () => true
    });
    assert.equal(ok.success, true);
    assert.equal(row.profile_failed_pins, 0);
    assert.equal(row.profile_locked_until, null);
    const decoded = verifyProfileToken(ok.profileToken);
    assert.equal(decoded.tokenType, 'profile');
    assert.equal(decoded.parentId, 'parent-1');
    assert.equal(ok.token, ok.profileToken);
    assert.equal(ok.user.gradiaId, 'amani7');

    // Expired subscription blocks Gradia ID login after valid PIN
    const expiredLogin = await loginWithGradiaId('AMANI7', '4321', {
      hasFamilyAccessFn: async () => false
    });
    assert.equal(expiredLogin.success, false);
    assert.equal(expiredLogin.subscriptionRequired, true);
    assert.equal(expiredLogin.code, 'SUBSCRIPTION_REQUIRED');
    assert.equal(expiredLogin.profileToken, undefined);

    // No hash leak anywhere in responses
    for (const payload of [found, unknown, locked, blocked, ok]) {
      const text = JSON.stringify(payload);
      assert.ok(!/pin_?hash|\$2[aby]\$/i.test(text), 'response must not contain PIN hash');
    }

    // Bad PIN format is a 400
    await assert.rejects(() => loginWithGradiaId('amani7', '12'), (err) => err.status === 400);
  } finally {
    User.findByGradiaId = originalFind;
    User.updateById = originalUpdate;
    if (previousSubscriptionGate === undefined) delete process.env.SUBSCRIPTION_GATE_ENABLED;
    else process.env.SUBSCRIPTION_GATE_ENABLED = previousSubscriptionGate;
  }
});

test('Child first login: needsSetup, setup-only token, one-time PIN and avatar, no overwrite', async () => {
  const previousSubscriptionGate = process.env.SUBSCRIPTION_GATE_ENABLED;
  delete process.env.SUBSCRIPTION_GATE_ENABLED;
  let row = {
    id: 'kid-new',
    name: 'Zuri Achieng',
    role: 'learner',
    grade: 7,
    parentId: 'parent-1',
    pin_hash: null,
    avatar: 'neutral',
    gradia_id: 'zuri5',
    profile_failed_pins: 0,
    profile_locked_until: null
  };
  const originalFindByGradiaId = User.findByGradiaId;
  const originalFindById = User.findById;
  const originalUpdateIfNoPin = User.updateIfNoPin;
  const originalUpdateById = User.updateById;
  User.updateById = async (id, updates) => {
    row = { ...row, ...updates };
    return User.mapToModel(row);
  };
  User.findByGradiaId = async (id, opts = {}) =>
    String(id).toLowerCase() === 'zuri5' ? User.mapToModel(row, { includePinHash: opts.includePinHash }) : null;
  User.findById = async (id, _admin, opts = {}) =>
    id === row.id ? User.mapToModel(row, { includePinHash: opts.includePinHash }) : null;
  User.updateIfNoPin = async (id, updates) => {
    if (id !== row.id || row.pin_hash) return null;
    row = { ...row, ...updates };
    return User.mapToModel(row, { includePinHash: true });
  };

  try {
    // /gradia/login with no PIN on a child with no PIN: needsSetup and a setup token, no normal token
    const first = await loginWithGradiaId('zuri5');
    assert.equal(first.success, true);
    assert.equal(first.needsSetup, true);
    assert.ok(first.setupToken);
    assert.equal(first.profileToken, undefined);
    assert.equal(first.token, undefined);
    assert.equal(first.user.hasPin, false);

    // The setup token is rejected by normal routes and accepted only by the setup middleware
    const bearer = { authorization: `Bearer ${first.setupToken}` };
    let status = null;
    const res = { status(c) { status = c; return this; }, json() { return this; } };
    let reached = false;
    authenticate({ headers: bearer }, res, () => { reached = true; });
    assert.equal(reached, false);
    assert.equal(status, 403);
    const setupReq = { headers: bearer };
    authenticateSetup(setupReq, res, () => { reached = true; });
    assert.equal(reached, true);
    assert.equal(setupReq.user.id, 'kid-new');
    // A normal profile token does not pass the setup middleware
    status = null;
    reached = false;
    authenticateSetup(
      { headers: { authorization: `Bearer ${signProfileToken({ id: 'kid-new', role: 'learner', name: 'Zuri' }, 'parent-1')}` } },
      res,
      () => { reached = true; }
    );
    assert.equal(reached, false);
    assert.equal(status, 403);

    // Bad input is rejected before anything is written
    await assert.rejects(() => setupChildPinAndAvatar('kid-new', { pin: '12', avatar: 'engineer-m' }), (e) => e.status === 400);
    await assert.rejects(() => setupChildPinAndAvatar('kid-new', { pin: '1234', avatar: '' }), (e) => e.status === 400);
    assert.equal(row.pin_hash, null);

    // Sets PIN and avatar once; returns a normal profile token
    const done = await setupChildPinAndAvatar('kid-new', { pin: '4321', avatar: 'engineer-m' });
    assert.equal(done.success, true);
    assert.ok(done.profileToken);
    assert.equal(verifyProfileToken(done.profileToken).id, 'kid-new');
    assert.equal(done.user.avatar, 'engineer-m');
    assert.equal(done.user.hasPin, true);
    assert.ok(await bcrypt.compare('4321', row.pin_hash));
    assert.ok(!/pin_?hash|\$2[aby]\$/i.test(JSON.stringify(done)));

    // Never overwrites an existing PIN
    const savedHash = row.pin_hash;
    await assert.rejects(
      () => setupChildPinAndAvatar('kid-new', { pin: '9999', avatar: 'doctor-f' }),
      (e) => e.status === 409 && e.code === 'PIN_ALREADY_SET'
    );
    assert.equal(row.pin_hash, savedHash);
    assert.equal(row.avatar, 'engineer-m');

    // After setup, login without a PIN is refused (400) and with the PIN works
    await assert.rejects(() => loginWithGradiaId('zuri5'), (e) => e.status === 400);
    const ok = await loginWithGradiaId('zuri5', '4321');
    assert.equal(ok.success, true);
    assert.equal(ok.needsSetup, undefined);

    // Expired family plan blocks setup
    row = { ...row, pin_hash: null };
    process.env.SUBSCRIPTION_GATE_ENABLED = 'true';
    const blocked = await loginWithGradiaId('zuri5', undefined, { hasFamilyAccessFn: async () => false });
    assert.equal(blocked.success, false);
    assert.equal(blocked.subscriptionRequired, true);
    assert.equal(blocked.setupToken, undefined);
  } finally {
    User.findByGradiaId = originalFindByGradiaId;
    User.findById = originalFindById;
    User.updateIfNoPin = originalUpdateIfNoPin;
    User.updateById = originalUpdateById;
    if (previousSubscriptionGate === undefined) delete process.env.SUBSCRIPTION_GATE_ENABLED;
    else process.env.SUBSCRIPTION_GATE_ENABLED = previousSubscriptionGate;
  }
});

test('Profile picker: a child with no PIN enters via needsSetup, not a PIN guess', async () => {
  const row = {
    id: 'kid-nopin', name: 'Neo', role: 'learner', grade: 7, parentId: 'parent-9',
    pin_hash: null, profile_failed_pins: 0, profile_locked_until: null
  };
  const originalFindById = User.findById;
  User.findById = async () => User.mapToModel(row, { includePinHash: true });
  try {
    const res = await enterProfile('parent-9', 'kid-nopin', undefined);
    assert.equal(res.success, true);
    assert.equal(res.needsSetup, true);
    assert.ok(res.setupToken);
    assert.equal(res.profileToken, undefined);
  } finally {
    User.findById = originalFindById;
  }
});
