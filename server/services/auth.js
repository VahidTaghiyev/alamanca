import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/db.js';

const SESSION_DAYS = 7;
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev-secret-change-me';

// [1.4] Hard-fail in production if placeholder secrets are still set
const PLACEHOLDER_SECRETS = [
  'change-me-to-a-long-random-string',
  'dev-secret-change-me',
];
const PLACEHOLDER_PASSWORDS = ['adminaz'];

if (process.env.NODE_ENV === 'production') {
  if (PLACEHOLDER_SECRETS.includes(SESSION_SECRET)) {
    throw new Error(
      'FATAL: SESSION_SECRET is still a placeholder value. Generate a long random string before deploying to production.',
    );
  }
  if (PLACEHOLDER_PASSWORDS.includes(process.env.ADMIN_PASSWORD)) {
    throw new Error(
      'FATAL: ADMIN_PASSWORD is still the default value. Change it before deploying to production.',
    );
  }
}

export async function ensureAdminUser() {
  const email = (process.env.ADMIN_EMAIL || 'alamanca@admin.az').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'adminaz';
  const name = process.env.ADMIN_NAME || 'alamanca admin';

  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) return existing;

  const passwordHash = await bcrypt.hash(password, 12);
  return prisma.adminUser.create({ data: { email, passwordHash, name, role: 'admin' } });
}

export function publicUser(user, role = 'customer') {
  return { email: user.email, name: user.name || user.email, role };
}

export async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000);
  await prisma.session.create({ data: { userId, token, expiresAt } });
  return { token, expiresAt };
}

export async function signupUser(email, password) {
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    return { error: 'invalid_email', status: 400 };
  }
  if (!password || String(password).length < 8) {
    return { error: 'password_short', status: 400 };
  }

  const [admin, existing] = await Promise.all([
    prisma.adminUser.findUnique({ where: { email: normalized } }),
    prisma.user.findUnique({ where: { email: normalized } }),
  ]);
  if (admin || existing) {
    return { error: 'email_taken', status: 409 };
  }

  const passwordHash = await bcrypt.hash(String(password), 12);
  try {
    const user = await prisma.user.create({ data: { email: normalized, passwordHash } });
    const { token, expiresAt } = await createSession(user.id);
    return {
      token,
      expiresAt,
      user: publicUser(user, 'customer'),
    };
  } catch (err) {
    if (err?.code === 'P2002') return { error: 'email_taken', status: 409 };
    throw err;
  }
}

export async function loginAdmin(email, password) {
  const normalized = email.trim().toLowerCase();

  const admin = await prisma.adminUser.findUnique({ where: { email: normalized } });
  if (admin) {
    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) return null;
    const { token, expiresAt } = await createSession(admin.id);
    return { token, expiresAt, user: publicUser(admin, 'admin') };
  }

  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return null;
  const { token, expiresAt } = await createSession(user.id);
  return { token, expiresAt, user: publicUser(user, 'customer') };
}

export async function logoutAdmin(token) {
  if (!token) return;
  await prisma.session.deleteMany({ where: { token } });
}

export async function getSessionUser(token) {
  if (!token) return null;

  const session = await prisma.session.findUnique({ where: { token } });
  if (!session || session.expiresAt < new Date()) {
    if (session) await prisma.session.delete({ where: { id: session.id } });
    return null;
  }

  const admin = await prisma.adminUser.findUnique({ where: { id: session.userId } });
  if (admin) return publicUser(admin, 'admin');

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user) return null;

  return publicUser(user, 'customer');
}

export function signCookie(token) {
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(token).digest('hex');
  return `${token}.${sig}`;
}

// [2.2] Timing-safe signature comparison to prevent timing attacks
export function verifyCookie(value) {
  if (!value || !value.includes('.')) return null;
  const [token, sig] = value.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(token).digest('hex');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  return token;
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: SESSION_DAYS * 86400000,
  path: '/',
};
