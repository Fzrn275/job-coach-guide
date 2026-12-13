// All calls from the frontend to the backend API live here, in one place.
// VITE_API_URL is empty in development (Vite passes /api to the backend).
// When the app goes online, set it to the backend's web address.
const BASE = (import.meta.env.VITE_API_URL ?? '') + '/api';

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { 'content-type': 'application/json' },
    ...options,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status})`);
  return body;
}

export const api = {
  towns: (lang) => request(`/towns?lang=${lang}`),
  levels: (lang) => request(`/levels?lang=${lang}`),
  places: (townId, level, lang) => request(`/towns/${townId}/places?level=${level}&lang=${lang}`),
  pathway: (townId, level, lang) => request(`/towns/${townId}/pathway?level=${level}&lang=${lang}`),
  content: (lang) => request(`/content?lang=${lang}`),
  report: (data) => request('/reports', { method: 'POST', body: JSON.stringify(data) }),
  feedback: (data) => request('/feedback', { method: 'POST', body: JSON.stringify(data) }),
  taskStart: (sessionId) => request('/task-times/start', { method: 'POST', body: JSON.stringify({ sessionId }) }),
  taskFinish: (sessionId) => request('/task-times/finish', { method: 'POST', body: JSON.stringify({ sessionId }) }),
};
