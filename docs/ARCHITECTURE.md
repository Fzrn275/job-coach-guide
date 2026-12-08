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
  - `src/db/database.js` creates the tables and loads `src/data/seed.json`.
- **Database**: SQLite, using Node's built-in `node:sqlite`, so there is nothing extra to install. It is one file on disk, which is easy for laptop testing.

## Why these choices

| Choice | Reason |
| --- | --- |
| Web app, not a phone app | Families open one link; nothing to install (Gate 2, MVP form) |
| React | Our team already knows React from earlier projects |
| Separate Express API | The same API can later serve a MARF admin screen or another app |
| SQLite | No account or setup needed while we test on laptops. The schema is plain SQL, so it can move to PostgreSQL (for example Supabase) when we go online |
| Seed file with sources | Every place records its source, last-checked date and Evidence Register ID, so the data can be traced (Gate rubric B) |

## Data model

| Table | Holds |
| --- | --- |
| `towns` | Sibu, Kuching, Other |
| `levels` | Low, moderate, significant support |
| `places` | Services with contacts, which levels they suit, source, last checked date and evidence ID |
| `not_listed` | Places we checked and decided not to list, with the reason |
| `reports` | Reports of wrong details from families (no personal data) |
| `feedback` | "Was this helpful?" answers (no personal data) |

## Going online later

1. Frontend → a static host (for example Vercel or Netlify): `npm run build -w client`, then set `VITE_API_URL` to the backend address.
2. Backend → a Node host (for example Render), with `CORS_ORIGIN` set to the frontend address.
3. Move the database to a hosted PostgreSQL so data is not lost when the server restarts.
