import crypto from 'crypto';

const CSRF_COOKIE_NAME = 'alamanca_csrf';
const CSRF_HEADER_NAME = 'x-csrf-token';

export function csrfProtection(req, res, next) {
  // 1. Ensure the token exists in cookies
  let cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  if (!cookieToken) {
    cookieToken = crypto.randomBytes(32).toString('hex');
    res.cookie(CSRF_COOKIE_NAME, cookieToken, {
      httpOnly: false, // Must be readable by frontend JS to attach to header
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });
  }

  // 2. Validate token on state-changing requests
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    // Exempt webhooks from CSRF (they use their own signature validation)
    if (req.path.startsWith('/api/payments/webhook')) {
      return next();
    }
    
    // Exempt mock payment redirects if they are POSTs driven by the HTML form served by the API
    if (req.path.startsWith('/api/payments/mock/')) {
      return next();
    }

    const headerToken = req.headers[CSRF_HEADER_NAME];
    if (!headerToken || headerToken !== cookieToken) {
      return res.status(403).json({ error: 'CSRF token mismatch or missing' });
    }
  }

  next();
}
