// Regenerates the Revido brand images in src/app (SVG icon, favicon.ico, Apple touch icon, social share card)
// from the official Revido "R" mark. Run: pnpm exec node scripts/generate-brand-assets.mjs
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

const appleIcon = `<style>${base}body{width:180px;height:180px;background:${PAPER};display:grid;place-items:center}</style>${mark(116, BLUE, PAPER)}`;

const card = `<style>${base}
@font-face{font-family:Bricolage;src:url(data:font/woff2;base64,${displayFont}) format('woff2');font-weight:400 800}
body{width:1200px;height:630px;display:grid;grid-template-columns:minmax(0,1fr) 310px;background:${PAPER};color:${INK}}
main{display:grid;align-content:space-between;padding:58px 0 58px 68px}
.top{display:flex;align-items:center;gap:16px;font-size:36px;font-weight:640;letter-spacing:-.02em}
.top b{color:#55555e;font-weight:500}
h1{font:760 114px/.87 Bricolage,Inter,sans-serif;letter-spacing:-.062em}
h1 span{color:${BLUE}}
p{font-size:29px;color:#42424b;letter-spacing:-.01em}
.grid{display:grid;align-content:end;margin:58px 58px 58px 0;padding:22px;border-radius:18px;border:1px solid #aab6e0;background-color:#a8b8e2;background-image:linear-gradient(#6579ac33 1px,transparent 1px),linear-gradient(90deg,#6579ac33 1px,transparent 1px);background-size:25px 25px}
.grid span{padding:12px 14px;border-radius:8px;background:${PAPER};font-size:18px;font-weight:600}
</style>
<main><div class="top">${mark(52, BLUE, PAPER)}<span>Revido <b>Kit</b></span></div>
<h1>Make it look<br><span>like you.</span></h1>
<p>React components, themes, and a builder you can chat with.</p></main>
<div class="grid"><span>kit.revido.co</span></div>`;

const browser = await chromium.launch();
async function shot(html, width, height, file) {
  const page = await browser.newPage({viewport: {width, height}, deviceScaleFactor: 1});
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: new URL(file, app).pathname, clip: {x: 0, y: 0, width, height}});
  await page.close();
}
await shot(appleIcon, 180, 180, 'apple-icon.png');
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
const alt = 'Revido Kit. Make it look like you. React components, themes, and a builder you can chat with. kit.revido.co';
writeFileSync(new URL('opengraph-image.alt.txt', app), alt + '\n');
writeFileSync(new URL('twitter-image.alt.txt', app), alt + '\n');
console.log('Brand assets written to src/app');
