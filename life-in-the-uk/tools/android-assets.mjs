// Replaces Capacitor's default launcher icons and splash images in android/ with this app's
// icon, keeping each file's size. Run after `npx cap add android`: node tools/android-assets.mjs
import { createRequire } from 'node:module';
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const res = new URL('../android/app/src/main/res/', import.meta.url).pathname;
if (!existsSync(res)) throw new Error('android/ not found: run npx cap add android first');

const NAVY = '#12305a';
const mark = `<rect x="96" y="120" width="320" height="300" rx="28" fill="#ffffff"/>
  <rect x="96" y="120" width="320" height="64" rx="28" fill="#c8102e"/>
  <rect x="96" y="156" width="320" height="28" fill="#c8102e"/>
  <path d="M170 300 l52 52 l120 -120" fill="none" stroke="${NAVY}" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>`;
// bg: fill the square; scale: share of the square the 512 artwork takes; round: circle mask.
const svg = ({ w, h, bg, scale, round }) => {
  const s = (Math.min(w, h) * scale) / 512;
  const tx = (w - 512 * s) / 2, ty = (h - 512 * s) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${bg ? (round ? `<circle cx="${w / 2}" cy="${h / 2}" r="${w / 2}" fill="${NAVY}"/>` : `<rect width="${w}" height="${h}" fill="${NAVY}"/>`) : ''}
    <g transform="translate(${tx} ${ty}) scale(${s})">${mark}</g></svg>`;
};

const pngSize = (file) => { const b = readFileSync(file); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const jobs = [];
for (const dir of readdirSync(res)) {
  for (const f of readdirSync(join(res, dir))) {
    const file = join(res, dir, f);
    const [w, h] = f.endsWith('.png') ? pngSize(file) : [0, 0];
    if (f === 'ic_launcher.png') jobs.push([file, { w, h, bg: true, scale: 1 }]);
    if (f === 'ic_launcher_round.png') jobs.push([file, { w, h, bg: true, scale: 1, round: true }]);
    // Adaptive icon foreground: keep the artwork inside the 66% safe zone.
    if (f === 'ic_launcher_foreground.png') jobs.push([file, { w, h, bg: false, scale: 0.75 }]);
    if (f === 'splash.png') jobs.push([file, { w, h, bg: true, scale: 0.45 }]);
  }
}

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [file, o] of jobs) {
  await page.setViewportSize({ width: o.w, height: o.h });
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block}</style>${svg(o)}`);
  await page.screenshot({ path: file, omitBackground: true });
}
await browser.close();
writeFileSync(join(res, 'values/ic_launcher_background.xml'),
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${NAVY}</color>\n</resources>\n`);
console.log(`replaced ${jobs.length} images`);
