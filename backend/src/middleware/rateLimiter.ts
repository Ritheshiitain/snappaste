import rateLimit from 'express-rate-limit';

/**
 * Rate limiter for POST /api/pastes.
 * Allows max 10 paste creations per minute per IP.
 */
export const createPasteRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  standardHeaders: true,   // Return rate limit info in RateLimit-* headers
  legacyHeaders: false,     // Disable the X-RateLimit-* headers
  keyGenerator: (req) => {
    // Prefer X-Forwarded-For (behind proxies/Docker) over direct IP
    const forwarded = req.headers['x-forwarded-for'];
    const ip = Array.isArray(forwarded) ? forwarded[0] : (forwarded?.split(',')[0] ?? req.ip ?? 'unknown');
    return ip.trim();
  },
  handler: (_req, res) => {
    res.status(429).json({
      error: {
        message: 'Too many pastes created. Please wait a minute before trying again.',
        code: 'RATE_LIMITED',
      },
    });
  },
});
