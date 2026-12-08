// Public read-only API: everything the guide screens need.
import { Router } from 'express';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HttpError } from '../errors.js';

const here = dirname(fileURLToPath(import.meta.url));
const content = JSON.parse(readFileSync(join(here, '..', 'data', 'content.json'), 'utf8'));
const LEVELS = ['low', 'mod', 'sig', 'all'];

/** Read ?lang=en|bm (default en). */
const langOf = (req) => (req.query.lang === 'bm' ? 'bm' : 'en');

/** Turn a database place row into the shape the app shows. */
function toPlace(row, lang) {
  return {
    id: row.id,
    kind: row.kind,
    name: row[`name_${lang}`],
    what: row[`what_${lang}`],
    phone: row.phone,
    phoneNote: row[`phone_note_${lang}`],
    address: row.address,
    email: row.email,
    emailNote: row[`email_note_${lang}`],
    website: row.website,
    levels: row.levels.split(','),
    lastChecked: row.last_checked,
    source: row.source,
  };
}

export function guideRouter(db) {
  const r = Router();

  r.get('/towns', (req, res) => {
    const lang = langOf(req);
    const rows = db.prepare('SELECT * FROM towns ORDER BY sort').all();
    res.json(rows.map((t) => ({ id: t.id, name: t[`name_${lang}`], region: t[`region_${lang}`] })));
  });

  r.get('/levels', (req, res) => {
    const lang = langOf(req);
    const rows = db.prepare('SELECT * FROM levels ORDER BY sort').all();
    res.json(rows.map((l) => ({ id: l.id, name: l[`name_${lang}`], description: l[`desc_${lang}`] })));
  });

  /** Helper: check the town exists and read the level filter. */
  function townAndLevel(req) {
    const town = db.prepare('SELECT * FROM towns WHERE id = ?').get(req.params.townId);
    if (!town) throw new HttpError(404, 'Town not found');
    const level = req.query.level ?? 'all';
    if (!LEVELS.includes(level)) throw new HttpError(400, `level must be one of: ${LEVELS.join(', ')}`);
    return { town, level };
  }

  function placesFor(townId, level, lang) {
    const rows = db
      .prepare("SELECT * FROM places WHERE town_id = ? AND active = 1 ORDER BY CASE kind WHEN 'jobcoach' THEN 0 ELSE 1 END, name_en")
      .all(townId);
    return rows.map((row) => toPlace(row, lang)).filter((p) => level === 'all' || p.levels.includes(level));
  }

  // US1, US2, US3, US5: places for a town, job coaching first, filtered by support level.
  r.get('/towns/:townId/places', (req, res) => {
    const lang = langOf(req);
    const { town, level } = townAndLevel(req);
    const notListed = db.prepare('SELECT * FROM not_listed WHERE town_id = ?').all(town.id);
    res.json({
      town: { id: town.id, name: town[`name_${lang}`] },
      level,
      places: placesFor(town.id, level, lang),
      notListed: notListed.map((n) => ({ id: n.id, name: n.name, note: n[`note_${lang}`] })),
    });
  });

  // The recommended pathway: job coaching first, then skills training (if any), then prepare at home.
  r.get('/towns/:townId/pathway', (req, res) => {
    const lang = langOf(req);
    const { town, level } = townAndLevel(req);
    const places = placesFor(town.id, level, lang);
    const step = (key, place) => ({
      key,
      title: content.pathwaySteps[key][`title_${lang}`],
      text: content.pathwaySteps[key][`text_${lang}`],
      place: place ? { id: place.id, name: place.name } : null,
    });
    const steps = [];
    const coach = places.find((p) => p.kind === 'jobcoach');
    const skills = places.find((p) => p.kind === 'skills');
    if (coach) steps.push(step('jobcoach', coach));
    if (skills) steps.push(step('skills', skills));
    steps.push(step('home', null));
    res.json({ town: { id: town.id, name: town[`name_${lang}`] }, level, steps });
  });

  // US4 and US6: questions to ask a job coach, and what to prepare at home.
  r.get('/content', (req, res) => {
    const lang = langOf(req);
    res.json({
      questions: content.questions.map((q) => q[lang]),
      prepare: content.prepare.map((p) => ({ title: p[lang], hint: p[`hint_${lang}`] })),
    });
  });

  return r;
}
