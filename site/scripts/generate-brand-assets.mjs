// Regenerates the Revido brand images in src/app (favicon, Apple touch icon, social share card)
// from the official Revido "R" mark. Run: pnpm exec node scripts/generate-brand-assets.mjs
// Uses the Chromium that Playwright already installs for the e2e tests and the site's own Inter font.
import {readFileSync, writeFileSync, copyFileSync} from 'node:fs';
import {chromium} from '@playwright/test';

const app = new URL('../src/app/', import.meta.url);
const font = readFileSync(new URL('../public/fonts/InterVariable.woff2', import.meta.url)).toString('base64');
// Official mark from revido.co: a disc with an "R" cut out in the page colour.
const MARK_PATH = readFileSync(new URL('../src/features/brand/revido-mark.tsx', import.meta.url), 'utf8').match(/'(M848[^']+)'/)[1];
const INK = '#161616';
const PAPER = '#ffffff';

const mark = (size, disc, letter) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 1600 1600" fill="none"><circle cx="800" cy="800" r="800" fill="${disc}"/><path d="${MARK_PATH}" fill="${letter}" transform="translate(-48, 0)"/></svg>`;

// Favicon: the exact icon Revido publishes (dark disc, white R).
writeFileSync(new URL('icon.svg', app), `<svg width="32" height="32" viewBox="0 0 1600 1600" fill="none" xmlns="http://www.w3.org/2000/svg">\n  <circle cx="800" cy="800" r="800" fill="${INK}"/>\n  <path d="${MARK_PATH}" fill="white" transform="translate(-48, 0)"/>\n</svg>\n`);

const base = `@font-face{font-family:Inter;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}*{box-sizing:border-box;margin:0}body{font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}`;

const appleIcon = `<style>${base}body{width:180px;height:180px;background:${INK};display:grid;place-items:center}</style>${mark(116, PAPER, INK)}`;

const card = `<style>${base}
body{width:1200px;height:630px;background:${INK};color:${PAPER};position:relative;overflow:hidden}
.top{position:absolute;left:72px;top:64px;display:flex;align-items:center;gap:20px;font-size:40px;font-weight:600;letter-spacing:-.02em}
.top b{color:#8f8f8f;font-weight:500}
h1{position:absolute;left:72px;top:190px;width:980px;font-size:84px;line-height:1.06;letter-spacing:-.045em;font-weight:700}
h1 span{color:#8f8f8f;font-weight:500}
p{position:absolute;left:72px;top:446px;font-size:32px;color:#a8a8a8;letter-spacing:-.01em}
.foot{position:absolute;left:72px;right:72px;bottom:56px;display:flex;justify-content:space-between;align-items:center;font-size:28px;color:#8f8f8f}
.pill{border:2px solid #3a3a3a;border-radius:999px;padding:10px 24px;color:#d4d4d4;font-family:ui-monospace,Menlo,monospace;font-size:24px}
</style>
<div class="top">${mark(72, PAPER, INK)}<span>Revido <b>Kit</b></span></div>
<h1>Build something beautiful with <span>real React components.</span></h1>
<p>Free React components and an AI page composer.</p>
<div class="foot"><span>kit.revido.co</span><span class="pill">npm i @revido-llc/kit</span></div>`;

const browser = await chromium.launch();
async function shot(html, width, height, file) {
  const page = await browser.newPage({viewport: {width, height}, deviceScaleFactor: 1});
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: new URL(file, app).pathname, clip: {x: 0, y: 0, width, height}});
  await page.close();
}
await shot(appleIcon, 180, 180, 'apple-icon.png');
await shot(card, 1200, 630, 'opengraph-image.png');
await browser.close();
copyFileSync(new URL('opengraph-image.png', app), new URL('twitter-image.png', app));
const alt = 'Revido Kit: build something beautiful with real React components. kit.revido.co';
writeFileSync(new URL('opengraph-image.alt.txt', app), alt + '\n');
writeFileSync(new URL('twitter-image.alt.txt', app), alt + '\n');
console.log('Brand assets written to src/app');
