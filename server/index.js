import express from 'express';
import { randomBytes } from 'node:crypto';
import { writeFileSync, unlinkSync, readdirSync, statSync } from 'node:fs';
import { resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collections, settingsFields, allSettingsFields, clean } from './schema.js';
import {
  db, uploadDir, getSettings, saveSettings, listItems, getItem, createItem, updateItem,
  deleteItem, reorder, trackView, getTexts, saveTexts
} from './db.js';
import { textGroups, mergeTexts, cleanTexts } from './texts.js';
import {
  ensureAdmin, issueSession, clearSession, currentUser, requireAuth, rateLimit, verifyPassword, hashPassword
} from './auth.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 'loopback');
ensureAdmin();

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': [
      "default-src 'self'", "img-src 'self' https: data:", "script-src 'self'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", "font-src 'self' https://fonts.gstatic.com",
      "connect-src 'self'", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'"
    ].join('; ')
  });
  next();
});
app.use(express.json({ limit: '1mb' }));

const isCollection = name => Object.hasOwn(collections, name);
const toId = v => (/^\d+$/.test(v) ? Number(v) : null);

// ---------- Public API ----------
app.get('/api/portfolio', (req, res) => {
  if (req.query.track === '1') trackView();
  const out = { settings: getSettings(), texts: mergeTexts(getTexts()) };
  for (const name of Object.keys(collections)) out[name] = listItems(name, { onlyVisible: true });
  res.json(out);
});

app.post('/api/contact', rateLimit({ windowMs: 10 * 60_000, limit: 5 }), (req, res) => {
  const { name, email, subject, message, website } = req.body || {};
  if (website) return res.json({ ok: true }); // honeypot: bots fill hidden fields
  const s = v => String(v ?? '').trim();
  if (!s(name) || !s(message)) return res.status(400).json({ error: 'Please fill in your name and message.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s(email))) return res.status(400).json({ error: 'Please enter a valid email.' });
  db.prepare('INSERT INTO messages (name, email, subject, body) VALUES (?, ?, ?, ?)')
    .run(s(name).slice(0, 120), s(email).slice(0, 200), s(subject).slice(0, 200), s(message).slice(0, 5000));
  res.json({ ok: true });
});

// ---------- Auth ----------
app.post('/api/auth/login', rateLimit({ windowMs: 15 * 60_000, limit: 10 }), (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !verifyPassword(String(req.body?.password || ''), user.password))
    return res.status(401).json({ error: 'Wrong email or password.' });
  issueSession(res, user);
  res.json({ email: user.email });
});
app.post('/api/auth/logout', (req, res) => { clearSession(res); res.json({ ok: true }); });
app.get('/api/auth/me', (req, res) => {
  const u = currentUser(req);
  u ? res.json({ email: u.email }) : res.status(401).json({ error: 'Not signed in' });
});

// ---------- Admin API ----------
const admin = express.Router();
admin.use(requireAuth);

admin.get('/schema', (req, res) => res.json({ collections, settings: settingsFields }));

admin.get('/stats', (req, res) => {
  const counts = {};
  for (const name of Object.keys(collections))
    counts[name] = db.prepare('SELECT COUNT(*) AS n FROM items WHERE collection = ?').get(name).n;
  const unread = db.prepare('SELECT COUNT(*) AS n FROM messages WHERE read = 0').get().n;
  const totalMessages = db.prepare('SELECT COUNT(*) AS n FROM messages').get().n;
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    days.push({ day: d, count: db.prepare('SELECT count FROM views WHERE day = ?').get(d)?.count || 0 });
  }
  const totalViews = db.prepare('SELECT COALESCE(SUM(count), 0) AS n FROM views').get().n;
  const recent = db.prepare('SELECT id, name, subject, read, created_at FROM messages ORDER BY id DESC LIMIT 5').all();
  res.json({ counts, unread, totalMessages, days, totalViews, recent });
});

admin.get('/settings', (req, res) => res.json(getSettings()));
admin.put('/settings', (req, res) => {
  const { data, error } = clean(allSettingsFields, req.body);
  if (error) return res.status(400).json({ error });
  saveSettings(data);
  res.json(data);
});

admin.get('/texts', (req, res) => res.json({
  groups: textGroups.map(g => ({ group: g.group, items: g.items.map(([key, en, ar]) => ({ key, en, ar })) })),
  values: getTexts()
}));
admin.put('/texts', (req, res) => {
  const data = cleanTexts(req.body);
  saveTexts(data);
  res.json(data);
});

admin.get('/messages', (req, res) =>
  res.json(db.prepare('SELECT * FROM messages ORDER BY id DESC').all().map(m => ({ ...m, read: !!m.read }))));
admin.patch('/messages/:id', (req, res) => {
  db.prepare('UPDATE messages SET read = ? WHERE id = ?').run(req.body?.read ? 1 : 0, toId(req.params.id));
  res.json({ ok: true });
});
admin.delete('/messages/:id', (req, res) => {
  db.prepare('DELETE FROM messages WHERE id = ?').run(toId(req.params.id));
  res.json({ ok: true });
});

const uploadTypes = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif', 'application/pdf': 'pdf' };
admin.post('/upload', express.raw({ type: Object.keys(uploadTypes), limit: '10mb' }), (req, res) => {
  const ext = uploadTypes[req.get('content-type')?.split(';')[0]];
  if (!ext || !Buffer.isBuffer(req.body) || !req.body.length)
    return res.status(400).json({ error: 'Upload a JPG, PNG, WebP, GIF, AVIF or PDF (max 10 MB).' });
  const name = `${Date.now().toString(36)}-${randomBytes(6).toString('hex')}.${ext}`;
  writeFileSync(resolve(uploadDir, name), req.body);
  res.json({ url: `/uploads/${name}` });
});
admin.get('/uploads', (req, res) => {
  const files = readdirSync(uploadDir).map(f => ({ url: `/uploads/${f}`, size: statSync(resolve(uploadDir, f)).size }));
  res.json(files.reverse());
});
admin.delete('/uploads/:name', (req, res) => {
  const name = basename(req.params.name);
  try { unlinkSync(resolve(uploadDir, name)); } catch { /* already gone */ }
  res.json({ ok: true });
});

admin.post('/password', (req, res) => {
  const { current, next } = req.body || {};
  if (!verifyPassword(String(current || ''), req.user.password)) return res.status(400).json({ error: 'Current password is wrong.' });
  if (String(next || '').length < 8) return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  const hash = hashPassword(String(next));
  db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hash, req.user.id);
  issueSession(res, { ...req.user, password: hash });
  res.json({ ok: true });
});

admin.param('collection', (req, res, next, name) =>
  isCollection(name) ? next() : res.status(404).json({ error: 'Unknown section' }));

admin.get('/:collection', (req, res) => res.json(listItems(req.params.collection)));
admin.post('/:collection/reorder', (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Number.isInteger) : [];
  reorder(req.params.collection, ids);
  res.json({ ok: true });
});
admin.post('/:collection', (req, res) => {
  const { data, error } = clean(collections[req.params.collection].fields, req.body);
  if (error) return res.status(400).json({ error });
  res.status(201).json(createItem(req.params.collection, data, req.body?.visible !== false));
});
admin.put('/:collection/:id', (req, res) => {
  const id = toId(req.params.id), col = req.params.collection;
  if (!id || !getItem(col, id)) return res.status(404).json({ error: 'Not found' });
  const { data, error } = clean(collections[col].fields, req.body);
  if (error) return res.status(400).json({ error });
  res.json(updateItem(col, id, data, req.body?.visible !== false));
});
admin.delete('/:collection/:id', (req, res) => {
  const ok = deleteItem(req.params.collection, toId(req.params.id));
  ok ? res.json({ ok: true }) : res.status(404).json({ error: 'Not found' });
});

app.use('/api/admin', admin);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// ---------- Static ----------
app.use('/uploads', express.static(uploadDir, { maxAge: '30d', immutable: true }));
app.use('/admin', express.static(resolve(root, 'admin')));
app.use(express.static(resolve(root, 'public'), { extensions: ['html'] }));

app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'File is too large.' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong.' });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`  Portfolio:  http://localhost:${port}`);
  console.log(`  Dashboard:  http://localhost:${port}/admin`);
});
