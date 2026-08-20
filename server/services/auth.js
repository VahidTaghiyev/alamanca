import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/db.js';

const SESSION_DAYS = 7;
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev-secret-change-me';

export async function ensureAdminUser() {
  const email = (process.env.ADMIN_EMAIL || 'alamanca@admin.az').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'adminaz';
  const name = process.env.ADMIN_NAME || 'alamanca admin';

  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) return existing;

  const passwordHash = await bcrypt.hash(password, 12);
  return prisma.adminUser.create({ data: { email, passwordHash, name, role: 'admin' } });
}

export async function loginAdmin(email, password) {
  const user = await prisma.adminUser.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!user) return null;

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return null;

  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000);

  await prisma.session.create({ data: { userId: user.id, token, expiresAt } });

  return {
    token,
    user: { email: user.email, name: user.name, role: user.role },
    expiresAt,
  };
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

  const user = await prisma.adminUser.findUnique({ where: { id: session.userId } });
  if (!user) return null;

  return { email: user.email, name: user.name, role: user.role };
}

export function signCookie(token) {
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(token).digest('hex');
  return `${token}.${sig}`;
}

export function verifyCookie(value) {
  if (!value || !value.includes('.')) return null;
  const [token, sig] = value.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(token).digest('hex');
  if (sig !== expected) return null;
  return token;
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: SESSION_DAYS * 86400000,
  path: '/',
};
