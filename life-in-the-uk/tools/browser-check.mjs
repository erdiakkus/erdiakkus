// End-to-end check in Chromium against the production build (npm run build first).
// Plays a practice round, a full mock test and flashcards, fails on any console error,
// and saves phone screenshots to tests/screenshots/.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = new URL('../dist/', import.meta.url).pathname;
const shots = new URL('../tests/screenshots/', import.meta.url).pathname;
await mkdir(shots, { recursive: true });

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try {
    const body = await readFile(join(root, path.endsWith('/') ? path + 'index.html' : path));
    res.writeHead(200, { 'content-type': types[extname(path)] || 'text/html' }).end(body);
  } catch { res.writeHead(404).end(); }
}).listen(0);
const url = `http://localhost:${server.address().port}/`;

const browser = await chromium.launch();
const errors = [];
let n = 0;

async function run(scheme) {
  const ctx = await browser.newContext({ ...devices['Pixel 7'], colorScheme: scheme });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('dialog', (d) => { errors.push('native dialog used: ' + d.message()); d.dismiss(); });
  const shot = async (name) => page.screenshot({ path: `${shots}${scheme}-${String(++n).padStart(2, '0')}-${name}.png` });
  const answer = async () => {
    const hint = await page.locator('.qhint').innerText();
    const picks = /TWO/.test(hint) ? [0, 1] : [0];
    for (const i of picks) await page.locator('.option').nth(i).click();
  };

  await page.goto(url);
  await page.getByRole('heading', { name: 'Test practice' }).waitFor();
  await shot('home-empty');

  // Practice: chapter 3, 10 questions with feedback.
  await page.getByRole('button', { name: 'Practise', exact: true }).click();
  await page.getByRole('radio', { name: '10 questions' }).click();
  await shot('practice');
  await page.getByRole('button', { name: /A long and illustrious history/ }).click();
  for (let i = 0; i < 10; i++) {
    await answer();
    await page.getByRole('button', { name: 'Check answer' }).click();
    await page.locator('.feedback').waitFor();
    if (i === 0) await shot('practice-feedback');
    await page.getByRole('button', { name: i === 9 ? 'See result' : 'Next question' }).click();
  }
  await page.getByText('Wrong answers are saved').waitFor();
  await shot('practice-done');
  await page.getByRole('button', { name: 'Home' , exact: true }).first().click();

  // Updates since 2013: answer one question and check the handbook note appears when relevant.
  await page.getByRole('button', { name: 'Practise', exact: true }).click();
  await page.getByRole('button', { name: /What has changed since 2013/ }).click();
  for (let i = 0; i < 8; i++) {
    const updated = await page.locator('.badge').count();
    await answer();
    await page.getByRole('button', { name: 'Check answer' }).click();
    if (updated) {
      await page.locator('.hb').waitFor();
      await shot('updated-question');
      break;
    }
    await page.getByRole('button', { name: 'Next question' }).click();
  }
  await page.getByRole('button', { name: 'Back' }).click();

  // Three mock tests so readiness appears.
  for (let m = 0; m < 3; m++) {
    await page.getByRole('button', { name: 'Mock test', exact: true }).click();
    if (m === 0) await shot('mock-intro');
    await page.getByRole('button', { name: 'Start the test' }).click();
    for (let i = 0; i < 24; i++) {
      await answer();
      if (m === 0 && i === 0) await shot('mock-question');
      if (m === 0 && i === 5) { await page.getByRole('button', { name: /answered/ }).click(); await shot('mock-grid'); await page.getByRole('button', { name: /answered/ }).click(); }
      await page.getByRole('button', { name: i === 23 ? 'Submit' : 'Next', exact: true }).click();
    }
    if (m === 0) await shot('mock-confirm');
    await page.getByRole('alertdialog').getByRole('button', { name: 'Submit' }).click();
    await page.getByRole('heading', { name: /Pass|Not passed/ }).waitFor();
    if (m === 0) await shot('mock-results');
    await page.locator('button.secondary', { hasText: 'Home' }).click();
  }
  await page.locator('.ready-row').waitFor();
  await shot('home-readiness');

  // Flashcards.
  await page.getByRole('button', { name: /Flashcards/ }).click();
  await page.locator('.flash').click();
  await page.locator('.flash-answer').waitFor();
  await shot('flashcard');
  await page.getByRole('button', { name: 'Knew it' }).click();
  await page.getByRole('button', { name: 'Back' }).click();

  await page.getByRole('button', { name: 'Progress', exact: true }).click();
  await page.getByRole('heading', { name: 'Mock tests' }).waitFor();
  await shot('progress');

  // Data survives a reload.
  await page.reload();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('lituk_v1')).mocks.length);
  if (stored !== 3) errors.push(`expected 3 stored mocks, got ${stored}`);
  await ctx.close();
}

try {
  await run('light');
  n = 0;
  await run('dark');
} finally {
  await browser.close();
  server.close();
}
if (errors.length) { console.error('Browser errors:\n' + errors.join('\n')); process.exit(1); }
console.log('Browser check passed; screenshots in tests/screenshots/');
