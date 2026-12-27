# Change log

Every change made because of testing goes here, with the evidence that caused it (needed for the Gate 3 report).

## Version 1.0.0 (Sprint 1, 9 Dec 2026)

First full-stack version, built from the Gate 2 prototype (E15).

- 5 steps: town, support level, pathway, contacts, check and prepare.
- English and Malay.
- Backend REST API with SQLite; 12 automated tests.
- Report a wrong detail (US9) and "Was this helpful?" (US10) are saved to the database.
- Admin API to update places (US8).
- Changes carried over from Gate 2 findings:
  - SAA and KAA are shown as "not listed", with reasons (E16, E17).
  - Every place shows its last-checked date and source, because the MARF board asked how the list stays up to date (E18).

## Version 1.1.0 (Sprint 1, 13 Dec 2026)

Changes from team testing (T02) and for the usability pass mark (T03).

- JKM Sarawak website link fixed (the old `www` address did not open). JKM Sibu now links to its own office page on the JKM Sarawak website. Found during team testing on 9 Dec.
- Usability test timing: the app saves, with no personal details, how long it takes from opening the app to reaching the contacts page. Testers use the app on their own, so the time is measured by the app instead of asking them to guess. Admin summary at `/api/admin/task-times/summary`.

## Version 1.2.0 (Sprint 1, 21 Dec 2026)

The app is online for usability testing (T22), so parents can open it with a link instead of joining our Wi-Fi.

- Deployed on Vercel. The online version uses a Supabase (PostgreSQL) database in Singapore; laptops and tests still use SQLite.
- New "store" layer (`server/src/store/`): the routes call the store, and the store talks to SQLite or Supabase.
- Database safety: visitors can only read the guide tables and call four functions (save a report, save feedback, start and finish the timer). They cannot read reports, feedback or timing (`supabase/migrations/`).
- A privacy note at the bottom of every page says what the test version saves, in English and Malay.

## Version 1.2.1 (Sprint 2, 21 Dec 2026)

Found by F.E.D. when checking the live site on 21 Dec: the Directions button searched Google Maps by address, so Google guessed the place.

- JKM Sibu opened a list of 4 results with the wrong building first. MCC opened a different listing next door with another phone number. JKM Sarawak (Kuching) opened a pin in the city centre, about 5 km from the office on Jalan Siol Kanan.
- Fix: each place now stores its Google Maps place ID (`maps_place_id`), and Directions opens that exact listing. Checked: each listing's phone number matches the app.
- Places with no address (PIBAKAT, JKM Sarawak for other towns) have no Directions button, as before.

## Planned for Sprint 2

- US7: "Ask us on WhatsApp" button. Dropped on 23 Dec: the site is public, so anyone could see a member's phone number.
- Admin screen for MARF volunteers (US8).
- Fixes from usability tests with 5+ families (to be logged here with E numbers).

## Version 1.2.2 (Sprint 2, 23 Dec 2026)

Found by M.A.I. in his research on 22 Dec (T05): families ask for a job coach at their divisional or district welfare office, but for Kuching the app only showed the state headquarters.

- New first card for Kuching: JKM Kuching (Pejabat Kebajikan Masyarakat Bahagian Kuching), 082-507111. The address and phone were checked on the JKM Sarawak website and on Google Maps on 23 Dec.
- The state headquarters card stays as the second contact, with the 24-hour helpline.
- Only data changed. The steps and the timer are the same, so test results before and after can be compared.
