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

## Planned for Sprint 2

- US7: "Ask us on WhatsApp" button (team number needed).
- Admin screen for MARF volunteers (US8).
- Fixes from usability tests with 5+ families (to be logged here with E numbers).
