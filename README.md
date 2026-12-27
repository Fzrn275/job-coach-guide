# Job Coach Guide

A mobile web app that helps families in Sarawak **find, check and prepare for a good job coach** for their autistic young adult.

Built by **Spectrum Workforce** (UTS, CSS3632 Digital Innovation and Entrepreneurship) for the MARF challenge.

| Part        | What it does                                                                                                                                 |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Find**    | Pick a town and a support level, see a pathway that starts with JKM's free Job Coach Service, then the contacts (call, directions, website). |
| **Check**   | Four questions to ask a job coach, to tell if the coach is a good fit.                                                                       |
| **Prepare** | A checklist of what to get ready at home before calling.                                                                                     |

The app works in **English and Malay**, and every place shows when our team last checked it and where the details came from.

---

## How the project is built

```
Phone browser ──► client/ (React + Vite) ──► /api ──► server/ (Node.js + Express) ──► database
                                                                                     (SQLite on a laptop,
                                                                                      Supabase online)
```

| Folder               | What is inside                                                                               |
| -------------------- | -------------------------------------------------------------------------------------------- |
| `client/`            | **Frontend**: what families see. React components for the 5 steps, English and Malay text.   |
| `server/`            | **Backend**: the REST API, the database and the starting data (`server/src/data/seed.json`). |
| `api/`               | The Vercel entry file: runs the same Express app online.                                     |
| `supabase/`          | The online database tables, safety rules and starting data.                                  |
| `docs/`              | API reference, architecture, deployment, where our data comes from, and the change log.      |
| `.github/workflows/` | **GitHub Actions**: runs the tests automatically on every push.                              |
| `.vscode/`           | Recommended VS Code settings and extensions.                                                 |

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/API.md](docs/API.md) and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) (how the live app runs and how to read the test results).

---

## Run it on your laptop

### 1. Install these once

- **Node.js 22.13 or newer** (LTS): <https://nodejs.org>. Check with `node --version`.
- **Git**: <https://git-scm.com>
- **VS Code**: <https://code.visualstudio.com>

### 2. Get the code

```bash
git clone https://github.com/Fzrn275/job-coach-guide.git
cd job-coach-guide
code .
```

### 3. Install the packages

In the VS Code terminal (**Terminal → New Terminal**):

```bash
npm install
```

### 4. Start the app

```bash
npm run dev
```

This starts both parts at once:

- Frontend: <http://localhost:5173> (open this in your browser)
- Backend API: <http://localhost:4000/api/health>

To see it as a phone would, press **F12** in Chrome and click the phone icon.

Stop it with **Ctrl + C** in the terminal.

### 5. Run the tests

```bash
npm test
```

---

## Settings (optional)

Copy `server/.env.example` to `server/.env` and change the values. The most useful one is `ADMIN_TOKEN`, which turns on the admin API for updating places (user story US8). `.env` is never uploaded to GitHub.

To start the database again from the seed data: `npm run reset-db -w server`.

---

## User stories covered

| ID   | Story                           | Where                                                |
| ---- | ------------------------------- | ---------------------------------------------------- |
| US1  | Choose my town                  | Step 1, `GET /api/towns`                             |
| US2  | See job coaching first          | Step 3, `GET /api/towns/:id/pathway`                 |
| US3  | See how to contact a service    | Step 4, `GET /api/towns/:id/places`                  |
| US4  | Questions to ask a job coach    | Step 5, `GET /api/content`                           |
| US5  | Choose my child's support level | Step 2, `?level=` filter                             |
| US6  | Steps to prepare at home        | Step 5, `GET /api/content`                           |
| US7  | Ask a real person on WhatsApp   | Dropped on 23 Dec 2026 (T07)                         |
| US8  | MARF volunteer updates the list | `PATCH /api/admin/places/:id` (admin screen planned) |
| US9  | Report a wrong detail           | Report form, `POST /api/reports`                     |
| US10 | Say if the guide helped         | Step 5, `POST /api/feedback`                         |

## Privacy

The app never asks for names, phone numbers or emails. Reports, feedback and test timing are stored without any personal details, and a note at the bottom of every page says what is saved.

## Team

| Role          | Member |
| ------------- | ------ |
| Customer Lead | A.P.J. |
| Product Lead  | F.E.D. |
| Business Lead | M.A.I. |
| Tech Lead     | E.O.M. |

AI use: parts of this code were written with Claude (Anthropic). Our team reviews, tests and checks every change, and records AI use in our AI Decision Log.
