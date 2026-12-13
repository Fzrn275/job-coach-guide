// Admin API for our team or a MARF volunteer (US8): read reports, see feedback totals,
// and update a place's details. Every request needs the secret ADMIN_TOKEN in the header
//   x-admin-token: <token>
import { Router } from 'express';
import { HttpError } from '../errors.js';

const EDITABLE = [
  'name_en',
  'name_bm',
  'what_en',
  'what_bm',
  'phone',
  'phone_note_en',
  'phone_note_bm',
  'address',
  'email',
  'email_note_en',
  'email_note_bm',
  'website',
  'levels',
  'source',
  'evidence',
  'active',
];

export function adminRouter(db, adminToken) {
  const r = Router();

  r.use((req, _res, next) => {
    if (!adminToken) throw new HttpError(503, 'Admin is turned off: set ADMIN_TOKEN in server/.env');
    if (req.get('x-admin-token') !== adminToken) throw new HttpError(401, 'Wrong or missing admin token');
    next();
  });

  r.get('/reports', (_req, res) => {
    res.json(db.prepare('SELECT * FROM reports ORDER BY created_at DESC, id DESC').all());
  });

  r.get('/feedback/summary', (_req, res) => {
    const rows = db.prepare('SELECT rating, COUNT(*) AS count FROM feedback GROUP BY rating').all();
    const summary = { yes: 0, some: 0, no: 0 };
    for (const row of rows) summary[row.rating] = row.count;
    res.json(summary);
  });

  // Usability test results for the Gate 3 pass mark (3 minutes = 180 seconds).
  r.get('/task-times/summary', (req, res) => {
    const limit = Number(req.query.limitSeconds ?? 180);
    if (!Number.isInteger(limit) || limit <= 0)
      throw new HttpError(400, 'limitSeconds must be a positive whole number');
    const sessions = db.prepare('SELECT * FROM task_times ORDER BY started_at, session_id').all();
    const times = sessions
      .filter((s) => s.seconds !== null)
      .map((s) => s.seconds)
      .sort((a, b) => a - b);
    const mid = Math.floor(times.length / 2);
    const median = !times.length ? null : times.length % 2 ? times[mid] : Math.round((times[mid - 1] + times[mid]) / 2);
    res.json({
      started: sessions.length,
      finished: times.length,
      withinLimit: times.filter((s) => s <= limit).length,
      limitSeconds: limit,
      medianSeconds: median,
      sessions,
    });
  });

  // Update some fields of one place. last_checked is set to today automatically.
  r.patch('/places/:id', (req, res) => {
    const place = db.prepare('SELECT * FROM places WHERE id = ?').get(req.params.id);
    if (!place) throw new HttpError(404, 'Place not found');
    const changes = Object.entries(req.body ?? {}).filter(([key]) => EDITABLE.includes(key));
    if (!changes.length) throw new HttpError(400, `Send at least one of: ${EDITABLE.join(', ')}`);
    const sets = changes.map(([key]) => `${key} = ?`).join(', ');
    db.prepare(`UPDATE places SET ${sets}, last_checked = date('now'), updated_at = datetime('now') WHERE id = ?`).run(
      ...changes.map(([, value]) => value),
      place.id,
    );
    res.json(db.prepare('SELECT * FROM places WHERE id = ?').get(place.id));
  });

  r.patch('/reports/:id', (req, res) => {
    const { status } = req.body ?? {};
    if (!['new', 'checked', 'fixed'].includes(status)) throw new HttpError(400, 'status must be new, checked or fixed');
    const result = db.prepare('UPDATE reports SET status = ? WHERE id = ?').run(status, req.params.id);
    if (!result.changes) throw new HttpError(404, 'Report not found');
    res.json({ id: Number(req.params.id), status });
  });

  return r;
}
