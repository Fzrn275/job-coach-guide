# API reference

Base address in development: `http://localhost:4000/api` (the frontend reaches it through `/api`).

All answers are JSON. Add `?lang=bm` to get Malay text (default is English).

## Public (no login)

| Method | Path                            | What it returns                                                                                                    |
| ------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| GET    | `/health`                       | `{ "ok": true }` if the server is running                                                                          |
| GET    | `/towns`                        | Towns with name and region                                                                                         |
| GET    | `/levels`                       | Support levels: `low`, `mod`, `sig`                                                                                |
| GET    | `/towns/:townId/places?level=`  | Places for a town (job coaching first) and places we checked but do **not** list                                   |
| GET    | `/towns/:townId/pathway?level=` | The recommended steps: job coaching → skills training → prepare at home                                            |
| GET    | `/content`                      | The 4 questions to ask a job coach and the 4 preparation items                                                     |
| POST   | `/reports`                      | Save a report of a wrong detail. Body: `{ townId, placeId, message }` (message 5–1000 characters)                  |
| POST   | `/feedback`                     | Save "Was this helpful?". Body: `{ townId, level, rating }`, rating is `yes`, `some` or `no`                       |
| POST   | `/task-times/start`             | Usability test timing: the app was opened. Body: `{ sessionId }` (random id, 8–64 letters, numbers or dashes)      |
| POST   | `/task-times/finish`            | Usability test timing: the contacts page was reached. Only the first time counts. Returns `{ sessionId, seconds }` |

`level` can be `low`, `mod`, `sig` or `all` (default `all`).

### Example

```http
GET /api/towns/sibu/pathway?level=mod
```

```json
{
  "town": { "id": "sibu", "name": "Sibu" },
  "level": "mod",
  "steps": [
    {
      "key": "jobcoach",
      "title": "Apply for free job coaching at JKM",
      "place": { "id": "jkm-sibu", "name": "JKM Sibu (...)" }
    },
    {
      "key": "skills",
      "title": "Build work skills while you wait",
      "place": { "id": "mcc-sibu", "name": "Methodist Care Centre (MCC), Agape Centre" }
    },
    { "key": "home", "title": "Prepare at home", "place": null }
  ]
}
```

## Admin (needs the header `x-admin-token: <ADMIN_TOKEN>`)

Laptop only. On the live app the admin API is turned off; use the Supabase dashboard instead (see [DEPLOYMENT.md](DEPLOYMENT.md)).

| Method | Path                                         | What it does                                                                                                                                        |
| ------ | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/admin/reports`                             | All reports, newest first                                                                                                                           |
| PATCH  | `/admin/reports/:id`                         | Set status: `new`, `checked` or `fixed`                                                                                                             |
| GET    | `/admin/feedback/summary`                    | Count of yes / some / no                                                                                                                            |
| GET    | `/admin/task-times/summary?limitSeconds=180` | Usability test timing: how many sessions started, how many reached the contacts page, how many within the limit, the median time, and every session |
| PATCH  | `/admin/places/:id`                          | Update a place's details. `last_checked` is set to today automatically                                                                              |

## Errors

Errors come back as `{ "error": "message" }` with status `400` (bad input), `401` (wrong admin token), `404` (not found), `503` (admin turned off) or `500` (server problem).
