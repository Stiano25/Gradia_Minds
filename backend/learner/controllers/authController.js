import { User } from '../../models/User.js';
import bcrypt from 'bcrypt';
import { signToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt.js';
import logger from '../../utils/logger.js';

// Pre-computed bcrypt hash of a random string used to prevent timing enumeration attacks
const DUMMY_BCRYPT_HASH = '$2b$10$wE99qFw/3k03bYv9Zc9Q6e8EaO8cT9c.07tqfR9L4gQ5wZ.a2qO8G';

const resolveRole = (user) => {
  if (user?.role === 'admin' || user?.role === 'parent') return user.role;
  const email = (user?.email || '').toLowerCase();
  const name = (user?.name || '').toLowerCase();
  if (email === 'parent@eduvibe.com' || email.startsWith('parent@') || name.includes('(parent)')) {
    return 'parent';
  }
  return user?.role || 'learner';
};

export const publicUser = (user) => {
  const role = resolveRole(user);
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role,
    grade: user.grade,
    avatar: user.avatar
  };
};

const authResponse = (user, message) => {
  const role = resolveRole(user);
  const effectiveUser = { ...user, role };
  return {
    message,
    token: signToken(effectiveUser),
    refreshToken: signRefreshToken(effectiveUser),
    user: publicUser(effectiveUser)
  };
};

// Register a new learner or parent
export const registerLearner = async (req, res) => {
  try {
    const { name, email, password, grade, role } = req.body;
    const isParent = role === 'parent' || (email || '').toLowerCase().startsWith('parent') || (name || '').toLowerCase().includes('(parent)');

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    if (!isParent && (grade === undefined || grade === null)) {
      return res.status(400).json({ error: 'Grade is required for learners' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: 'User with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const displayName = isParent && !name.toLowerCase().includes('(parent)') ? `${name.trim()} (Parent)` : name.trim();

    const user = await User.create({
      name: displayName,
      email: email.trim().toLowerCase(),
      role: isParent ? 'parent' : 'learner',
      grade: isParent ? (grade || null) : grade,
      passwordHash
    });

    logger.info(`User registered successfully: ${user.id} (${user.email}) [role: ${isParent ? 'parent' : 'learner'}]`);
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
