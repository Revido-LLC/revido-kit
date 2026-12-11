// Regenerates the Revido brand images from the official Revido "R" mark: in src/app the SVG icon,
// favicon.ico, Apple touch icon and social share card; in public the web app manifest icons
// (192, 512 and maskable 512). Run: pnpm exec node scripts/generate-brand-assets.mjs
// Uses the Chromium installed for the e2e tests and the same fonts as the site.
import {readFileSync, writeFileSync, copyFileSync} from 'node:fs';
import {chromium} from '@playwright/test';

const app = new URL('../src/app/', import.meta.url);
const font = readFileSync(new URL('../public/fonts/InterVariable.woff2', import.meta.url)).toString('base64');
const displayFont = readFileSync(new URL('../src/features/home/fonts/bricolage-grotesque-latin.woff2', import.meta.url)).toString('base64');
// Official mark from revido.co: a disc with an "R" cut out in the page colour.
const MARK_PATH = readFileSync(new URL('../src/features/brand/revido-mark.tsx', import.meta.url), 'utf8').match(/'(M848[^']+)'/)[1];
const INK = '#121212';
const PAPER = '#f2f3fa';
const BLUE = '#3447cf';

const mark = (size, disc, letter) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 1600 1600" fill="none"><circle cx="800" cy="800" r="800" fill="${disc}"/><path d="${MARK_PATH}" fill="${letter}" transform="translate(-48, 0)"/></svg>`;

writeFileSync(new URL('icon.svg', app), `<svg width="32" height="32" viewBox="0 0 1600 1600" fill="none" xmlns="http://www.w3.org/2000/svg">\n  <circle cx="800" cy="800" r="800" fill="${BLUE}"/>\n  <path d="${MARK_PATH}" fill="white" transform="translate(-48, 0)"/>\n</svg>\n`);

const base = `@font-face{font-family:Inter;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}*{box-sizing:border-box;margin:0}body{font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}`;

// Full-bleed icons: the disc is drawn in the same blue as the square, so only the white R shows.
// iOS rounds the corners itself. The maskable icon shrinks the mark so the R stays inside the
// central circle (radius 40% of the canvas) that every Android launcher mask keeps.
const fullBleed = (size, scale) => `<style>${base}body{width:${size}px;height:${size}px;background:${BLUE};display:grid;place-items:center}svg{display:block}</style>${mark(Math.round(size * scale), BLUE, 'white')}`;
const appleIcon = fullBleed(180, 1);
const maskableIcon = fullBleed(512, 0.84);
const discIcon = (size) => `<style>${base}body{width:${size}px;height:${size}px;background:transparent}svg{display:block}</style>${mark(size, BLUE, 'white')}`;

const card = `<style>${base}
@font-face{font-family:Bricolage;src:url(data:font/woff2;base64,${displayFont}) format('woff2');font-weight:400 800}
body{width:1200px;height:630px;display:grid;grid-template-columns:minmax(0,1fr) 356px;background:${PAPER};color:${INK}}
main{display:grid;align-content:space-between;padding:58px 0 58px 68px}
.top{display:flex;align-items:center;gap:16px;font-size:36px;font-weight:640;letter-spacing:-.02em}
.top b{color:#55555e;font-weight:500}
h1{font:760 114px/.87 Bricolage,Inter,sans-serif;letter-spacing:-.062em}
h1 span{color:${BLUE}}
p{font-size:29px;color:#42424b;letter-spacing:-.01em}
.grid{display:grid;grid-template-rows:auto auto 1fr;gap:14px;margin:48px 48px 48px 0;padding:20px;border-radius:18px;border:1px solid #aab6e0;background-color:#a8b8e2;background-image:linear-gradient(#6579ac33 1px,transparent 1px),linear-gradient(90deg,#6579ac33 1px,transparent 1px);background-size:25px 25px}
.ask{justify-self:end;max-width:270px;padding:11px 14px;border-radius:14px 14px 4px 14px;background:${BLUE};color:#fff;font-size:16px;font-weight:550;line-height:1.3}
.page{display:grid;align-content:start;gap:10px;padding:16px;border-radius:12px;background:#fff;box-shadow:0 1px 2px #1b245a1f,0 8px 24px #1b245a24}
.page h2{font-size:19px;font-weight:700;letter-spacing:-.02em}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.tile{padding:10px 11px;border:1px solid #e3e6f2;border-radius:9px}
.tile small{display:block;font-size:12px;color:#5b5f6e;font-weight:550}
.tile strong{display:block;margin-top:3px;font-size:22px;font-weight:720;letter-spacing:-.03em}
.rows{display:grid;border:1px solid #e3e6f2;border-radius:9px;overflow:hidden}
.row{display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:center;padding:8px 11px;font-size:13px;font-weight:550}
.row+.row{border-top:1px solid #e3e6f2}
.row.head{background:#f5f6fb;color:#5b5f6e;font-size:11.5px;font-weight:650;text-transform:uppercase;letter-spacing:.04em}
.row em{font-style:normal;padding:2px 7px;border-radius:99px;font-size:11.5px;font-weight:650}
.due{background:#fdecea;color:#a8321f}.paid{background:#e7f5ec;color:#1d6b3a}.sent{background:#e9ecfb;color:#2c3ba8}
.url{align-self:end;justify-self:start;padding:10px 13px;border-radius:8px;background:${PAPER};font-size:17px;font-weight:600}
</style>
<main><div class="top">${mark(52, BLUE, PAPER)}<span>Revido <b>Kit</b></span></div>
<h1>Make it look<br><span>like you.</span></h1>
<p>React components, themes, and a builder you can chat with.</p></main>
<div class="grid">
<div class="ask">A billing overview with outstanding invoices</div>
<div class="page"><h2>Billing</h2>
<div class="tiles"><div class="tile"><small>Outstanding</small><strong>$14,250</strong></div><div class="tile"><small>Collected</small><strong>82%</strong></div></div>
<div class="rows"><div class="row head"><span>Invoice</span><span>Amount</span><span>Status</span></div>
<div class="row"><span>INV-9021</span><span>$4,500</span><em class="due">Overdue</em></div>
<div class="row"><span>INV-9025</span><span>$2,100</span><em class="sent">Sent</em></div>
<div class="row"><span>INV-9040</span><span>$7,650</span><em class="paid">Paid</em></div>
<div class="row"><span>INV-9047</span><span>$1,340</span><em class="sent">Sent</em></div></div></div>
<span class="url">kit.revido.co</span></div>`;

const browser = await chromium.launch();
async function shot(html, width, height, file, {dir = app, transparent = false} = {}) {
  const page = await browser.newPage({viewport: {width, height}, deviceScaleFactor: 1});
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: new URL(file, dir).pathname, clip: {x: 0, y: 0, width, height}, omitBackground: transparent});
  await page.close();
}
await shot(appleIcon, 180, 180, 'apple-icon.png');
// Web app manifest icons (src/app/manifest.ts): the disc on transparency, and a full-bleed maskable one.
const publicDir = new URL('../public/', import.meta.url);
for (const size of [192, 512]) await shot(discIcon(size), size, size, `icon-${size}.png`, {dir: publicDir, transparent: true});
await shot(maskableIcon, 512, 512, 'icon-maskable-512.png', {dir: publicDir});
// favicon.ico for clients that ask for that exact path (Bing, feed readers, many crawlers) instead of reading <link rel=icon>.
// An ICO file can hold PNG images directly: a 6-byte header, a 16-byte entry per image, then the PNG bytes.
const iconSizes = [16, 32, 48];
const pngs = [];
for (const size of iconSizes) {
  const page = await browser.newPage({viewport: {width: size, height: size}, deviceScaleFactor: 1});
  await page.setContent(`<style>${base}body{width:${size}px;height:${size}px;background:transparent}</style>${mark(size, BLUE, 'white')}`);
  pngs.push(await page.screenshot({clip: {x: 0, y: 0, width: size, height: size}, omitBackground: true}));
  await page.close();
}
const header = Buffer.alloc(6 + 16 * pngs.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(pngs.length, 4);
let offset = header.length;
pngs.forEach((png, index) => {
  const entry = 6 + 16 * index;
  header.writeUInt8(iconSizes[index] % 256, entry);
  header.writeUInt8(iconSizes[index] % 256, entry + 1);
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(png.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += png.length;
});
writeFileSync(new URL('favicon.ico', app), Buffer.concat([header, ...pngs]));
await shot(card, 1200, 630, 'opengraph-image.png');
await browser.close();
copyFileSync(new URL('opengraph-image.png', app), new URL('twitter-image.png', app));
const alt = 'Revido Kit. Make it look like you. React components, themes, and a builder you can chat with. Beside it, a chat prompt asks for a billing overview and the page the builder made: totals and an invoice table. kit.revido.co';
writeFileSync(new URL('opengraph-image.alt.txt', app), alt + '\n');
writeFileSync(new URL('twitter-image.alt.txt', app), alt + '\n');
console.log('Brand assets written to src/app');
