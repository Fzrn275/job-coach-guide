// Builds the Express app. Kept separate from index.js so tests can create an app
// with an in-memory database (or any other store) without starting a real server.
import express from 'express';
import cors from 'cors';
import { guideRouter } from './routes/guide.js';
import { submissionsRouter } from './routes/submissions.js';
import { adminRouter } from './routes/admin.js';
import { taskTimesRouter } from './routes/taskTimes.js';
import { HttpError } from './errors.js';

/**
 * @param {{ store: object, adminToken?: string, corsOrigin?: string }} options
 *   store: the database, from src/store (SQLite on the laptop, Supabase online)
 */
export function createApp({ store, adminToken = '', corsOrigin = 'http://localhost:5173' }) {
  const app = express();
  // CORS is only needed when the website and the API run on different addresses (laptop dev).
  if (corsOrigin) app.use(cors({ origin: corsOrigin.split(',').map((o) => o.trim()) }));
  app.use(express.json({ limit: '20kb' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'job-coach-guide-api', database: store.kind }));
  app.use('/api', guideRouter(store));
  app.use('/api', submissionsRouter(store));
  app.use('/api', taskTimesRouter(store));
  app.use('/api/admin', adminRouter(store, adminToken));

  app.use((_req, _res, next) => next(new HttpError(404, 'Not found')));
  // One place to turn errors into JSON answers.
  app.use((err, _req, res, _next) => {
    const known = err instanceof HttpError || err.type === 'entity.parse.failed';
    const status = err instanceof HttpError ? err.status : known ? 400 : 500;
    if (!known) console.error(err);
    // Clear messages for problems we expect; a general message for real crashes.
    res.status(status).json({ error: known ? err.message : 'Something went wrong on the server' });
  });
  return app;
}
