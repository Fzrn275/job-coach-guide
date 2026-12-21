// API tests. Run with: npm test (from the project root or the server folder).
// Each test file gets a fresh in-memory database, so tests never touch your real data.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { openDatabase } from '../src/db/database.js';
import { sqliteStore } from '../src/store/sqliteStore.js';

const TOKEN = 'test-token';
let server;
let base;

before(async () => {
  const app = createApp({ store: sqliteStore(openDatabase(':memory:')), adminToken: TOKEN });
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://localhost:${server.address().port}/api`;
});

after(() => server.close());

const get = (path) => fetch(base + path);
const send = (method, path, body, headers = {}) =>
  fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

test('health check answers ok', async () => {
  const res = await get('/health');
  assert.equal(res.status, 200);
  assert.equal((await res.json()).ok, true);
});

test('towns are listed in order, in English and Malay', async () => {
  const en = await (await get('/towns')).json();
  assert.deepEqual(
    en.map((t) => t.id),
    ['sibu', 'kuching', 'other'],
  );
  const bm = await (await get('/towns?lang=bm')).json();
  assert.equal(bm[2].name, 'Bandar lain di Sarawak');
});

test('US2: job coaching places come first', async () => {
  const body = await (await get('/towns/sibu/places')).json();
  assert.equal(body.places[0].kind, 'jobcoach');
  assert.equal(body.places[0].phone, '084-330675');
  // Directions open the exact Google Maps listing (found wrong on 21 Dec).
  assert.equal(body.places[0].mapsPlaceId, 'ChIJV6p_Fch_9zERclqfzWU2Ikg');
});

test('US5: low support hides skills-training places', async () => {
  const body = await (await get('/towns/sibu/places?level=low')).json();
  assert.ok(body.places.every((p) => p.levels.includes('low')));
  assert.ok(!body.places.some((p) => p.id === 'mcc-sibu'));
});

test('places we checked and excluded are shown as "not listed"', async () => {
  const body = await (await get('/towns/sibu/places')).json();
  assert.equal(body.notListed[0].name, 'Sibu Autistic Association');
});

test('pathway: job coaching, then skills, then prepare at home', async () => {
  const body = await (await get('/towns/sibu/pathway?level=mod')).json();
  assert.deepEqual(
    body.steps.map((s) => s.key),
    ['jobcoach', 'skills', 'home'],
  );
});

test('pathway for other towns still starts with JKM', async () => {
  const body = await (await get('/towns/other/pathway?level=all')).json();
  assert.equal(body.steps[0].key, 'jobcoach');
});

test('unknown town gives 404 and bad level gives 400', async () => {
  assert.equal((await get('/towns/miri/places')).status, 404);
  assert.equal((await get('/towns/sibu/places?level=extreme')).status, 400);
});

test('US4 and US6: 4 coach questions and 4 preparation items', async () => {
  const body = await (await get('/content?lang=bm')).json();
  assert.equal(body.questions.length, 4);
  assert.equal(body.prepare[0].title, 'Kad OKU dan MyKad');
});

test('US9: a report is saved, and a too-short one is refused', async () => {
  const ok = await send('POST', '/reports', {
    townId: 'sibu',
    placeId: 'mcc-sibu',
    message: 'The phone number has changed.',
  });
  assert.equal(ok.status, 201);
  const bad = await send('POST', '/reports', { message: 'no' });
  assert.equal(bad.status, 400);
});

test('US10: feedback accepts yes/some/no only', async () => {
  assert.equal((await send('POST', '/feedback', { townId: 'sibu', level: 'mod', rating: 'yes' })).status, 201);
  assert.equal((await send('POST', '/feedback', { rating: 'maybe' })).status, 400);
});

test('US8: admin needs the token, then can update a place', async () => {
  assert.equal((await send('PATCH', '/admin/places/mcc-sibu', { phone: '084-000000' })).status, 401);
  const res = await send(
    'PATCH',
    '/admin/places/mcc-sibu',
    { phone: '084-219914', source: 'Phone check by team' },
    { 'x-admin-token': TOKEN },
  );
  assert.equal(res.status, 200);
  const place = await res.json();
  assert.equal(place.source, 'Phone check by team');
  const reports = await (await fetch(`${base}/admin/reports`, { headers: { 'x-admin-token': TOKEN } })).json();
  assert.ok(reports.length >= 1);
});

test('task timing: start, finish once, and admin summary', async () => {
  assert.equal((await send('POST', '/task-times/start', { sessionId: 'abc' })).status, 400);
  assert.equal((await send('POST', '/task-times/finish', { sessionId: 'never-started-1' })).status, 404);
  assert.equal((await send('POST', '/task-times/start', { sessionId: 'tester-0001' })).status, 201);
  assert.equal((await send('POST', '/task-times/start', { sessionId: 'tester-0001' })).status, 201);
  const first = await (await send('POST', '/task-times/finish', { sessionId: 'tester-0001' })).json();
  assert.ok(Number.isInteger(first.seconds) && first.seconds >= 0);
  await send('POST', '/task-times/start', { sessionId: 'tester-0002' });
  const summary = await (
    await fetch(`${base}/admin/task-times/summary`, { headers: { 'x-admin-token': TOKEN } })
  ).json();
  assert.equal(summary.started, 2);
  assert.equal(summary.finished, 1);
  assert.equal(summary.withinLimit, 1);
  assert.equal(summary.limitSeconds, 180);
});
