import '../config/loadEnv.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import { registerParent } from '../learner/controllers/authController.js';
import { createChildProfile, deleteChildProfile } from '../family/services/profileService.js';
import { User } from '../models/User.js';
import { validateRegister } from '../middleware/validate.js';

const responseRecorder = () => {
  const result = { statusCode: 200, body: null };
  return {
    result,
    status(code) {
      result.statusCode = code;
      return this;
    },
    json(body) {
      result.body = body;
      return this;
    }
  };
};

test('signup validation requires explicit privacy consent', () => {
  let nextCalled = false;
  const res = responseRecorder();
  validateRegister({
    body: {
      name: 'Parent Name',
      email: 'parent@example.com',
      password: 'password123',
      is_adult: true
    }
  }, res, () => { nextCalled = true; });

  assert.equal(nextCalled, false);
  assert.equal(res.result.statusCode, 400);
  assert.match(res.result.message || res.result.body.message, /privacy notice/i);
});

test('signup is rolled back if consent cannot be recorded', async () => {
  const originals = {
    findByEmail: User.findByEmail,
    create: User.create,
    deleteById: User.deleteById
  };
  const deletedIds = [];
  User.findByEmail = async () => null;
  User.create = async (payload) => ({ id: 'consent-parent', ...payload });
  User.deleteById = async (id) => { deletedIds.push(id); };

  try {
    const res = responseRecorder();
    await registerParent({
      body: {
        name: 'Parent Name',
        email: 'parent@example.com',
        password: 'password123',
        is_adult: true,
        privacy_accepted: true
      },
      headers: {},
      ip: '127.0.0.1'
    }, res, {
      recordConsentFn: async () => { throw new Error('consent store unavailable'); }
    });

    assert.equal(res.result.statusCode, 500);
    assert.deepEqual(deletedIds, ['consent-parent']);
    assert.match(res.result.body.error, /failed to register/i);
  } finally {
    User.findByEmail = originals.findByEmail;
    User.create = originals.create;
    User.deleteById = originals.deleteById;
  }
});

test('child profile creation rolls back if required consent cannot be recorded', async () => {
  const originals = {
    count: User.countChildrenByParentId,
    create: User.create,
    deleteById: User.deleteById,
    findByGradiaId: User.findByGradiaId
  };
  const deletedIds = [];
  User.countChildrenByParentId = async () => 0;
  User.findByGradiaId = async () => null;
  User.create = async (payload) => ({ id: 'consent-child', ...payload });
  User.deleteById = async (id) => { deletedIds.push(id); };
  // Stand-in family access: an active flat-plan family, so the run gets past the subscription check
  // and reaches the consent step this test is about. No database is touched.
  const access = {
    allowed: true,
    reason: 'active',
    isPilot: false,
    subscription: { is_trial: false, children_count: 5, plan: { per_child: false } }
  };

  try {
    await assert.rejects(
      () => createChildProfile(
        'parent-1',
        { name: 'Child Name', grade: 7, pin: '1234', consent: true },
        {},
        {
          recordConsentFn: async () => { throw new Error('consent store unavailable'); },
          getFamilyAccessSummaryFn: async () => access,
          db: { from: () => ({ upsert: async () => ({ error: null }) }) }
        }
      ),
      /unable to record required child data consent/i
    );
    assert.deepEqual(deletedIds, ['consent-child']);
  } finally {
    User.countChildrenByParentId = originals.count;
    User.findByGradiaId = originals.findByGradiaId;
    User.create = originals.create;
    User.deleteById = originals.deleteById;
  }
});

test('child deletion records withdrawal and deletes all learning tables before the profile', async () => {
  const originals = {
    findById: User.findById,
    deleteById: User.deleteById
  };
  const parentId = 'delete-parent';
  const childId = 'delete-child';
  const pinHash = await bcrypt.hash('1234', 4);
  const deletedTables = [];
  let withdrawal = null;
  let childDeleted = false;

  User.findById = async (id) => {
    if (id === parentId) return { id: parentId, pinHash };
    if (id === childId) return { id: childId, parentId };
    return null;
  };
  User.deleteById = async (id) => {
    assert.equal(id, childId);
    childDeleted = true;
  };
  const db = {
    from(table) {
      return {
        delete() {
          return {
            async eq() {
              deletedTables.push(table);
              return { error: null };
            }
          };
        }
      };
    }
  };

  try {
    await deleteChildProfile(
      parentId,
      childId,
      { pin: '1234' },
      {},
      {
        db,
        recordConsentFn: async (record) => { withdrawal = record; }
      }
    );

    assert.equal(withdrawal.type, 'withdrawn');
    assert.equal(withdrawal.parentId, parentId);
    assert.equal(withdrawal.childId, childId);
    assert.deepEqual(deletedTables, [
      'skill_attempts',
      'skill_mastery',
      'lesson_progress',
      'learner_step_state',
      'question_bank_serves',
      'prerequisite_edge_jobs',
      'prerequisite_remediation_events',
      'parent_child_links'
    ]);
    assert.equal(childDeleted, true);
  } finally {
    User.findById = originals.findById;
    User.deleteById = originals.deleteById;
  }
});
