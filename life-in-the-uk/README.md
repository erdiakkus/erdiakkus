# Life in the UK — test practice

A practice app for the Life in the UK test: full mock exams (24 questions, 45 minutes, pass at 18), practice by handbook chapter with explanations, a mistakes review, flashcards and a readiness score. Free, offline, no ads, no account; progress stays on the device.

Built with React and Vite. Runs in the browser (installable PWA) and as an Android app through Capacitor.

| Home | Mock test | Practice | Results |
| --- | --- | --- | --- |
| ![](docs/screenshots/light-09-home-readiness.png) | ![](docs/screenshots/light-06-mock-question.png) | ![](docs/screenshots/light-03-practice-feedback.png) | ![](docs/screenshots/dark-08-mock-results.png) |

## What it does

- **Mock test** — 24 questions from all five chapters (2/1/8/7/6), 45-minute timer, flag and jump between questions, answers only at the end, review by chapter and question.
- **Practise** — by chapter or all, 10/20/40 questions, instant right/wrong with an explanation.
- **Review mistakes** — every question whose last answer was wrong, until you get it right.
- **Quick 10** and **Flashcards** — short sessions, weakest questions first.
- **Progress** — per-chapter mastery, mock history, readiness (after three mocks), backup file export/import, light/dark theme.

Questions are picked by weight: unseen first, then last answered wrong, then not seen for a while.

## Question bank

432 original questions in `src/data/q-*.js`, written from the facts of the official handbook *Life in the United Kingdom: A Guide for New Residents* (3rd edition, still current in 2026). They are not copied from the real test or from other apps. All four question shapes of the real test are used: one of four, true/false, two of four, and "which statement is correct".

Facts that changed after the handbook was published (current monarch, EU membership, some assembly sizes, jury ages, small-claims limits) are left out on purpose; a test enforces this.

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

## Android APK

Every push that touches this folder runs `.github/workflows/life-in-the-uk-apk.yml`, which tests, builds and attaches **life-in-the-uk-apk** (a debug APK) to the workflow run. Download it from the run's Artifacts, copy it to the phone and open it (allow "install unknown apps" once).

Local build (needs Node 24, JDK 21 and the Android SDK): `npm run android:build`; the APK is at `android/app/build/outputs/apk/debug/app-debug.apk`. `npm run icons` regenerates the web and Android icons.

A Play Store release would need a signed release build (`./gradlew bundleRelease` with your own keystore).

## Türkçe özet

Life in the UK sınavına hazırlık uygulaması: gerçek sınav formatında deneme sınavı (24 soru, 45 dakika, 18 doğru ile geçer), bölüm bölüm alıştırma ve açıklamalar, yanlışları tekrar, kartlar ve hazır olma puanı. Ücretsiz, reklamsız, internetsiz çalışır; veriler sadece telefonda kalır. APK, GitHub Actions'taki son çalıştırmanın "Artifacts" bölümünden indirilir.

Bu uygulama resmi değildir; Home Office ile bağlantısı yoktur. Resmi el kitabını da okuyun.
