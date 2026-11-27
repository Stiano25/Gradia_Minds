const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SCRIPT_TAG_REGEX = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi;
const DANGEROUS_ATTRIBUTES = /(on\w+|javascript:|data:text\/html)\s*=/gi;

/**
 * Sanitize a string against script injection while preserving safe text.
 */
export function sanitizeString(val) {
  if (typeof val !== 'string') return val;
  return val
    .replace(SCRIPT_TAG_REGEX, '')
    .replace(DANGEROUS_ATTRIBUTES, '')
    .trim();
}

/**
 * Deep sanitization of objects and arrays in request body.
 */
export function sanitizeObject(obj) {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'string') return sanitizeString(obj);
  if (Array.isArray(obj)) return obj.map(sanitizeObject);
  if (typeof obj === 'object') {
    const cleaned = {};
    for (const [key, value] of Object.entries(obj)) {
      cleaned[key] = sanitizeObject(value);
    }
    return cleaned;
  }
  return obj;
}

/**
 * Middleware that recursively sanitizes request body.
 */
export function sanitizeBody(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  next();
}

/**
 * Validate learner registration request body.
 */
export function validateRegister(req, res, next) {
  const { name, email, password, grade } = req.body || {};
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long.');
  } else if (name.length > 100) {
    errors.push('Name must not exceed 100 characters.');
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push('A valid email address is required.');
  }

  if (!password || typeof password !== 'string') {
    errors.push('Password is required.');
  } else if (password.length < 6) {
    errors.push('Password must be at least 6 characters long.');
  } else if (password.length > 128) {
    errors.push('Password must not exceed 128 characters.');
  }

  // Grade is optional for parent registrations (public registration creates parents)
  let normalizedGrade = null;
  if (grade !== undefined && grade !== null && String(grade).trim() !== '') {
    const gradeNum = Number(grade);
    if (!Number.isFinite(gradeNum) || gradeNum < 0 || gradeNum > 12) {
      errors.push('Grade must be a valid grade number (0 to 12).');
    } else {
      normalizedGrade = gradeNum;
    }
  }

  // Adult verification check for parent registration
  const isAdultVal = req.body?.is_adult ?? req.body?.isAdult;
  if (isAdultVal !== undefined && isAdultVal !== true && isAdultVal !== 'true') {
    errors.push('Registration requires confirmation that you are 18 years or older.');
  }
  const privacyAccepted = req.body?.privacy_accepted ?? req.body?.privacyAccepted;
  if (privacyAccepted !== true && privacyAccepted !== 'true') {
    errors.push('Registration requires acceptance of the Privacy Notice.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation Error',
      message: errors[0],
      errors
    });
  }

  // Normalize email to lowercase and trim name
  req.body.email = email.trim().toLowerCase();
  req.body.name = name.trim();
  req.body.grade = normalizedGrade;

  next();
}

/**
 * Validate login request body.
 */
export function validateLogin(req, res, next) {
  const { email, password } = req.body || {};
  const errors = [];

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push('A valid email address is required.');
  }

  if (!password || typeof password !== 'string') {
    errors.push('Password is required.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation Error',
      message: errors[0],
      errors
    });
  }

  req.body.email = email.trim().toLowerCase();
  next();
}

export default {
  sanitizeString,
  sanitizeObject,
  sanitizeBody,
  validateRegister,
  validateLogin
};
