import { verifyToken } from '../utils/jwt.js';

/**
 * Require a valid Bearer JWT and attach claims to req.user.
 */
export const authenticate = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = header.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = verifyToken(token);
    // A first-login setup token may only be used on the child setup route
    if (payload.setupOnly) {
      return res.status(403).json({ error: 'Finish choosing your PIN first' });
    }
    req.user = {
      id: payload.id,
      role: payload.role,
      grade: payload.grade ?? null,
      email: payload.email || null,
      name: payload.name || null,
      parentId: payload.parentId || null
    };
    req.tokenType = payload.tokenType || 'access';
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

/**
 * Accept ONLY a first-login setup token (issued to a child with no PIN yet).
 * Used by the child PIN and picture setup route and nothing else.
 */
export const authenticateSetup = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = verifyToken(header.slice(7).trim());
    if (!payload.setupOnly || payload.role !== 'learner') {
      return res.status(403).json({ error: 'Setup token required' });
    }
    req.user = {
      id: payload.id,
      role: payload.role,
      grade: payload.grade ?? null,
      email: null,
      name: payload.name || null,
      parentId: payload.parentId || null
    };
    req.tokenType = 'setup';
    next();
  } catch {
    return res.status(401).json({ error: 'Your setup time ran out. Log in again.' });
  }
};

/**
 * Require an account token (held by family account holder / parent).
 * Used for profile listing, profile unlocking, and account-level settings.
 */
export const requireAccountToken = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  // Account token has role 'account' or tokenType 'account'
  if (req.tokenType !== 'account' && req.user.role !== 'account') {
    return res.status(403).json({ error: 'Account token required for this action' });
  }

  next();
};

/**
 * Require a profile token (unlocked via PIN) or legacy access token.
 * Prevents account-level tokens from accessing learning or role-specific endpoints without PIN.
 */
export const requireProfileToken = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (req.tokenType !== 'profile' && req.tokenType !== 'access') {
    return res.status(403).json({ error: 'Profile token required. Please select a profile and enter PIN.' });
  }

  next();
};

/**
 * Require req.user.role to be one of the allowed roles.
 * Must run after authenticate.
 */
export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  // Account tokens should never directly access role-specific endpoints
  if (req.user.role === 'account' && !roles.includes('account')) {
    return res.status(403).json({ error: 'Profile must be selected before accessing this feature' });
  }

  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  next();
};

export default {
  authenticate,
  authenticateSetup,
  requireAccountToken,
  requireProfileToken,
  requireRole
};
