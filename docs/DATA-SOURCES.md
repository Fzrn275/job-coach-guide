# Where our data comes from

Every place in the app must have a source and a "last checked" date. Before testing with families, the team confirms each place by phone and updates the date (Sprint board task T05).

| Place                             | Details                                                                                                      | Source                                                      | Last checked | Evidence                |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- | ------------ | ----------------------- |
| JKM Sibu                          | 084-330675; Aras 3, Kompleks Islam Sarawak, Jalan Awang Ramli Amit, 96000 Sibu                               | JKM Sibu notices in Sarawak Tribune and New Sarawak Tribune | 1 Dec 2026   | R18                     |
| Methodist Care Centre (MCC), Sibu | 084-219914; Agape Centre, Jalan Alan, Upper Lanang; methodistcare@hotmail.com; employment training, ages 18+ | MIND disability directory (mind.org.my)                     | 2 Dec 2026   | To add (form sent: E19) |
| JKM Kuching (divisional office) | 082-507111; Aras 8, Kompleks Islam Sarawak, Lorong P. Ramlee 5, 93400 Kuching | JKM Sarawak website, page 94; Google Maps listing has the same phone | 23 Dec 2026 | To add |
| JKM Sarawak, Kuching              | Helpline Kebajikan 082-514141 (24 hours); Wisma Kebajikan, Off Jalan Siol Kanan, 93050 Kuching               | Sarawak Tribune (helpline); MIND directory (address)        | 8 Dec 2026   | To add                  |
| PIBAKAT (YAS), Kuching            | pibakat@gmail.com (being confirmed)                                                                          | MIND disability directory                                   | 2 Dec 2026   | To add (form sent: E19) |

## Checked and not listed

| Place                        | Why not listed                                                                    | Evidence |
| ---------------------------- | --------------------------------------------------------------------------------- | -------- |
| Sibu Autistic Association    | No job coaching and no places for adults aged 19 to 35                            | E17      |
| Kuching Autistic Association | In-house sheltered work only, no outside placement; new places for young children | E16      |

## Fixed guide content

- 4 questions to ask a job coach: based on the job coach role in R04 p.11.
- Preparation checklist: R04 p.7 and the JKM Job Coach Service requirement for an OKU card.

## How to change data

- **Before going online**: edit `server/src/data/seed.json`, then run `npm run reset-db -w server`.
- **With the admin API** (US8): `PATCH /api/admin/places/:id` with the admin token. The date updates itself.
