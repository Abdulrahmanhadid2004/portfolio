import { scryptSync, randomBytes, timingSafeEqual, createHmac } from 'node:crypto';
import { db, getMeta } from './db.js';

const COOKIE = 'pf_session';
const TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function hashPassword(pw) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(pw, salt, 64).toString('hex')}`;
}
export function verifyPassword(pw, stored) {
  const [salt, hash] = String(stored).split(':');
  if (!salt || !hash) return false;
  const a = scryptSync(pw, salt, 64), b = Buffer.from(hash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}

const sign = payload => createHmac('sha256', getMeta('secret')).update(payload).digest('base64url');

export function issueSession(res, user) {
  // The password hash fragment invalidates old sessions when the password changes.
  const payload = Buffer.from(JSON.stringify({ uid: user.id, exp: Date.now() + TTL_MS, pv: user.password.slice(-12) })).toString('base64url');
  res.cookie(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', maxAge: TTL_MS, path: '/'
  });
}
export const clearSession = res => res.clearCookie(COOKIE, { path: '/' });

function readCookie(req) {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === COOKIE) return decodeURIComponent(v.join('='));
  }
  return null;
}

export function currentUser(req) {
  const token = readCookie(req);
  if (!token) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload)), got = Buffer.from(sig);
  if (expected.length !== got.length || !timingSafeEqual(expected, got)) return null;
  let data;
  try { data = JSON.parse(Buffer.from(payload, 'base64url').toString()); } catch { return null; }
  if (!data.exp || data.exp < Date.now()) return null;
  const user = db.prepare('SELECT id, email, password FROM users WHERE id = ?').get(data.uid);
  if (!user || user.password.slice(-12) !== data.pv) return null;
  return user;
}

export function requireAuth(req, res, next) {
  const user = currentUser(req);
  if (!user) return res.status(401).json({ error: 'Not signed in' });
  // Cookie is SameSite=strict; also require a custom header so plain cross-site forms can't write.
  if (req.method !== 'GET' && req.get('x-requested-with') !== 'portfolio-admin')
    return res.status(403).json({ error: 'Missing request header' });
  req.user = user;
  next();
}

// Small in-memory limiter: max `limit` hits per key per window.
export function rateLimit({ windowMs, limit }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now(), key = req.ip;
    const entry = hits.get(key);
    if (!entry || entry.reset < now) hits.set(key, { n: 1, reset: now + windowMs });
    else if (++entry.n > limit) return res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
    if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
    next();
  };
}

export function ensureAdmin() {
  if (db.prepare('SELECT COUNT(*) AS n FROM users').get().n) return;
  const email = (process.env.ADMIN_EMAIL || 'admin@portfolio.local').toLowerCase();
  let password = process.env.ADMIN_PASSWORD;
  const generated = !password;
  if (generated) password = randomBytes(9).toString('base64url');
  db.prepare('INSERT INTO users (email, password) VALUES (?, ?)').run(email, hashPassword(password));
  console.log(`\n  Admin account created: ${email}`);
  if (generated) console.log(`  Generated password: ${password}  (change it from Dashboard → Account)\n`);
}
