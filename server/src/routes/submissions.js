// Things families send to us: reports of wrong details (US9) and "Was this helpful?" answers (US10).
// We never ask for names, phone numbers or emails.
import { Router } from 'express';
import { HttpError } from '../errors.js';

const RATINGS = ['yes', 'some', 'no'];

export function submissionsRouter(db) {
  const r = Router();

  r.post('/reports', (req, res) => {
    const { townId = null, placeId = null, message } = req.body ?? {};
    const text = typeof message === 'string' ? message.trim() : '';
    if (text.length < 5) throw new HttpError(400, 'message must be at least 5 characters');
    if (text.length > 1000) throw new HttpError(400, 'message must be 1000 characters or fewer');
    if (placeId && !db.prepare('SELECT 1 FROM places WHERE id = ?').get(placeId)) {
      throw new HttpError(400, 'placeId does not exist');
    }
    const result = db
      .prepare('INSERT INTO reports (town_id, place_id, message) VALUES (?, ?, ?)')
      .run(townId, placeId, text);
    res.status(201).json({ id: Number(result.lastInsertRowid), status: 'new' });
  });

  r.post('/feedback', (req, res) => {
    const { townId = null, level = null, rating } = req.body ?? {};
    if (!RATINGS.includes(rating)) throw new HttpError(400, `rating must be one of: ${RATINGS.join(', ')}`);
    const result = db
      .prepare('INSERT INTO feedback (town_id, level, rating) VALUES (?, ?, ?)')
      .run(townId, level, rating);
    res.status(201).json({ id: Number(result.lastInsertRowid) });
  });

  return r;
}
