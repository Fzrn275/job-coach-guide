// Store for the local SQLite database (your laptop and the automated tests).
// Every method is async so it has the same shape as the Supabase store.
export const EDITABLE_PLACE_FIELDS = [
  'name_en',
  'name_bm',
  'what_en',
  'what_bm',
  'phone',
  'phone_note_en',
  'phone_note_bm',
  'address',
  'maps_place_id',
  'email',
  'email_note_en',
  'email_note_bm',
  'website',
  'levels',
  'source',
  'evidence',
  'active',
];

/** @param {import('node:sqlite').DatabaseSync} db */
export function sqliteStore(db) {
  return {
    kind: 'sqlite',

    // Guide (read only)
    async listTowns() {
      return db.prepare('SELECT * FROM towns ORDER BY sort').all();
    },
    async listLevels() {
      return db.prepare('SELECT * FROM levels ORDER BY sort').all();
    },
    async getTown(id) {
      return db.prepare('SELECT * FROM towns WHERE id = ?').get(id) ?? null;
    },
    async listPlaces(townId) {
      return db.prepare('SELECT * FROM places WHERE town_id = ? AND active = 1').all(townId);
    },
    async listNotListed(townId) {
      return db.prepare('SELECT * FROM not_listed WHERE town_id = ?').all(townId);
    },
    async placeExists(id) {
      return Boolean(db.prepare('SELECT 1 FROM places WHERE id = ? AND active = 1').get(id));
    },

    // Things families send us
    async addReport({ townId, placeId, message }) {
      const r = db
        .prepare('INSERT INTO reports (town_id, place_id, message) VALUES (?, ?, ?)')
        .run(townId, placeId, message);
      return Number(r.lastInsertRowid);
    },
    async addFeedback({ townId, level, rating }) {
      const r = db.prepare('INSERT INTO feedback (town_id, level, rating) VALUES (?, ?, ?)').run(townId, level, rating);
      return Number(r.lastInsertRowid);
    },

    // Usability test timing
    async startTask(sessionId) {
      db.prepare('INSERT OR IGNORE INTO task_times (session_id) VALUES (?)').run(sessionId);
    },
    /** Returns the seconds, or null if the session was never started. */
    async finishTask(sessionId) {
      db.prepare(
        `UPDATE task_times
            SET finished_at = strftime('%Y-%m-%d %H:%M:%f', 'now'),
                seconds = CAST(ROUND((julianday('now') - julianday(started_at)) * 86400) AS INTEGER)
          WHERE session_id = ? AND finished_at IS NULL`,
      ).run(sessionId);
      const row = db.prepare('SELECT seconds FROM task_times WHERE session_id = ?').get(sessionId);
      return row ? row.seconds : null;
    },

    // Admin (local only; online, the team uses the Supabase dashboard)
    async listReports() {
      return db.prepare('SELECT * FROM reports ORDER BY created_at DESC, id DESC').all();
    },
    async feedbackCounts() {
      return db.prepare('SELECT rating, COUNT(*) AS count FROM feedback GROUP BY rating').all();
    },
    async listTaskTimes() {
      return db.prepare('SELECT * FROM task_times ORDER BY started_at, session_id').all();
    },
    async updatePlace(id, changes) {
      const place = db.prepare('SELECT * FROM places WHERE id = ?').get(id);
      if (!place) return null;
      const entries = Object.entries(changes);
      const sets = entries.map(([key]) => `${key} = ?`).join(', ');
      db.prepare(
        `UPDATE places SET ${sets}, last_checked = date('now'), updated_at = datetime('now') WHERE id = ?`,
      ).run(...entries.map(([, value]) => value), id);
      return db.prepare('SELECT * FROM places WHERE id = ?').get(id);
    },
    async setReportStatus(id, status) {
      const r = db.prepare('UPDATE reports SET status = ? WHERE id = ?').run(status, id);
      return r.changes > 0;
    },
  };
}
