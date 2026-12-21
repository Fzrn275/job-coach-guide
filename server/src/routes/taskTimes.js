// Usability test timing (Gate 3 pass mark: reach the contacts page within 3 minutes).
// The browser makes a random session id when the app opens. We save when that session
// started and when it first reached the contacts page. The server works out the seconds,
// so the time cannot be typed in by hand. No names or personal details are saved.
import { Router } from 'express';
import { HttpError } from '../errors.js';

const SESSION_ID = /^[A-Za-z0-9-]{8,64}$/;

function readSessionId(req) {
  const { sessionId } = req.body ?? {};
  if (typeof sessionId !== 'string' || !SESSION_ID.test(sessionId)) {
    throw new HttpError(400, 'sessionId must be 8-64 letters, numbers or dashes');
  }
  return sessionId;
}

export function taskTimesRouter(store) {
  const r = Router();

  // The app was opened. Sending the same id twice is fine (it is only saved once).
  r.post('/task-times/start', async (req, res) => {
    const sessionId = readSessionId(req);
    await store.startTask(sessionId);
    res.status(201).json({ sessionId });
  });

  // The contacts page was reached. Only the first time counts.
  r.post('/task-times/finish', async (req, res) => {
    const sessionId = readSessionId(req);
    const seconds = await store.finishTask(sessionId);
    if (seconds === null || seconds === undefined) {
      throw new HttpError(404, 'Unknown sessionId: call /task-times/start first');
    }
    res.json({ sessionId, seconds });
  });

  return r;
}
