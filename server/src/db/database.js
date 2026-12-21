// Database layer: opens the SQLite file, creates tables and loads the starting data.
// We use Node's built-in SQLite (node:sqlite), so there is nothing extra to install.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const SEED_PATH = join(here, '..', 'data', 'seed.json');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS towns (
  id TEXT PRIMARY KEY, sort INTEGER NOT NULL,
  name_en TEXT NOT NULL, name_bm TEXT NOT NULL,
  region_en TEXT, region_bm TEXT
);
CREATE TABLE IF NOT EXISTS levels (
  id TEXT PRIMARY KEY, sort INTEGER NOT NULL,
  name_en TEXT NOT NULL, name_bm TEXT NOT NULL,
  desc_en TEXT, desc_bm TEXT
);
CREATE TABLE IF NOT EXISTS places (
  id TEXT PRIMARY KEY,
  town_id TEXT NOT NULL REFERENCES towns(id),
  kind TEXT NOT NULL CHECK (kind IN ('jobcoach','skills')),
  name_en TEXT NOT NULL, name_bm TEXT NOT NULL,
  what_en TEXT, what_bm TEXT,
  phone TEXT, phone_note_en TEXT, phone_note_bm TEXT,
  address TEXT,
  maps_place_id TEXT,                -- Google Maps place ID, so Directions opens the exact listing
  email TEXT, email_note_en TEXT, email_note_bm TEXT,
  website TEXT,
  levels TEXT NOT NULL,              -- comma list: low,mod,sig
  last_checked TEXT NOT NULL,        -- YYYY-MM-DD
  source TEXT NOT NULL,              -- where the details came from
  evidence TEXT,                     -- Evidence Register ID
  active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS not_listed (
  id TEXT PRIMARY KEY,
  town_id TEXT NOT NULL REFERENCES towns(id),
  name TEXT NOT NULL, note_en TEXT, note_bm TEXT, evidence TEXT
);
CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  town_id TEXT, place_id TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','checked','fixed'))
);
CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  town_id TEXT, level TEXT,
  rating TEXT NOT NULL CHECK (rating IN ('yes','some','no'))
);
-- Usability test timing (Gate 3 pass mark): how long from opening the app to reaching
-- the contacts page. Anonymous: a random id made by the browser, no personal details.
CREATE TABLE IF NOT EXISTS task_times (
  session_id TEXT PRIMARY KEY,
  started_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%f', 'now')),  -- with milliseconds
  finished_at TEXT,
  seconds INTEGER
);
`;

/** Insert the starting data only when the tables are empty. */
function seed(db) {
  const count = db.prepare('SELECT COUNT(*) AS n FROM towns').get().n;
  if (count > 0) return;
  const data = JSON.parse(readFileSync(SEED_PATH, 'utf8'));
  const insert = (table, rows) => {
    if (!rows.length) return;
    const cols = Object.keys(rows[0]);
    const stmt = db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`);
    for (const row of rows) stmt.run(...cols.map((c) => row[c]));
  };
  db.exec('BEGIN');
  try {
    insert('towns', data.towns);
    insert('levels', data.levels);
    insert('places', data.places);
    insert('not_listed', data.not_listed);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

/**
 * Open (or create) the database.
 * @param {string} path File path, or ':memory:' for tests.
 */
export function openDatabase(path) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(SCHEMA);
  // Databases made before v1.2.1 do not have the map ID column yet: add it.
  const cols = db.prepare('PRAGMA table_info(places)').all().map((c) => c.name);
  if (!cols.includes('maps_place_id')) db.exec('ALTER TABLE places ADD COLUMN maps_place_id TEXT');
  seed(db);
  return db;
}
