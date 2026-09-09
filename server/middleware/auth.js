import { getSessionUser, verifyCookie } from '../services/auth.js';

export async function requireAdmin(req, res, next) {
  const raw = req.cookies?.alamanca_session;
  const token = verifyCookie(raw);
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const user = await getSessionUser(token);
  if (!user || user.role !== 'admin') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  req.admin = user;
  req.user = user;
  req.sessionToken = token;
  next();
}

export async function requireAuth(req, res, next) {
  const raw = req.cookies?.alamanca_session;
  const token = verifyCookie(raw);
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const user = await getSessionUser(token);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  req.user = user;
  req.sessionToken = token;
  next();
}

// [1.1] New middleware: sets req.user if logged in, but doesn't reject if not
export async function optionalAuth(req, _res, next) {
  const raw = req.cookies?.alamanca_session;
  const token = verifyCookie(raw);
  if (token) {
    req.user = await getSessionUser(token);
    req.sessionToken = token;
  }
  next();
}

export async function optionalAdmin(req, _res, next) {
  const raw = req.cookies?.alamanca_session;
  const token = verifyCookie(raw);
  if (token) {
    req.admin = await getSessionUser(token);
    req.user = req.admin;
    req.sessionToken = token;
  }
  next();
}
