// Admin API for our team or a MARF volunteer (US8): read reports, see feedback totals,
// and update a place's details. Every request needs the secret ADMIN_TOKEN in the header
//   x-admin-token: <token>
import { Router } from 'express';
import { HttpError } from '../errors.js';
import { EDITABLE_PLACE_FIELDS as EDITABLE } from '../store/sqliteStore.js';

export function adminRouter(store, adminToken) {
  const r = Router();

  r.use((req, _res, next) => {
    if (!adminToken) throw new HttpError(503, 'Admin is turned off: set ADMIN_TOKEN in server/.env');
    if (req.get('x-admin-token') !== adminToken) throw new HttpError(401, 'Wrong or missing admin token');
    next();
  });

  r.get('/reports', async (_req, res) => {
    res.json(await store.listReports());
  });

  r.get('/feedback/summary', async (_req, res) => {
    const rows = await store.feedbackCounts();
    const summary = { yes: 0, some: 0, no: 0 };
    for (const row of rows) summary[row.rating] = row.count;
    res.json(summary);
  });

  // Usability test results for the Gate 3 pass mark (3 minutes = 180 seconds).
  r.get('/task-times/summary', async (req, res) => {
    const limit = Number(req.query.limitSeconds ?? 180);
    if (!Number.isInteger(limit) || limit <= 0)
      throw new HttpError(400, 'limitSeconds must be a positive whole number');
    const sessions = await store.listTaskTimes();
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
  r.patch('/places/:id', async (req, res) => {
    const changes = Object.fromEntries(Object.entries(req.body ?? {}).filter(([key]) => EDITABLE.includes(key)));
    if (!Object.keys(changes).length) throw new HttpError(400, `Send at least one of: ${EDITABLE.join(', ')}`);
    const place = await store.updatePlace(req.params.id, changes);
    if (!place) throw new HttpError(404, 'Place not found');
    res.json(place);
  });

  r.patch('/reports/:id', async (req, res) => {
    const { status } = req.body ?? {};
    if (!['new', 'checked', 'fixed'].includes(status)) throw new HttpError(400, 'status must be new, checked or fixed');
    if (!(await store.setReportStatus(req.params.id, status))) throw new HttpError(404, 'Report not found');
    res.json({ id: Number(req.params.id), status });
  });

  return r;
}
