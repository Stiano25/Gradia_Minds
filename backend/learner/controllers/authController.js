import { User } from '../../models/User.js';
import bcrypt from 'bcrypt';
import {
  signToken,
  signAccountToken,
  signRefreshToken,
  verifyRefreshToken
} from '../../utils/jwt.js';
import { recordConsent } from '../../family/services/consentService.js';
import { normalizeWhatsAppPhone } from '../../whatsapp/reawapClient.js';
import { setParentWhatsAppPreference } from '../../whatsapp/messageService.js';
import logger from '../../utils/logger.js';

// Pre-computed bcrypt hash of a random string used to prevent timing enumeration attacks
const DUMMY_BCRYPT_HASH = '$2b$10$wE99qFw/3k03bYv9Zc9Q6e8EaO8cT9c.07tqfR9L4gQ5wZ.a2qO8G';

export const publicUser = (user) => {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    grade: user.grade,
    avatar: user.avatar,
    phone: user.phone || null,
    hasPin: user.hasPin ?? Boolean(user.pin_hash || user.pinHash)
  };
};

const authResponse = (user, message) => {
  const accountToken = signAccountToken(user);
  return {
    message,
    accountToken,
    token: accountToken, // compatibility with existing clients expecting 'token'
    refreshToken: signRefreshToken(user),
    user: publicUser(user)
  };
};

// Register a new parent (public registration ALWAYS creates a parent account; roles in body are ignored)
export const registerParent = async (
  req,
  res,
  {
    recordConsentFn = recordConsent,
    setWhatsAppPreferenceFn = setParentWhatsAppPreference
  } = {}
) => {
  try {
    const { name, email, password, grade, phone } = req.body;
    const whatsappOptIn = req.body?.whatsapp_opt_in === true || req.body?.whatsapp_opt_in === 'true';
    const isAdult = req.body?.is_adult ?? req.body?.isAdult;
    const privacyAccepted = req.body?.privacy_accepted ?? req.body?.privacyAccepted;
    const privacyVersion = req.body?.privacy_version || req.body?.privacyVersion || '2026-11-27';

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    if (isAdult !== true && isAdult !== 'true') {
      return res.status(400).json({ error: 'Parent or guardian must be 18 years or older to register' });
    }

    if (privacyAccepted !== true && privacyAccepted !== 'true') {
      return res.status(400).json({ error: 'Acceptance of the Privacy Notice is required to register' });
    }

    if (whatsappOptIn && !normalizeWhatsAppPhone(phone)) {
      return res.status(400).json({ error: 'A valid international phone number is required to enable WhatsApp updates' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: 'User with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const displayName = name.trim();

    // Security fix: public registration is strictly for parents. Ignore any passed role.
    const user = await User.create({
      name: displayName,
      email: email.trim().toLowerCase(),
      role: 'parent',
      phone: phone ? String(phone).trim() : null,
      grade: grade !== undefined && grade !== null ? grade : null,
      passwordHash
    });

    // Record consent record per Kenya Data Protection Act 2019
    try {
      await recordConsentFn({
        parentId: user.id,
        type: 'parent_terms',
        noticeVersion: privacyVersion,
        ip: req.ip || null,
        userAgent: req.headers?.['user-agent'] || null
      });
    } catch (consentErr) {
      try {
        await User.deleteById(user.id);
      } catch (rollbackError) {
        logger.error(`Failed to remove account after consent recording failed: ${rollbackError.message}`);
      }
      const error = new Error('Unable to record required consent. Registration was not completed.');
      error.status = 500;
      throw error;
    }

    if (whatsappOptIn) {
      try {
        await setWhatsAppPreferenceFn(user.id, true, 'signup');
      } catch (consentErr) {
        try {
          await User.deleteById(user.id);
        } catch (rollbackError) {
          logger.error(`Failed to remove account after WhatsApp consent recording failed: ${rollbackError.message}`);
        }
        const error = new Error('Unable to record WhatsApp consent. Registration was not completed.');
        error.status = 500;
        throw error;
      }
    }

    logger.info(`Parent registered successfully: ${user.id} (${user.email}) [role: parent]`);
    res.status(201).json(authResponse(user, 'User registered successfully'));
  } catch (error) {
    logger.error('Error registering learner:', error.message || error);

    if (error.code === '23505') {
      return res.status(409).json({ error: 'User with this email already exists' });
    }

    const isDev = process.env.NODE_ENV !== 'production';

    if (error.code === '42703' || error.message?.includes('column') || error.message?.includes('grade')) {
      return res.status(500).json({
        error: 'Database schema configuration error.',
        ...(isDev ? { hint: error.message || error.hint } : {})
      });
    }

    return res.status(500).json({
      error: 'Failed to register user',
      message: isDev ? error.message || String(error) : 'An error occurred during registration. Please try again.'
    });
  }
};

export const registerLearner = (req, res) => registerParent(req, res);

// Login (learner or admin — same endpoint, role comes from the user record)
export const loginLearner = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findByEmail(email, true);

    // Constant-time mitigation against user enumeration
    if (!user || !user.passwordHash) {
      await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    logger.info(`User logged in: ${user.id} (${user.email}) [${user.role}]`);
    res.json(authResponse(user, 'Login successful'));
  } catch (error) {
    logger.error('Error logging in:', error.message || error);
    const isDev = process.env.NODE_ENV !== 'production';
    res.status(500).json({
      error: 'Failed to login',
      message: isDev ? error.message : 'An error occurred during login. Please try again.'
    });
  }
};

// Refresh access token
export const refreshToken = async (req, res) => {
  try {
    const token = req.body?.refreshToken || req.headers['x-refresh-token'];
    if (!token) {
      return res.status(400).json({ error: 'Refresh token is required' });
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: 'User no longer exists' });
    }

    const newToken = signToken(user);
    const newRefreshToken = signRefreshToken(user);

    logger.debug(`Token refreshed for user ${user.id}`);
    res.json({
      message: 'Token refreshed successfully',
      token: newToken,
      refreshToken: newRefreshToken,
      user: publicUser(user)
    });
  } catch (error) {
    logger.error('Error refreshing token:', error.message || error);
    const isDev = process.env.NODE_ENV !== 'production';
    res.status(500).json({
      error: 'Failed to refresh token',
      message: isDev ? error.message : 'An error occurred while refreshing your session.'
    });
  }
};

export default {
  publicUser,
  registerLearner,
  loginLearner,
  refreshToken
};
