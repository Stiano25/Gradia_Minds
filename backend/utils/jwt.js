import jwt from 'jsonwebtoken';

const DEFAULT_ACCESS_EXPIRES_IN = '24h';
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
 * Sign an access token for an authenticated user.
 * Payload keeps identity fields the API needs without a DB hit on every request.
 */
export const signToken = (user) => {
  const payload = {
    id: user.id,
    role: user.role,
    grade: user.grade ?? null,
    email: user.email,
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
 * Verify an access token.
 */
export const verifyToken = (token) => {
  const decoded = jwt.verify(token, getSecret());
  if (decoded.tokenType && decoded.tokenType !== 'access') {
    throw new Error('Invalid token type');
  }
  return decoded;
};

/**
 * Verify a refresh token.
 */
export const verifyRefreshToken = (token) => {
  const decoded = jwt.verify(token, getRefreshSecret());
  if (decoded.tokenType !== 'refresh') {
    throw new Error('Invalid token type');
  }
  return decoded;
};
