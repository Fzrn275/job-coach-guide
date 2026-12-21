// Store for the online database (Supabase Postgres), used by the deployed app.
// It uses the public "publishable" key, so it can only do what the database allows
// visitors to do: read the guide tables and call add_report, add_feedback,
// start_task and finish_task (see supabase/migrations). Reports, feedback and timing
// can only be read by the team in the Supabase dashboard.
import { createClient } from '@supabase/supabase-js';
import { HttpError } from '../errors.js';

/** Turn a Supabase error into a clear answer for the app. */
function check({ data, error }) {
  if (error) {
    // 22023 = invalid input from our functions; 23503 = unknown place id
    if (error.code === '22023' || error.code === '23503' || error.code === '23514') {
      throw new HttpError(400, error.message);
    }
    throw new Error(`Supabase error: ${error.message}`);
  }
  return data;
}

const adminOnline = () => {
  throw new HttpError(501, 'Online admin is done in the Supabase dashboard, not through the API');
};

/** @param {{ url: string, key: string }} options */
export function supabaseStore({ url, key }) {
  const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  return {
    kind: 'supabase',

    async listTowns() {
      return check(await sb.from('towns').select('*').order('sort'));
    },
    async listLevels() {
      return check(await sb.from('levels').select('*').order('sort'));
    },
    async getTown(id) {
      return check(await sb.from('towns').select('*').eq('id', id).maybeSingle());
    },
    async listPlaces(townId) {
      return check(await sb.from('places').select('*').eq('town_id', townId).eq('active', true));
    },
    async listNotListed(townId) {
      return check(await sb.from('not_listed').select('*').eq('town_id', townId));
    },
    async placeExists(id) {
      const row = check(await sb.from('places').select('id').eq('id', id).maybeSingle());
      return Boolean(row);
    },

    async addReport({ townId, placeId, message }) {
      return Number(check(await sb.rpc('add_report', { p_town_id: townId, p_place_id: placeId, p_message: message })));
    },
    async addFeedback({ townId, level, rating }) {
      return Number(check(await sb.rpc('add_feedback', { p_town_id: townId, p_level: level, p_rating: rating })));
    },

    async startTask(sessionId) {
      check(await sb.rpc('start_task', { p_session_id: sessionId }));
    },
    async finishTask(sessionId) {
      return check(await sb.rpc('finish_task', { p_session_id: sessionId }));
    },

    listReports: adminOnline,
    feedbackCounts: adminOnline,
    listTaskTimes: adminOnline,
    updatePlace: adminOnline,
    setReportStatus: adminOnline,
  };
}
