// Vercel entry point: every /api/... request runs this Express app as a serverless function.
// Online it uses the Supabase database (SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are set
// in the Vercel project settings). Locally, use `npm run dev` instead of this file.
import { createApp } from '../server/src/app.js';
import { supabaseStore } from '../server/src/store/supabaseStore.js';

const store = supabaseStore({
  url: process.env.SUPABASE_URL ?? '',
  key: process.env.SUPABASE_PUBLISHABLE_KEY ?? '',
});

// The website and the API share one address, so the browser needs no extra CORS setting.
export default createApp({ store, adminToken: '', corsOrigin: process.env.CORS_ORIGIN ?? '' });
