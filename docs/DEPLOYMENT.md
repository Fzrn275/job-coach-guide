# Deployment (the live app)

The live app runs on **Vercel** with a **Supabase** database. Your laptop still uses SQLite, so nothing changes for `npm run dev` or `npm test`.

```
Phone ──► Vercel ──► client/dist (the website)
              └────► /api/...  ──► api/index.js (Express) ──► Supabase Postgres (Singapore)
```

## How it is set up

| Part            | Where                                               | Notes                                                                  |
| --------------- | --------------------------------------------------- | ---------------------------------------------------------------------- |
| Website and API | Vercel project `job-coach-guide`                    | Linked to this GitHub repo: every push to `main` updates the live site |
| Database        | Supabase project `job-coach-guide` (ap-southeast-1) | Tables and rules are in `supabase/migrations/`                         |
| Settings        | Vercel → Settings → Environment Variables           | `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`                          |

`SUPABASE_PUBLISHABLE_KEY` is a public key: it can only do what the database rules allow (read the guide tables and call `add_report`, `add_feedback`, `start_task`, `finish_task`). It cannot read reports, feedback or timing.

## Reading the test results

The admin API is turned off online. Use the Supabase dashboard → SQL Editor:

```sql
-- Timing: how many testers reached the contacts page within 3 minutes
select count(*) as started,
       count(seconds) as finished,
       count(*) filter (where seconds <= 180) as within_3_min,
       percentile_cont(0.5) within group (order by seconds) as median_seconds
from task_times;

-- "Was this guide helpful?"
select rating, count(*) from feedback group by rating;

-- Reports of wrong details
select created_at, town_id, place_id, message, status from reports order by created_at desc;
```

## Clearing practice data before real testing

```sql
delete from feedback; delete from reports; delete from task_times;
```

## Changing a place's details online

Supabase dashboard → Table Editor → `places`. Change the cell, and set `last_checked` to today. Also change `server/src/data/seed.json` so the laptop version matches.

If a place moves or gets a new address, also update `maps_place_id` (its Google Maps place ID), or Directions will still open the old listing. To find the ID, search the place on Google's [Place ID Finder](https://developers.google.com/maps/documentation/javascript/examples/places-placeid-finder) and copy the ID that starts with `ChIJ`. Leave it empty if unsure: Directions then searches by address.
