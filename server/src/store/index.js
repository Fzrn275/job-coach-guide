// Picks the database: Supabase when SUPABASE_URL is set (the deployed app),
// otherwise the local SQLite file (your laptop).
export async function createStoreFromEnv(env = process.env) {
  if (env.SUPABASE_URL) {
    const { supabaseStore } = await import('./supabaseStore.js');
    return supabaseStore({ url: env.SUPABASE_URL, key: env.SUPABASE_PUBLISHABLE_KEY ?? '' });
  }
  const { openDatabase } = await import('../db/database.js');
  const { sqliteStore } = await import('./sqliteStore.js');
  return sqliteStore(openDatabase(env.DB_PATH ?? './data/jobcoach.db'));
}
