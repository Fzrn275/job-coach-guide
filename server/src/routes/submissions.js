// Things families send to us: reports of wrong details (US9) and "Was this helpful?" answers (US10).
// We never ask for names, phone numbers or emails.
import { Router } from 'express';
import { HttpError } from '../errors.js';

const RATINGS = ['yes', 'some', 'no'];

export function submissionsRouter(store) {
  const r = Router();

  r.post('/reports', async (req, res) => {
    const { townId = null, placeId = null, message } = req.body ?? {};
    const text = typeof message === 'string' ? message.trim() : '';
    if (text.length < 5) throw new HttpError(400, 'message must be at least 5 characters');
    if (text.length > 1000) throw new HttpError(400, 'message must be 1000 characters or fewer');
    if (placeId && !(await store.placeExists(placeId))) {
      throw new HttpError(400, 'placeId does not exist');
    }
    const id = await store.addReport({ townId, placeId, message: text });
    res.status(201).json({ id, status: 'new' });
  });

  r.post('/feedback', async (req, res) => {
    const { townId = null, level = null, rating } = req.body ?? {};
    if (!RATINGS.includes(rating)) throw new HttpError(400, `rating must be one of: ${RATINGS.join(', ')}`);
    const id = await store.addFeedback({ townId, level, rating });
    res.status(201).json({ id });
  });

  return r;
}
