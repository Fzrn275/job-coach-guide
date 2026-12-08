// Starts the API server. Settings come from server/.env (see .env.example).
import { createApp } from './app.js';
import { openDatabase } from './db/database.js';

// Load settings from server/.env if the file exists (it is optional).
try {
  process.loadEnvFile('.env');
} catch {
  console.log('No .env file found, using default settings.');
}

const PORT = Number(process.env.PORT ?? 4000);
const DB_PATH = process.env.DB_PATH ?? './data/jobcoach.db';

const db = openDatabase(DB_PATH);
const app = createApp({
  db,
  adminToken: process.env.ADMIN_TOKEN ?? '',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
});

app.listen(PORT, () => {
  console.log(`Job Coach Guide API running at http://localhost:${PORT}/api/health`);
});
