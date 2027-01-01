// Regenerates the Revido brand images from the official Revido "R" mark: in src/app the SVG icon,
// favicon.ico and Apple touch icon; in public the web app manifest icons
// (192, 512 and maskable 512). Run: pnpm exec node scripts/generate-brand-assets.mjs
// Uses the Chromium installed for the e2e tests and the same fonts as the site. The share card of the home page comes
// from src/features/seo/share-card/cards.ts.
import {readFileSync, writeFileSync} from 'node:fs';
import {chromium} from '@playwright/test';

const app = new URL('../src/app/', import.meta.url);
const font = readFileSync(new URL('../public/fonts/InterVariable.woff2', import.meta.url)).toString('base64');
// Official mark from revido.co: a disc with an "R" cut out in the page colour.
const MARK_PATH = readFileSync(new URL('../src/features/brand/revido-mark.tsx', import.meta.url), 'utf8').match(/'(M848[^']+)'/)[1];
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
await browser.close();
const alt = 'Revido Kit. Make it look like you. React components, themes, and a builder you can chat with. Beside it, a chat prompt asks for a billing overview and the page the builder made: totals and an invoice table. kit.revido.co';
writeFileSync(new URL('opengraph-image.alt.txt', app), alt + '\n');
writeFileSync(new URL('twitter-image.alt.txt', app), alt + '\n');
console.log('Brand assets written to src/app');
