// Renders the app icon (an SVG drawn here) to the PNG sizes the manifest and Android need.
// Run: node tools/make-icons.mjs   (uses the Playwright Chromium on this machine)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const svg = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#12305a"/>
  <g transform="translate(${pad} ${pad}) scale(${(512 - 2 * pad) / 512})">
    <rect x="96" y="120" width="320" height="300" rx="28" fill="#ffffff"/>
    <rect x="96" y="120" width="320" height="64" rx="28" fill="#c8102e"/>
    <rect x="96" y="156" width="320" height="28" fill="#c8102e"/>
    <path d="M170 300 l52 52 l120 -120" fill="none" stroke="#12305a" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>`;

const { chromium } = createRequire(import.meta.url)('playwright');
const out = new URL('../public/icons/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, pad] of [['icon-192.png', 192, 0], ['icon-512.png', 512, 0], ['icon-maskable-512.png', 512, 60], ['apple-touch-icon.png', 180, 0]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>html,body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg(pad)}`);
  await page.screenshot({ path: out + name });
}
await browser.close();
console.log('icons written to', out);
