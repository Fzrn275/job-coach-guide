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

export function taskTimesRouter(db) {
  const r = Router();

  // The app was opened. Sending the same id twice is fine (it is only saved once).
  r.post('/task-times/start', (req, res) => {
    const sessionId = readSessionId(req);
    db.prepare('INSERT OR IGNORE INTO task_times (session_id) VALUES (?)').run(sessionId);
    res.status(201).json({ sessionId });
  });

  // The contacts page was reached. Only the first time counts.
  r.post('/task-times/finish', (req, res) => {
    const sessionId = readSessionId(req);
    const row = db.prepare('SELECT * FROM task_times WHERE session_id = ?').get(sessionId);
    if (!row) throw new HttpError(404, 'Unknown sessionId: call /task-times/start first');
    if (row.finished_at === null) {
      db.prepare(
        `UPDATE task_times
            SET finished_at = strftime('%Y-%m-%d %H:%M:%f', 'now'),
                seconds = CAST(ROUND((julianday('now') - julianday(started_at)) * 86400) AS INTEGER)
          WHERE session_id = ?`,
      ).run(sessionId);
    }
    const { seconds } = db.prepare('SELECT seconds FROM task_times WHERE session_id = ?').get(sessionId);
    res.json({ sessionId, seconds });
  });

  return r;
}
