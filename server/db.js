import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { collections } from './schema.js';
import { seed } from './seed.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const dataDir = resolve(root, process.env.DATA_DIR || 'data');
export const uploadDir = resolve(dataDir, 'uploads');
mkdirSync(uploadDir, { recursive: true });

export const db = new DatabaseSync(resolve(dataDir, 'portfolio.db'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY, collection TEXT NOT NULL, data TEXT NOT NULL,
    position INTEGER NOT NULL DEFAULT 0, visible INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE INDEX IF NOT EXISTS items_collection ON items(collection, position);
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, subject TEXT,
    body TEXT NOT NULL, read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS views (day TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0);
`);

export const getMeta = key => db.prepare('SELECT value FROM meta WHERE key = ?').get(key)?.value;
export const setMeta = (key, value) =>
  db.prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, value);

export function getSettings() {
  try { return JSON.parse(getMeta('settings') || '{}'); } catch { return {}; }
}
export const saveSettings = s => setMeta('settings', JSON.stringify(s));

const row = r => r && ({ id: r.id, visible: !!r.visible, position: r.position, updatedAt: r.updated_at, ...JSON.parse(r.data) });

export function listItems(collection, { onlyVisible = false } = {}) {
  const sql = `SELECT * FROM items WHERE collection = ? ${onlyVisible ? 'AND visible = 1' : ''} ORDER BY position, id`;
  return db.prepare(sql).all(collection).map(row);
}
export const getItem = (collection, id) =>
  row(db.prepare('SELECT * FROM items WHERE collection = ? AND id = ?').get(collection, id));

export function createItem(collection, data, visible = true) {
  const pos = db.prepare('SELECT COALESCE(MAX(position), -1) + 1 AS p FROM items WHERE collection = ?').get(collection).p;
  const { lastInsertRowid } = db.prepare('INSERT INTO items (collection, data, position, visible) VALUES (?, ?, ?, ?)')
    .run(collection, JSON.stringify(data), pos, visible ? 1 : 0);
  return getItem(collection, Number(lastInsertRowid));
}
export function updateItem(collection, id, data, visible) {
  db.prepare(`UPDATE items SET data = ?, visible = ?, updated_at = datetime('now') WHERE collection = ? AND id = ?`)
    .run(JSON.stringify(data), visible ? 1 : 0, collection, id);
  return getItem(collection, id);
}
export const deleteItem = (collection, id) =>
  db.prepare('DELETE FROM items WHERE collection = ? AND id = ?').run(collection, id).changes > 0;

export function reorder(collection, ids) {
  const stmt = db.prepare('UPDATE items SET position = ? WHERE collection = ? AND id = ?');
  db.exec('BEGIN');
  try { ids.forEach((id, i) => stmt.run(i, collection, id)); db.exec('COMMIT'); }
  catch (e) { db.exec('ROLLBACK'); throw e; }
}

export function trackView() {
  const day = new Date().toISOString().slice(0, 10);
  db.prepare('INSERT INTO views (day, count) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET count = count + 1').run(day);
}

export function getTexts() {
  try { return JSON.parse(getMeta('texts') || '{}'); } catch { return {}; }
}
export const saveTexts = t => setMeta('texts', JSON.stringify(t));

function seedGroups() {
  return seed.experienceGroups.map(g => createItem('experienceGroups', g).id);
}

// First run: signing secret, demo content, admin account.
if (!getMeta('secret')) setMeta('secret', randomBytes(48).toString('hex'));
if (!getMeta('seeded')) {
  saveSettings(seed.settings);
  const groupIds = seedGroups();
  for (const name of Object.keys(collections)) {
    if (name === 'experienceGroups') continue;
    for (const { _group, ...item } of seed[name] || []) {
      if (_group !== undefined) item.group = String(groupIds[_group]);
      createItem(name, item);
    }
  }
  setMeta('seeded', '2');
}

// Upgrade databases created before bilingual content and experience groups.
if (getMeta('seeded') === '1') {
  const s = getSettings();
  for (const [k, v] of Object.entries(seed.settings)) if (k.endsWith('_ar') && s[k] === undefined) s[k] = v;
  if (s.showLanguageSwitch === undefined) s.showLanguageSwitch = true;
  saveSettings(s);
  if (!listItems('experienceGroups').length) {
    const [laravel] = seedGroups();
    for (const x of listItems('experiences')) {
      if (x.group) continue;
      const { id, visible, position, updatedAt, ...data } = x;
      updateItem('experiences', id, { ...data, group: String(laravel) }, visible);
    }
  }
  setMeta('seeded', '2');
}
