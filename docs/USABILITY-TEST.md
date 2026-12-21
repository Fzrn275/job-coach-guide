# Usability test script (T04)

Written on 21 Dec 2026. The pass mark (T03) was set on 13 Dec 2026, before any testing.

## Set-up

| Item              | Detail                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------- |
| Who               | At least 5 parents or carers of autistic young adults in Sarawak                                              |
| How we reach them | MCC (Sibu), PIBAKAT (Kuching) and MARF staff forward the link; each team member also brings at least 1 tester |
| How they test     | On their own phone, on their own, with no one watching (remote, unmoderated)                                  |
| Link              | https://job-coach-guide.vercel.app                                                                            |
| When              | 21 to 26 Dec 2026 (Christmas week, so the groups get until Saturday 26 Dec to share the link)                 |
| Before testing    | Clear the practice data (see [DEPLOYMENT.md](DEPLOYMENT.md))                                                  |

## Consent and privacy

- The message tells people what the test is, that it takes about 3 minutes, and that they can stop at any time.
- The app never asks for names, phone numbers or emails. A note on every page says what is saved: the time to reach the contacts page and the answer to "Was this guide helpful?".
- We never ask testers to send us screenshots that show their family's details.

## The task

> Find the job coach contact for your town and your child's support level.

## Message testers receive (English and Malay)

```
Hi! A group of UTS students made a free guide to help families find job coaching for autistic young
adults in Sarawak. Could you try it on your phone? It takes about 3 minutes.

1. Open: https://job-coach-guide.vercel.app
2. Choose your town and your child's support level, then follow the steps until you see the contacts.
3. At the end, answer "Was this guide helpful?".

It does not ask for your name or phone number. Please go through it in one go. Thank you!

Hai! Sekumpulan pelajar UTS telah membuat panduan percuma untuk membantu keluarga mencari job coach
bagi dewasa muda autistik di Sarawak. Boleh cuba di telefon anda? Ia mengambil masa kira-kira 3 minit.

1. Buka: https://job-coach-guide.vercel.app
2. Pilih bandar anda dan tahap sokongan anak anda, kemudian ikut langkah sehingga anda nampak nombor
   untuk dihubungi.
3. Di akhir, jawab "Adakah panduan ini membantu?".

Ia tidak meminta nama atau nombor telefon anda. Sila cuba sekali gus dari mula hingga akhir. Terima kasih!
```

## Pass mark (set 13 Dec 2026)

1. At least 4 out of 5 testers reach the contacts page in 3 minutes or less (timed by the app).
2. At least 4 out of 5 testers answer "Yes" to "Was this guide helpful?".
3. Any problem mentioned by 2 or more testers is fixed in Sprint 2 and written in the change log.

## Reading the results

Use the SQL in [DEPLOYMENT.md](DEPLOYMENT.md). Count only finished visits and answers given after the practice data was cleared. A visit that was opened but never reached the contacts page counts as "not finished".
