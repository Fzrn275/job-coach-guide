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

## Planned for Sprint 2

- US7: "Ask us on WhatsApp" button (team number needed).
- Admin screen for MARF volunteers (US8).
- Fixes from usability tests with 5+ families (to be logged here with E numbers).
