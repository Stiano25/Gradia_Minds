import bcrypt from 'bcrypt';
import { User } from '../../models/User.js';
import { getDbClient } from '../../config/supabase.js';
import { signProfileToken } from '../../utils/jwt.js';
import { recordConsent } from './consentService.js';

const PIN_REGEX = /^\d{4}$/;
const MAX_CHILDREN_PER_FAMILY = 6;
const ALLOWED_PILOT_GRADES = [7, 8, 9];
const BCRYPT_SALT_ROUNDS = 10;

export const publicProfileUser = (user) => {
  const isLocked = Boolean(
    user.profileLockedUntil && new Date(user.profileLockedUntil) > new Date()
  );

  return {
    id: user.id,
    name: user.name,
    role: user.role, // 'parent' or 'learner'
    grade: user.grade ?? null,
    avatar: user.avatar || null,
    parentId: user.parentId || null,
    gradeYear: user.gradeYear || 2027,
    birthMonth: user.birthMonth || null,
    birthYear: user.birthYear || null,
    hasPin: user.hasPin ?? Boolean(user.pin_hash || user.pinHash),
    isLocked,
    lockedUntil: isLocked ? user.profileLockedUntil : null
  };
};

/**
 * List all family profiles (parent + children).
 */
export const listFamilyProfiles = async (parentId) => {
  const parent = await User.findById(parentId);
  if (!parent) {
    const error = new Error('Parent account not found');
    error.status = 404;
    throw error;
  }

  const children = await User.findChildrenByParentId(parentId);

  const formattedParent = publicProfileUser(parent);
  const formattedChildren = children.map(publicProfileUser);

  return {
    parent: formattedParent,
    children: formattedChildren,
    profiles: [formattedParent, ...formattedChildren]
  };
};

/**
 * Set up initial PIN for parent profile.
 */
export const setupParentPin = async (parentId, pin) => {
  if (!pin || !PIN_REGEX.test(String(pin))) {
    const error = new Error('PIN must be exactly 4 digits');
    error.status = 400;
    throw error;
  }

  const pinHash = await bcrypt.hash(String(pin), BCRYPT_SALT_ROUNDS);
  await User.updateById(parentId, {
    pin_hash: pinHash,
    profile_failed_pins: 0,
    profile_locked_until: null
  });

  return { message: 'Parent PIN configured successfully' };
};

/**
 * Enter a profile with 4-digit PIN.
 */
export const enterProfile = async (accountId, targetProfileId, pin) => {
  if (!pin || !PIN_REGEX.test(String(pin))) {
    const error = new Error('4-digit PIN is required');
    error.status = 400;
    throw error;
  }

  const target = await User.findById(targetProfileId, true, {
    includePinHash: true,
    includePasswordHash: true
  });

  if (!target) {
    const error = new Error('Profile not found');
    error.status = 404;
    throw error;
  }

  // Ensure target belongs to this family account
  const isParent = target.id === accountId;
  const isChildOfAccount = target.parentId === accountId;

  if (!isParent && !isChildOfAccount) {
    const error = new Error('Profile does not belong to this family');
    error.status = 403;
    throw error;
  }

  // Check lockout status
  if (target.profileLockedUntil && new Date(target.profileLockedUntil) > new Date()) {
    const minutesRemaining = Math.max(
      1,
      Math.ceil((new Date(target.profileLockedUntil).getTime() - Date.now()) / 60000)
    );
    return {
      success: false,
      locked: true,
      lockedUntil: target.profileLockedUntil,
      message: `Profile is locked due to too many failed attempts. Try again in ${minutesRemaining} minute(s).`
    };
  }

  // Check if PIN exists
  if (!target.pinHash) {
    // If it is parent and no PIN was configured yet, allow setting it now
    if (isParent) {
      await setupParentPin(accountId, pin);
      const token = signProfileToken(target, accountId);
      return {
        success: true,
        profileToken: token,
        token,
        user: publicProfileUser(target)
      };
    }

    const error = new Error('Profile has no PIN set. Ask parent to reset PIN.');
    error.status = 400;
    throw error;
  }

  // Verify PIN
  const isValid = await bcrypt.compare(String(pin), target.pinHash);

  if (!isValid) {
    const failedCount = (target.profileFailedPins || 0) + 1;

    if (failedCount >= 5) {
      const lockedUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
      await User.updateById(target.id, {
        profile_failed_pins: failedCount,
        profile_locked_until: lockedUntil
      });

      return {
        success: false,
        locked: true,
        lockedUntil,
        remainingAttempts: 0,
        message: 'Profile locked for 15 minutes due to 5 consecutive incorrect PIN attempts.'
      };
    }

    await User.updateById(target.id, {
      profile_failed_pins: failedCount
    });

    const remainingAttempts = 5 - failedCount;
    return {
      success: false,
      locked: false,
      remainingAttempts,
      message: `Incorrect PIN. ${remainingAttempts} attempt(s) remaining.`
    };
  }

  // PIN is correct - reset failed pins and generate profile token
  await User.updateById(target.id, {
    profile_failed_pins: 0,
    profile_locked_until: null
  });

  const profileToken = signProfileToken(target, target.parentId || accountId);

  return {
    success: true,
    profileToken,
    token: profileToken,
    user: publicProfileUser(target)
  };
};

/**
 * Create a child profile under a parent account.
 */
export const createChildProfile = async (
  parentId,
  { name, grade, birthMonth, birthYear, avatar, pin, consent },
  reqContext = {},
  { recordConsentFn = recordConsent, db = getDbClient() } = {}
) => {
  if (!consent) {
    const error = new Error('Parental consent is required to create a child profile under the Data Protection Act');
    error.status = 400;
    throw error;
  }

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    const error = new Error('Child display name must be at least 2 characters');
    error.status = 400;
    throw error;
  }

  const gradeNum = Number(grade);
  if (!ALLOWED_PILOT_GRADES.includes(gradeNum)) {
    const error = new Error('Grade must be 7, 8, or 9 for the pilot curriculum');
    error.status = 400;
    throw error;
  }

  if (!pin || !PIN_REGEX.test(String(pin))) {
    const error = new Error('Child PIN must be a 4-digit code');
    error.status = 400;
    throw error;
  }

  const currentCount = await User.countChildrenByParentId(parentId);
  if (currentCount >= MAX_CHILDREN_PER_FAMILY) {
    const error = new Error(`Maximum of ${MAX_CHILDREN_PER_FAMILY} children per family account`);
    error.status = 400;
    throw error;
  }

  const pinHash = await bcrypt.hash(String(pin), BCRYPT_SALT_ROUNDS);

  const child = await User.create({
    name: name.trim(),
    email: null,
    role: 'learner',
    grade: gradeNum,
    parentId,
    pinHash,
    birthMonth: birthMonth ? Number(birthMonth) : null,
    birthYear: birthYear ? Number(birthYear) : null,
    avatar: avatar || 'avatar1',
    gradeYear: 2027
  });

  // Record consent record (Kenya Data Protection Act)
  try {
    await recordConsentFn({
      parentId,
      childId: child.id,
      type: 'child_data',
      noticeVersion: reqContext.noticeVersion || '2026-11-27',
      ip: reqContext.ip,
      userAgent: reqContext.userAgent
    });
  } catch (err) {
    try {
      await User.deleteById(child.id);
    } catch (rollbackError) {
      console.error('Failed to remove child profile after consent recording failed:', rollbackError);
    }
    const error = new Error('Unable to record required child data consent. Profile was not created.');
    error.status = 500;
    throw error;
  }

  // Auto-populate parent_child_links for backwards compatibility with parent report service
  const { error: linkError } = await db
    .from('parent_child_links')
    .upsert(
      { parent_id: parentId, child_id: child.id },
      { onConflict: 'parent_id,child_id' }
    );
  if (linkError) {
    await User.deleteById(child.id);
    throw linkError;
  }

  return publicProfileUser(child);
};

/**
 * Update child profile details (name, avatar, grade).
 */
export const updateChildProfile = async (parentId, childId, updates) => {
  const child = await User.findById(childId);
  if (!child || child.parentId !== parentId) {
    const error = new Error('Child profile not found');
    error.status = 404;
    throw error;
  }

  const allowedUpdates = {};

  if (updates.name && typeof updates.name === 'string' && updates.name.trim().length >= 2) {
    allowedUpdates.name = updates.name.trim();
  }

  if (updates.avatar && typeof updates.avatar === 'string') {
    allowedUpdates.avatar = updates.avatar.trim();
  }

  if (updates.grade !== undefined && updates.grade !== null) {
    const gradeNum = Number(updates.grade);
    if (!ALLOWED_PILOT_GRADES.includes(gradeNum)) {
      const error = new Error('Grade must be 7, 8, or 9');
      error.status = 400;
      throw error;
    }
    allowedUpdates.grade = gradeNum;
  }

  const updated = await User.updateById(childId, allowedUpdates);
  return publicProfileUser(updated);
};

/**
 * Reset a profile's PIN using account password verification.
 */
export const resetProfilePin = async (parentId, targetProfileId, { password, newPin }) => {
  if (!password) {
    const error = new Error('Account password is required to reset PIN');
    error.status = 400;
    throw error;
  }

  if (!newPin || !PIN_REGEX.test(String(newPin))) {
    const error = new Error('New PIN must be exactly 4 digits');
    error.status = 400;
    throw error;
  }

  const parent = await User.findById(parentId, true, { includePasswordHash: true });
  if (!parent || !parent.passwordHash) {
    const error = new Error('Parent account not found');
    error.status = 404;
    throw error;
  }

  const passwordMatches = await bcrypt.compare(password, parent.passwordHash);
  if (!passwordMatches) {
    const error = new Error('Incorrect account password');
    error.status = 401;
    throw error;
  }

  const target = await User.findById(targetProfileId);
  if (!target || (target.id !== parentId && target.parentId !== parentId)) {
    const error = new Error('Profile not found in this family');
    error.status = 404;
    throw error;
  }

  const pinHash = await bcrypt.hash(String(newPin), BCRYPT_SALT_ROUNDS);
  await User.updateById(targetProfileId, {
    pin_hash: pinHash,
    profile_failed_pins: 0,
    profile_locked_until: null
  });

  return { message: 'PIN reset successfully' };
};

/**
 * Delete a child profile and purge all learning data per KDPA requirements.
 */
export const deleteChildProfile = async (
  parentId,
  childId,
  { pin },
  reqContext = {},
  { recordConsentFn = recordConsent, db = getDbClient() } = {}
) => {
  if (!pin || !PIN_REGEX.test(String(pin))) {
    const error = new Error('Parent 4-digit PIN is required to authorize deletion');
    error.status = 400;
    throw error;
  }

  const parent = await User.findById(parentId, true, { includePinHash: true });
  if (!parent || !parent.pinHash) {
    const error = new Error('Parent PIN not configured');
    error.status = 400;
    throw error;
  }

  const pinMatches = await bcrypt.compare(String(pin), parent.pinHash);
  if (!pinMatches) {
    const error = new Error('Incorrect parent PIN');
    error.status = 401;
    throw error;
  }

  const child = await User.findById(childId);
  if (!child || child.parentId !== parentId) {
    const error = new Error('Child profile not found in this family');
    error.status = 404;
    throw error;
  }

  // 1. Record withdrawal of consent
  await recordConsentFn({
    parentId,
    childId,
    type: 'withdrawn',
    noticeVersion: reqContext.noticeVersion || '2026-11-27',
    ip: reqContext.ip,
    userAgent: reqContext.userAgent
  });

  // 2. Explicitly purge learning records across all tables
  const tablesWithUserId = [
    'skill_attempts',
    'skill_mastery',
    'lesson_progress',
    'learner_model',
    'session_reviews',
    'twin_consistency'
  ];

  for (const table of tablesWithUserId) {
    const { error } = await db.from(table).delete().eq('user_id', childId);
    if (error) throw error;
  }

  // 3. Remove parent_child_links
  const { error: linkError } = await db.from('parent_child_links').delete().eq('child_id', childId);
  if (linkError) throw linkError;

  // 4. Delete the child user record
  await User.deleteById(childId);

  return {
    message: 'Child profile and all associated learning data permanently deleted'
  };
};

/**
 * Delete family account and all children data.
 */
export const deleteAccount = async (parentId, { password }, reqContext = {}) => {
  if (!password) {
    const error = new Error('Account password is required to delete family account');
    error.status = 400;
    throw error;
  }

  const parent = await User.findById(parentId, true, { includePasswordHash: true });
  if (!parent || !parent.passwordHash) {
    const error = new Error('Account not found');
    error.status = 404;
    throw error;
  }

  const passwordMatches = await bcrypt.compare(password, parent.passwordHash);
  if (!passwordMatches) {
    const error = new Error('Incorrect account password');
    error.status = 401;
    throw error;
  }

  // Record consent withdrawal for family
  await recordConsent({
    parentId,
    childId: null,
    type: 'withdrawn',
    noticeVersion: reqContext.noticeVersion || '2026-11-27',
    ip: reqContext.ip,
    userAgent: reqContext.userAgent
  });

  // Delete parent user (PostgreSQL CASCADE will clean up children, subscriptions, payments, links)
  await User.deleteById(parentId);

  return { message: 'Family account and all data deleted' };
};

export default {
  publicProfileUser,
  listFamilyProfiles,
  setupParentPin,
  enterProfile,
  createChildProfile,
  updateChildProfile,
  resetProfilePin,
  deleteChildProfile,
  deleteAccount
};
