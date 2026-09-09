import rateLimit from 'express-rate-limit';

// [2.1] Rate limiters for auth, order creation, and payment webhooks.
// Separated into their own module to avoid circular imports with app.js.

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 attempts per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later' },
});

export const orderCreateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // 10 orders per 15 min per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many orders, please try again later' },
});

export const webhookLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests' },
});
