import bcrypt from 'bcrypt';
import { User } from '../../models/User.js';
import { getDbClient } from '../../config/supabase.js';
import { signProfileToken, signSetupToken } from '../../utils/jwt.js';
import { recordConsent } from './consentService.js';
import { assertBirthday } from './childAge.js';
import {
  evaluateChildCreationAccess,
  getFamilyAccessSummary,
  hasFamilyAccess,
  isSubscriptionGateEnabled,
  MAX_CHILDREN_PER_FAMILY
} from '../../middleware/subscriptionGate.js';

const PIN_REGEX = /^\d{4}$/;
const ALLOWED_PILOT_GRADES = [7, 8, 9];
const BCRYPT_SALT_ROUNDS = 10;
const GRADIA_ID_REGEX = /^[a-z][a-z0-9]{2,19}$/;
const FREE_PIN_ATTEMPTS = 3;
const BASE_COOLDOWN_SECONDS = 30;
const MAX_COOLDOWN_SECONDS = 15 * 60;

/**
 * Growing PIN cooldown: first 3 wrong PINs are free; from the 4th the profile is
 * locked for 30s, doubling with each further failure, capped at 15 minutes.
 */
export const cooldownSecondsForFailures = (failedCount) => {
  if (failedCount <= FREE_PIN_ATTEMPTS) return 0;
  const exponent = Math.min(failedCount - FREE_PIN_ATTEMPTS - 1, 10);
  return Math.min(BASE_COOLDOWN_SECONDS * 2 ** exponent, MAX_COOLDOWN_SECONDS);
};

export const normalizeGradiaId = (value) => {
  const id = String(value ?? '').trim().toLowerCase();
  if (!GRADIA_ID_REGEX.test(id)) {
    const error = new Error('Gradia ID must be 3 to 20 characters: start with a letter, then letters or numbers only');
    error.status = 400;
    throw error;
  }
  return id;
};

const duplicateGradiaIdError = () => {
  const error = new Error('That Gradia ID is already taken. Please choose another.');
  error.status = 409;
  return error;
};

const generateGradiaId = async (name) => {
  let letters = String(name || '').trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, '').slice(0, 15);
  if (letters.length < 2) letters = `${letters}kid`;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const digits = attempt < 10 ? 1 : 2;
    let suffix = '';
    for (let i = 0; i < digits; i += 1) suffix += Math.floor(Math.random() * 10);
    const candidate = `${letters}${suffix}`;
    if (!(await User.findByGradiaId(candidate))) return candidate;
  }
  const error = new Error('Could not generate a Gradia ID. Please choose one yourself.');
  error.status = 409;
  throw error;
};

const lockedResult = (lockedUntil) => {
  const retryAfterSeconds = Math.max(1, Math.ceil((new Date(lockedUntil).getTime() - Date.now()) / 1000));
  const message = retryAfterSeconds < 60
    ? `Too many wrong PINs. Try again in ${retryAfterSeconds} second(s).`
    : `Too many wrong PINs. Try again in ${Math.ceil(retryAfterSeconds / 60)} minute(s).`;
  return { success: false, locked: true, lockedUntil, retryAfterSeconds, message };
};

/**
 * Compare a PIN and record the outcome (growing cooldown on failure, reset on success).
 * Returns { success: true } or a failure/locked result object.
 */
const verifyPinAttempt = async (target, pin) => {
  const isValid = await bcrypt.compare(String(pin), target.pinHash);

  if (isValid) {
    await User.updateById(target.id, {
      profile_failed_pins: 0,
      profile_locked_until: null
    });
    return { success: true };
  }

  const failedCount = (target.profileFailedPins || 0) + 1;
  const cooldown = cooldownSecondsForFailures(failedCount);

  if (cooldown > 0) {
    const lockedUntil = new Date(Date.now() + cooldown * 1000).toISOString();
    await User.updateById(target.id, {
      profile_failed_pins: failedCount,
      profile_locked_until: lockedUntil
    });
    return { ...lockedResult(lockedUntil), remainingAttempts: 0 };
  }

  await User.updateById(target.id, { profile_failed_pins: failedCount });
  const remainingAttempts = FREE_PIN_ATTEMPTS - failedCount;
  return {
    success: false,
    locked: false,
    remainingAttempts,
    message: `Incorrect PIN. ${remainingAttempts} free attempt(s) left before a short wait.`
  };
};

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
    gradiaId: user.gradiaId || null,
    hasPin: user.hasPin ?? Boolean(user.pin_hash || user.pinHash),
    isLocked,
    lockedUntil: isLocked ? user.profileLockedUntil : null
  };
};

/**
 * List all family profiles (parent + children).
 */
export const listFamilyProfiles = async (
  parentId,
  { getFamilyAccessSummaryFn = getFamilyAccessSummary } = {}
) => {
  const parent = await User.findById(parentId);
  if (!parent) {
    const error = new Error('Parent account not found');
    error.status = 404;
    throw error;
  }

  const [children, access] = await Promise.all([
    User.findChildrenByParentId(parentId),
    getFamilyAccessSummaryFn(parentId)
  ]);

  const formattedParent = publicProfileUser(parent);
  const formattedChildren = children.map(publicProfileUser);
  const canAddChild = evaluateChildCreationAccess(access, children.length);

  return {
    parent: formattedParent,
    children: formattedChildren,
    profiles: [formattedParent, ...formattedChildren],
    access: {
      ...access,
      canAddChild
    }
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
export const enterProfile = async (
  accountId,
  targetProfileId,
  pin,
  { hasFamilyAccessFn = hasFamilyAccess } = {}
) => {
  const hasPin = pin !== undefined && pin !== null && String(pin) !== '';
  if (hasPin && !PIN_REGEX.test(String(pin))) {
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

  // A child with no PIN yet sets their own (first login): short-lived setup-only token
  if (!isParent && !target.pinHash) {
    if (isSubscriptionGateEnabled()) {
      const allowed = await hasFamilyAccessFn(target.parentId || accountId);
      if (!allowed) {
        return {
          success: false,
          subscriptionRequired: true,
          code: 'SUBSCRIPTION_REQUIRED',
          message: 'Your family plan has ended. Ask your parent to renew.'
        };
      }
    }
    return {
      success: true,
      needsSetup: true,
      setupToken: signSetupToken(target, target.parentId || accountId),
      user: publicProfileUser(target)
    };
  }

  if (!hasPin) {
    const error = new Error('4-digit PIN is required');
    error.status = 400;
    throw error;
  }

  // Check lockout status
  if (target.profileLockedUntil && new Date(target.profileLockedUntil) > new Date()) {
    return lockedResult(target.profileLockedUntil);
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

  // Verify PIN (growing cooldown on failure, reset on success)
  const attempt = await verifyPinAttempt(target, pin);
  if (!attempt.success) return attempt;

  // Learners cannot enter when family subscription is expired (parent profile stays open to renew)
  if (!isParent && isSubscriptionGateEnabled()) {
    const allowed = await hasFamilyAccessFn(target.parentId || accountId);
    if (!allowed) {
      return {
        success: false,
        subscriptionRequired: true,
        code: 'SUBSCRIPTION_REQUIRED',
        message: 'Your family plan has ended. Ask your parent to renew.'
      };
    }
  }

  const profileToken = signProfileToken(target, target.parentId || accountId);

  return {
    success: true,
    profileToken,
    token: profileToken,
    user: publicProfileUser(target)
  };
};

const isChildProfile = (user) => Boolean(user && user.role === 'learner' && user.parentId);

const isLoggableLearner = (user) => Boolean(isChildProfile(user) && user.pinHash);

/**
 * Public: first name only for a Gradia ID, or null when not found/not loggable.
 */
export const lookupGradiaId = async (gradiaId) => {
  const id = String(gradiaId ?? '').trim().toLowerCase();
  if (!GRADIA_ID_REGEX.test(id)) return null;
  const user = await User.findByGradiaId(id, { includePinHash: true });
  if (!isChildProfile(user)) return null;
  const displayName = String(user.name || '').trim().split(/\s+/)[0];
  // A child with no PIN yet sets their own on first login
  return user.pinHash ? { displayName } : { displayName, needsSetup: true };
};

/**
 * Public: log a child in with Gradia ID + 4-digit PIN.
 */
export const loginWithGradiaId = async (
  gradiaId,
  pin,
  { hasFamilyAccessFn = hasFamilyAccess } = {}
) => {
  const genericFailure = { success: false, locked: false, message: 'Incorrect Gradia ID or PIN.' };
  const id = String(gradiaId ?? '').trim().toLowerCase();
  const hasPin = pin !== undefined && pin !== null && String(pin) !== '';

  if (hasPin && !PIN_REGEX.test(String(pin))) {
    const error = new Error('4-digit PIN is required');
    error.status = 400;
    throw error;
  }
  if (!GRADIA_ID_REGEX.test(id)) return genericFailure;

  const target = await User.findByGradiaId(id, { includePinHash: true });

  // First login: the child has no PIN yet. Hand back a short-lived setup-only token
  // (it can only be used to choose a PIN and picture, nothing else).
  if (isChildProfile(target) && !target.pinHash) {
    if (isSubscriptionGateEnabled()) {
      const allowed = await hasFamilyAccessFn(target.parentId);
      if (!allowed) {
        return {
          success: false,
          subscriptionRequired: true,
          code: 'SUBSCRIPTION_REQUIRED',
          message: 'Your family plan has ended. Ask your parent to renew.'
        };
      }
    }
    return {
      success: true,
      needsSetup: true,
      setupToken: signSetupToken(target, target.parentId),
      user: publicProfileUser(target)
    };
  }

  if (!hasPin) {
    const error = new Error('4-digit PIN is required');
    error.status = 400;
    throw error;
  }
  if (!isLoggableLearner(target)) return genericFailure;

  if (target.profileLockedUntil && new Date(target.profileLockedUntil) > new Date()) {
    return lockedResult(target.profileLockedUntil);
  }

  const attempt = await verifyPinAttempt(target, pin);
  if (!attempt.success) return attempt;

  if (isSubscriptionGateEnabled()) {
    const allowed = await hasFamilyAccessFn(target.parentId);
    if (!allowed) {
      return {
        success: false,
        subscriptionRequired: true,
        code: 'SUBSCRIPTION_REQUIRED',
        message: 'Your family plan has ended. Ask your parent to renew.'
      };
    }
  }

  const profileToken = signProfileToken(target, target.parentId);
  return {
    success: true,
    profileToken,
    token: profileToken,
    user: publicProfileUser(target)
  };
};

const AVATAR_ID_REGEX = /^[a-z0-9][a-z0-9-]{0,39}$/;

/**
 * A child chooses their own PIN and picture, once. Refuses when a PIN already exists,
 * so this route can never change or overwrite a PIN (parents use reset-pin for that).
 */
export const setupChildPinAndAvatar = async (
  childId,
  { pin, avatar },
  { hasFamilyAccessFn = hasFamilyAccess } = {}
) => {
  if (!pin || !PIN_REGEX.test(String(pin))) {
    const error = new Error('PIN must be exactly 4 digits');
    error.status = 400;
    throw error;
  }
  const avatarId = String(avatar ?? '').trim();
  if (!AVATAR_ID_REGEX.test(avatarId)) {
    const error = new Error('Choose a picture');
    error.status = 400;
    throw error;
  }

  const child = await User.findById(childId, true, { includePinHash: true });
  if (!isChildProfile(child)) {
    const error = new Error('Profile not found');
    error.status = 404;
    throw error;
  }
  if (child.pinHash) {
    const error = new Error('This profile already has a PIN. Ask your parent to reset it.');
    error.status = 409;
    error.code = 'PIN_ALREADY_SET';
    throw error;
  }

  if (isSubscriptionGateEnabled()) {
    const allowed = await hasFamilyAccessFn(child.parentId);
    if (!allowed) {
      const error = new Error('Your family plan has ended. Ask your parent to renew.');
      error.status = 402;
      error.code = 'SUBSCRIPTION_REQUIRED';
      throw error;
    }
  }

  const pinHash = await bcrypt.hash(String(pin), BCRYPT_SALT_ROUNDS);
  // Only writes while pin_hash is still null, so two quick requests cannot overwrite each other.
  const updated = await User.updateIfNoPin(childId, {
    pin_hash: pinHash,
    avatar: avatarId,
    profile_failed_pins: 0,
    profile_locked_until: null
  });
  if (!updated) {
    const error = new Error('This profile already has a PIN. Ask your parent to reset it.');
    error.status = 409;
    error.code = 'PIN_ALREADY_SET';
    throw error;
  }

  const profileToken = signProfileToken(updated, updated.parentId);
  return {
    success: true,
    profileToken,
    token: profileToken,
    user: publicProfileUser(updated)
  };
};

/**
 * Create a child profile under a parent account.
 */
export const createChildProfile = async (
  parentId,
  { name, grade, birthMonth, birthYear, avatar, consent, gradiaId },
  reqContext = {},
  {
    recordConsentFn = recordConsent,
    db = getDbClient(),
    getFamilyAccessSummaryFn = getFamilyAccessSummary
  } = {}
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

  assertBirthday(birthMonth, birthYear);

  const currentCount = await User.countChildrenByParentId(parentId);
  if (currentCount >= MAX_CHILDREN_PER_FAMILY) {
    const error = new Error(`Maximum of ${MAX_CHILDREN_PER_FAMILY} children per family account`);
    error.status = 400;
    error.code = 'MAX_CHILDREN_REACHED';
    throw error;
  }

  const access = await getFamilyAccessSummaryFn(parentId);
  const childGate = evaluateChildCreationAccess(access, currentCount);
  if (!childGate.allowed) {
    const error = new Error(childGate.message);
    error.status = childGate.status || 402;
    error.code = childGate.code || 'SUBSCRIPTION_REQUIRED';
    throw error;
  }

  let finalGradiaId;
  if (gradiaId !== undefined && gradiaId !== null && String(gradiaId).trim() !== '') {
    finalGradiaId = normalizeGradiaId(gradiaId);
    if (await User.findByGradiaId(finalGradiaId)) throw duplicateGradiaIdError();
  } else {
    finalGradiaId = await generateGradiaId(name);
  }

  // No PIN or picture from the parent: the child chooses both on their first login.
  const child = await User.create({
    gradiaId: finalGradiaId,
    name: name.trim(),
    email: null,
    role: 'learner',
    grade: gradeNum,
    parentId,
    pinHash: null,
    birthMonth: birthMonth ? Number(birthMonth) : null,
    birthYear: birthYear ? Number(birthYear) : null,
    avatar: avatar || 'neutral',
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

  if (updates.gradiaId !== undefined && updates.gradiaId !== null && String(updates.gradiaId).trim() !== '') {
    const newId = normalizeGradiaId(updates.gradiaId);
    if (newId !== child.gradiaId) {
      const existing = await User.findByGradiaId(newId);
      if (existing && existing.id !== childId) throw duplicateGradiaIdError();
      allowedUpdates.gradia_id = newId;
    }
  } else if (!child.gradiaId) {
    // Children added before IDs were required (or with "Skip for now") get one made from the name.
    allowedUpdates.gradia_id = await generateGradiaId(child.name);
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

  // 2. Explicitly purge learning records across all tables that hold the child's data.
  // learner_profiles cascades from users. Tables not yet created in a database are skipped.
  const isMissingTable = (e) => e && (e.code === '42P01' || e.code === 'PGRST205');
  const purgeTargets = [
    ['skill_attempts', 'user_id'],
    ['skill_mastery', 'user_id'],
    ['lesson_progress', 'user_id'],
    ['learner_step_state', 'learner_id'],
    ['question_bank_serves', 'learner_id'],
    ['prerequisite_edge_jobs', 'user_id'],
    ['prerequisite_remediation_events', 'user_id']
  ];

  for (const [table, column] of purgeTargets) {
    const { error } = await db.from(table).delete().eq(column, childId);
    if (error && !isMissingTable(error)) throw error;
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
  lookupGradiaId,
  loginWithGradiaId,
  setupChildPinAndAvatar,
  createChildProfile,
  updateChildProfile,
  resetProfilePin,
  deleteChildProfile,
  deleteAccount
};
