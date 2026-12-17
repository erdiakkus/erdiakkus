# Recon: existing Life in the UK test apps

Date: 2026-12-17
Method: public store listings and review aggregators only. The APKs themselves were not downloaded (Google Play is not reachable from the build environment) and no app was installed or decompiled. Nothing here copies another app's questions, text or look; it records which features are common, which are missing and what users complain about.

## The real test (target to simulate)

- 24 questions, 45 minutes, pass mark 18 correct (75%). Fee £50.
- Questions come from the official handbook *Life in the United Kingdom: A Guide for New Residents*, 3rd edition (2013). As of late 2026 no new edition has been published; the Home Office has said it is reviewing the test (May 2025 white paper; contract ends 2027).
- Question shapes: one answer out of four; true or false; "which TWO are correct" (two of four); "which statement is correct" (one of two).

## Apps looked at

| app (store id) | notable features | monetisation / notes |
| --- | --- | --- |
| Official Life in the UK Test, TSO (`uk.co.tso.lituk`) | custom and timed mocks, chapter study, readiness measure | paid; reviewers say price high, difficulty unlike real test |
| Practice: Life in UK Test 2026 (`app.britready`) | 30 numbered tests, random tests favouring unseen questions, retry missed, flashcards, spaced review, readiness score | free start, paid full access; no account, no ads, on-device progress |
| Life in the UK Test 2027 Prep (`com.mcrapps.lifeintheuktest`) | 5 chapters each with quiz, flashcards, readiness score | freemium |
| Life in the UK Test 2026: Prep (`com.ionifydigital.lifeintheuktest`) | 484 spaced-repetition flashcards, timed chapter tests, timeline, glossary, 120 mocks | most content behind premium |
| Life in the UK Test 2026 Prep (`com.two.lifeintheuk`) | flashcards graded Easy/Hard/Again, per-topic progress | freemium |
| Life in the UK Test Prep 2026 (`com.three.lifeintheuk`) | known/unknown flashcards, "Mistakes Bank" | core free |
| iOS: Test Prep 2026 (id6743702124) | 24-question mocks, 45-min exam mode, answers hidden until end | freemium |
| iOS: Test 2026 App (id6756296329) | 1 free mock per day, pass prediction | subscription |

## Common feature set

1. Full mock exam: 24 questions, 45-minute timer, results at the end, pass/fail at 18.
2. Practice by handbook chapter with instant feedback.
3. Mistakes bank: re-ask what you got wrong.
4. Question selection that favours unseen and weak questions.
5. Readiness / pass prediction from recent mocks.
6. Flashcards for dates, people and places.
7. Progress per chapter.

## User complaints (gaps to fix)

- Paywalls, subscriptions, ads, one-mock-per-day limits.
- Faulty or outdated questions; explanations that do not match the question.
- Topic filter returns unrelated questions.
- Paid access that did not work.

## Decisions for this app

- Free, no ads, no account, offline, data stays on the device (backup file export/import).
- Current facts that differ from the 2013 handbook are included, marked, and shown with the handbook's answer.
- Published as a web app (GitHub Pages, installable PWA), not an APK.
- Own question bank written from the handbook's facts, each question tagged with its chapter and carrying a short explanation; a data test checks every question's structure.
- All four question shapes, mixed in mocks in roughly the real proportions.
- Mock mode hides answers until the end; practice mode explains every answer at once.
- Selection weights: unseen first, then wrong, then least recently seen.
- Readiness = share of the last five mocks passed and average score, shown only after three mocks.
- Key-dates flashcards drawn from the same bank (questions tagged `date`).
