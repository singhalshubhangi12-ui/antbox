/**
 * Simple in-memory sliding-window rate limiter for AI analysis endpoints.
 */
function createRateLimiter({ windowMs = 60 * 1000, maxRequests = 20 } = {}) {
  const hits = new Map();

  return (req, res, next) => {
    const key = req.ip || req.headers['x-forwarded-for'] || 'local';
    const now = Date.now();
    const timestamps = (hits.get(key) || []).filter((ts) => now - ts < windowMs);

    if (timestamps.length >= maxRequests) {
      return res.status(429).json({
        error: 'Rate limit exceeded for AI analysis. Please wait a minute and try again.',
      });
    }

    timestamps.push(now);
    hits.set(key, timestamps);
    next();
  };
}

module.exports = { createRateLimiter };
