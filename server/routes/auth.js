import { Router } from 'express';
import { loginAdmin, logoutAdmin, signCookie, cookieOptions, verifyCookie, signupUser } from '../services/auth.js';
import { optionalAdmin } from '../middleware/auth.js';

const router = Router();

function clearSessionCookie(res) {
  res.clearCookie('alamanca_session', {
    path: cookieOptions.path,
    httpOnly: cookieOptions.httpOnly,
    secure: cookieOptions.secure,
    sameSite: cookieOptions.sameSite,
  });
}

router.post('/signup', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ ok: false, error: 'Email and password required', message: 'Email and password required' });
    }

    const result = await signupUser(email, password);
    if (result.error) {
      const message =
        result.error === 'email_taken'
          ? 'An account with this email already exists'
          : result.error === 'password_short'
            ? 'Password must be at least 8 characters'
            : 'Enter a valid email';
      return res.status(result.status).json({ ok: false, error: result.error, message });
    }

    res.cookie('alamanca_session', signCookie(result.token), cookieOptions);
    return res.status(201).json({ ok: true, user: result.user });
  } catch (err) {
    console.error('[signup]', err);
    return res.status(500).json({
      ok: false,
      error: 'signup_failed',
      message: err?.message || 'Could not create the account',
    });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ ok: false, error: 'Email and password required' });
  }

  const result = await loginAdmin(email, password);
  if (!result) {
    return res.status(401).json({ ok: false });
  }

  res.cookie('alamanca_session', signCookie(result.token), cookieOptions);
  return res.json({ ok: true, user: result.user });
});

router.post('/logout', optionalAdmin, async (req, res) => {
  const token = req.sessionToken || verifyCookie(req.cookies?.alamanca_session);
  await logoutAdmin(token);
  clearSessionCookie(res);
  return res.json({ ok: true });
});

router.get('/me', optionalAdmin, (req, res) => {
  res.json({ user: req.admin || null });
});

export default router;
