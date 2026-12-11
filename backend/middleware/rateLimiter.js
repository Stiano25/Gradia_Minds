import logger from '../utils/logger.js';

/**
 * In-memory sliding-window rate limiter middleware.
 * Zero external dependencies, self-cleaning, sets standard rate limit headers.
 *
 * @param {object} options
 * @param {number} options.windowMs - Window duration in milliseconds (default 15 mins)
 * @param {number} options.max - Max allowed requests per window per IP (default 100)
 * @param {string} options.message - Error message returned on 429
 * @param {boolean} options.skipFailedRequests - Only count successful requests
 */
export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 100,
  message = 'Too many requests, please try again later.',
  skip = () => false,
  keyGenerator = null
} = {}) {
  // Store: ip -> array of request timestamps
  const hits = new Map();

  // Periodic cleanup every 5 minutes to avoid memory leaks
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [ip, timestamps] of hits.entries()) {
      const active = timestamps.filter((t) => now - t < windowMs);
      if (active.length === 0) {
        hits.delete(ip);
      } else {
        hits.set(ip, active);
      }
    }
  }, Math.max(windowMs, 60000));

  // Don't prevent process from exiting
  if (cleanupInterval.unref) {
    cleanupInterval.unref();
  }

  return function rateLimiterMiddleware(req, res, next) {
    if (process.env.NODE_ENV === 'test' || skip(req)) {
      return next();
    }

    const ip =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : null) ||
      req.ip ||
      req.socket?.remoteAddress ||
      'unknown';

    const key = keyGenerator ? keyGenerator(req, ip) : ip;

    const now = Date.now();
    const timestamps = hits.get(key) || [];
    const validTimestamps = timestamps.filter((t) => now - t < windowMs);

    const remaining = Math.max(0, max - validTimestamps.length);
    const oldestTimestamp = validTimestamps[0] || now;
    const resetTimeSeconds = Math.ceil((oldestTimestamp + windowMs - now) / 1000);

    // Standard HTTP rate-limit headers
    res.setHeader('RateLimit-Limit', max);
    res.setHeader('RateLimit-Remaining', Math.max(0, remaining - 1));
    res.setHeader('RateLimit-Reset', Math.max(1, resetTimeSeconds));

    if (validTimestamps.length >= max) {
      res.setHeader('Retry-After', Math.max(1, resetTimeSeconds));
      logger.warn(`Rate limit exceeded for IP ${ip} on ${req.method} ${req.originalUrl}`);
      return res.status(429).json({
        error: 'Too Many Requests',
        message,
        retryAfterSeconds: Math.max(1, resetTimeSeconds)
      });
    }

    validTimestamps.push(now);
    hits.set(key, validTimestamps);
    next();
  };
}

/** Stricter rate limit for authentication (login / register / refresh) */
export const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // 15 attempts per 15 minutes
  message: 'Too many authentication attempts from this IP, please try again in 15 minutes.'
});

/**
 * Gradia ID learner login/lookup: keyed by IP + lowercased Gradia ID so a class on one
 * wifi is not blocked as a whole, while guessing a single ID is still capped.
 */
export const gradiaLoginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many attempts. Please wait a few minutes and try again.',
  keyGenerator: (req, ip) => `${ip}|${String(req.body?.gradiaId || '').trim().toLowerCase()}`
});

/** Standard API rate limit to prevent denial of service */
export const apiLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 120, // 120 requests per minute
  message: 'Too many requests, please slow down.'
});

export default { createRateLimiter, authLimiter, gradiaLoginLimiter, apiLimiter };
