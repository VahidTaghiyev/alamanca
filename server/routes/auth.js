import { Router } from 'express';
import { loginAdmin, logoutAdmin, signCookie, cookieOptions } from '../services/auth.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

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

router.post('/logout', requireAdmin, async (req, res) => {
  await logoutAdmin(req.sessionToken);
  res.clearCookie('alamanca_session', { path: '/' });
  return res.json({ ok: true });
});

router.get('/me', requireAdmin, (req, res) => {
  res.json({ user: req.admin });
});

export default router;
