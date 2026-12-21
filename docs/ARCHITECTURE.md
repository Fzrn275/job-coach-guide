# Architecture

## The big picture

```
┌──────────────┐   HTTP + JSON    ┌──────────────────┐   SQL    ┌────────────────────┐
│  client/     │ ───────────────► │  server/         │ ───────► │ SQLite file        │
│  React app   │   /api/...       │  Express REST API│          │ server/data/*.db   │
└──────────────┘ ◄─────────────── └──────────────────┘ ◄─────── └────────────────────┘
```

- **Frontend (`client/`)**: React 19 built with Vite. One component per step (`StepTown`, `StepLevel`, `StepPathway`, `StepContacts`, `StepPrepare`). All API calls are in `client/src/api/client.js`. Screen text in English and Malay is in `client/src/i18n/strings.js`.
- **Backend (`server/`)**: Node.js with Express 5.
  - `src/app.js` builds the app.
  - `src/routes/` holds the routes: `guide.js` (read data), `submissions.js` (reports and feedback) and `admin.js` (updates).
  - `src/store/` is the only part that talks to a database. `sqliteStore.js` is used on laptops and in tests; `supabaseStore.js` is used online. `index.js` picks one: Supabase when `SUPABASE_URL` is set, otherwise SQLite.
  - `src/db/database.js` creates the SQLite tables and loads `src/data/seed.json`.
- **Database**: SQLite on a laptop (Node's built-in `node:sqlite`, nothing to install) and Supabase PostgreSQL online. The online tables and safety rules are in `supabase/migrations/`.

## Why these choices

| Choice                   | Reason                                                                                                                                              |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web app, not a phone app | Families open one link; nothing to install (Gate 2, MVP form)                                                                                       |
| React                    | Our team already knows React from earlier projects                                                                                                  |
| Separate Express API     | The same API can later serve a MARF admin screen or another app                                                                                     |
| SQLite                   | No account or setup needed while we test on laptops. The schema is plain SQL, so it can move to PostgreSQL (for example Supabase) when we go online |
| Seed file with sources   | Every place records its source, last-checked date and Evidence Register ID, so the data can be traced (Gate rubric B)                               |

## Data model

| Table        | Holds                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------- |
| `towns`      | Sibu, Kuching, Other                                                                        |
| `levels`     | Low, moderate, significant support                                                          |
| `places`     | Services with contacts, which levels they suit, source, last checked date and evidence ID   |
| `not_listed` | Places we checked and decided not to list, with the reason                                  |
| `reports`    | Reports of wrong details from families (no personal data)                                   |
| `feedback`   | "Was this helpful?" answers (no personal data)                                              |
| `task_times` | Usability test timing: a random visit id, start and finish time, seconds (no personal data) |

## Online

The app went online on 21 Dec 2026: Vercel runs the website and `api/index.js`, and Supabase holds the data. See [DEPLOYMENT.md](DEPLOYMENT.md).
