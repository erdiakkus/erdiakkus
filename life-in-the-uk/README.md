# Life in the UK — test practice

A practice app for the Life in the UK test: full mock exams (24 questions, 45 minutes, pass at 18), practice by handbook chapter with explanations, a mistakes review, flashcards and a readiness score. Free, offline, no ads, no account; progress stays on the device.

Built with React and Vite. Runs in any browser and can be added to the home screen (PWA).

| Home | Mock test | Practice | Updated since 2013 | Results |
| --- | --- | --- | --- | --- |
| ![](docs/screenshots/light-home.png) | ![](docs/screenshots/light-mock-question.png) | ![](docs/screenshots/light-practice-feedback.png) | ![](docs/screenshots/light-updated-question.png) | ![](docs/screenshots/dark-mock-results.png) |

## What it does

- **Mock test** — 24 questions from all five chapters (2/1/8/7/6), 45-minute timer, flag and jump between questions, answers only at the end, review by chapter and question.
- **Practise** — by chapter or all, 10/20/40 questions, instant right/wrong with an explanation.
- **Review mistakes** — every question whose last answer was wrong, until you get it right.
- **Quick 10** and **Flashcards** — short sessions, weakest questions first.
- **What has changed since 2013** — current facts that differ from the handbook, each with the handbook's answer.
- **Progress** — per-chapter mastery, mock history, readiness (after three mocks), backup file export/import, light/dark theme.

Questions are picked by weight: unseen first, then last answered wrong, then not seen for a while.

## Question bank

483 original questions in `src/data/q-*.js`, written from the facts of the official handbook *Life in the United Kingdom: A Guide for New Residents* (3rd edition, still the basis of the test in 2026). They are not copied from the real test or from other apps. All four question shapes of the real test are used: one of four, true/false, two of four, and "which statement is correct".

The handbook dates from 2013. `src/data/q-updates.js` adds 51 questions on what is true today: King Charles III, Brexit, Prime Ministers since 2016, the Senedd (96 members from 2026), the Northern Ireland Assembly (90), votes at 16 in Scotland and Wales, voter ID, jury ages, small claims, the IOPC, TV licences, the National Lottery, banknotes, the 2021 census and more. Where today's answer differs from the handbook, the question carries an "Updated since the 2013 handbook" badge and the explanation also gives the handbook's answer, because the official test is based on the handbook. Practise them together under "What has changed since 2013". Tests keep time-sensitive topics out of the handbook files and require a handbook note on every updated answer.

To add a question, append to the right chapter file with `S`, `T`, `M` or `C` (see the top of `q-values-uk.js`); the correct answer goes first and the app shuffles. `npm test` checks every question's shape.

How the app was scoped against existing apps: `docs/recon.md`.

## Development

```bash
npm install
npm run dev            # http://localhost:5173
npm test               # unit and data tests (vitest)
npm run build          # production build in dist/
npm run check:browser  # end-to-end run in Chromium (needs Playwright), screenshots in tests/screenshots/
```

## Web

Published with GitHub Pages by `.github/workflows/life-in-the-uk-pages.yml`: every push runs the tests and builds; a push to `main` also deploys. One-time setting: repository Settings > Pages > Source: **GitHub Actions**. Open the site on a phone and use "Add to Home Screen" to install it; it works offline after the first visit.

Release: bump `VERSION` in `public/sw.js` so installed copies update.

## Türkçe özet

Life in the UK sınavına hazırlık uygulaması: gerçek sınav formatında deneme sınavı (24 soru, 45 dakika, 18 doğru ile geçer), bölüm bölüm alıştırma ve açıklamalar, yanlışları tekrar, kartlar ve hazır olma puanı. Ücretsiz, reklamsız, internetsiz çalışır; veriler sadece telefonda kalır. Web'de açılır, telefonda "Ana ekrana ekle" ile uygulama gibi kurulur. 2013 el kitabından bu yana değişen bilgiler (Kral III. Charles, Brexit, Senedd, seçmen kimliği vb.) ayrıca işaretlenir ve el kitabındaki eski cevap da gösterilir.

Bu uygulama resmi değildir; Home Office ile bağlantısı yoktur. Resmi el kitabını da okuyun.
