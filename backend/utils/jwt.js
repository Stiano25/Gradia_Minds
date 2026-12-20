import jwt from 'jsonwebtoken';

const DEFAULT_ACCESS_EXPIRES_IN = '24h';
const DEFAULT_ACCOUNT_EXPIRES_IN = '30d';
const DEFAULT_PROFILE_EXPIRES_IN = '12h';
const DEFAULT_REFRESH_EXPIRES_IN = '30d';

const getSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not set in environment variables');
  }
  return secret;
};

const getRefreshSecret = () => {
  return process.env.REFRESH_TOKEN_SECRET || `${getSecret()}_refresh_v1`;
};

/**
 * Sign an account token (for family account holder / parent credentials).
 * Valid for 30 days. Used exclusively for profile picker & family management.
 */
export const signAccountToken = (user) => {
  const payload = {
    id: user.id,
    role: 'account',
    email: user.email || null,
    name: user.name,
    tokenType: 'account'
  };

  return jwt.sign(payload, getSecret(), {
    expiresIn: process.env.JWT_ACCOUNT_EXPIRES_IN || DEFAULT_ACCOUNT_EXPIRES_IN
  });
};

/**
 * Sign a profile token (unlocked via PIN).
 * Valid for 12 hours. Used for learning sessions and parent dashboard.
 */
export const signProfileToken = (user, parentId = null) => {
  const payload = {
    id: user.id,
    role: user.role, // 'learner' or 'parent'
    grade: user.grade ?? null,
    email: user.email || null,
    name: user.name,
    parentId: parentId || user.parentId || user.parent_id || null,
    tokenType: 'profile'
  };

  return jwt.sign(payload, getSecret(), {
    expiresIn: process.env.JWT_PROFILE_EXPIRES_IN || DEFAULT_PROFILE_EXPIRES_IN
  });
};

/**
 * Sign a short-lived setup token for a child who has no PIN yet (first login).
 * Carries `setupOnly`: normal routes reject it; only the child setup route accepts it.
 */
export const signSetupToken = (user, parentId = null) => {
  const payload = {
    id: user.id,
    role: user.role,
    grade: user.grade ?? null,
    name: user.name,
    parentId: parentId || user.parentId || user.parent_id || null,
    tokenType: 'setup',
    setupOnly: true
  };

  return jwt.sign(payload, getSecret(), { expiresIn: '15m' });
};

/**
 * Sign an access token for an authenticated user (legacy / direct access compatibility).
 */
export const signToken = (user) => {
  const payload = {
    id: user.id,
    role: user.role,
    grade: user.grade ?? null,
    email: user.email || null,
    name: user.name,
    tokenType: 'access'
  };

  return jwt.sign(payload, getSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || DEFAULT_ACCESS_EXPIRES_IN
  });
};

/**
 * Sign a long-lived refresh token.
 */
export const signRefreshToken = (user) => {
  const payload = {
    id: user.id,
    tokenType: 'refresh'
  };

  return jwt.sign(payload, getRefreshSecret(), {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || DEFAULT_REFRESH_EXPIRES_IN
  });
};

/**
 * Verify a token (generic).
 */
export const verifyToken = (token) => {
  return jwt.verify(token, getSecret());
};

/**
 * Verify an account token.
 */
export const verifyAccountToken = (token) => {
  const decoded = jwt.verify(token, getSecret());
  if (decoded.tokenType !== 'account') {
    throw new Error('Invalid token type: expected account token');
  }
  return decoded;
};

/**
 * Verify a profile token (also accepts legacy 'access' token for compatibility).
 */
export const verifyProfileToken = (token) => {
  const decoded = jwt.verify(token, getSecret());
  if (decoded.tokenType && decoded.tokenType !== 'profile' && decoded.tokenType !== 'access') {
    throw new Error('Invalid token type: expected profile token');
  }
  return decoded;
};

/**
 * Verify a refresh token.
 */
export const verifyRefreshToken = (token) => {
  const decoded = jwt.verify(token, getRefreshSecret());
  if (decoded.tokenType !== 'refresh') {
    throw new Error('Invalid token type: expected refresh token');
  }
  return decoded;
};

export default {
  signAccountToken,
  signProfileToken,
  signSetupToken,
  signToken,
  signRefreshToken,
  verifyToken,
  verifyAccountToken,
  verifyProfileToken,
  verifyRefreshToken
};
