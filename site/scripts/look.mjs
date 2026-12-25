// Screenshots of Kit components in any theme, taken from the site's /playground page. For agents and for people who
// want to compare a change without clicking.
//
//   pnpm look button badge                                  the Kit default, light
//   pnpm look tabs --set radius.button=8 --set shadow.card=0 --mode both --compare
//   pnpm look invoice-review --width 390 --examples --out /tmp/shots
//   pnpm look button --url https://kit.revido.co            the released Kit instead of this checkout
//
// Theme values use their createTheme() path. Without --url it uses the site's dev server, and starts one when none is
// running. Prints one line per PNG, then any browser error. Exits 1 when a name or value was not understood
// or a preview did not load.
import {spawn} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {chromium} from '@playwright/test';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const {values, positionals} = parseArgs({
  allowPositionals: true,
  options: {
    set: {type: 'string', multiple: true, default: []},
    mode: {type: 'string', default: 'light'},
    compare: {type: 'boolean', default: false},
    examples: {type: 'boolean', default: false},
    width: {type: 'string', default: '1280'},
    out: {type: 'string', default: resolve(site, '.look')},
    url: {type: 'string'},
  },
});

// pnpm runs this in site/; a relative --out means the folder the command was typed in.
const out = resolve(process.env.INIT_CWD ?? process.cwd(), values.out);
const LOCAL = 'http://localhost:3187';
const answers = async url => fetch(url).then(response => response.ok, () => false);

/** The local dev server: the running one, or a new one that stops with this script. */
async function localSite() {
  if (await answers(`${LOCAL}/playground`)) return () => {};
  const server = spawn('pnpm', ['exec', 'next', 'dev', '--port', '3187'], {cwd: site, env: {...process.env, STUDIO_PROXY: 'off'}, stdio: 'ignore', detached: true});
  const stop = () => { try { process.kill(-server.pid); } catch { /* It already stopped. */ } };
  for (const deadline = Date.now() + 120_000; Date.now() < deadline;) {
    if (await answers(`${LOCAL}/playground`)) return stop;
    await new Promise(done => setTimeout(done, 500));
  }
  stop();
  throw new Error('The site did not start within two minutes. Run `pnpm --filter @revido-kit/site dev` to see why.');
}

const stop = values.url ? () => {} : await localSite();
const browser = await chromium.launch();
let failed = false;
try {
  const params = [
    ...(positionals.length > 0 ? [`show=${positionals.join(',')}`] : []),
    ...values.set.map(entry => entry.replace('=#', '=')),
    `mode=${values.mode}`, `compare=${values.compare ? 1 : 0}`, `examples=${values.examples ? 1 : 0}`, 'bare=1',
  ];
  const address = `${(values.url ?? LOCAL).replace(/\/$/, '')}/playground?${params.join('&')}`;
  const page = await browser.newPage({viewport: {width: Number(values.width), height: 900}, reducedMotion: 'reduce'});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    // The page builder's /api runs on another server, so a local site answers 404 there.
    if (message.type() === 'error' && !message.location().url.startsWith(`${LOCAL}/api/`)) errors.push(`${message.text()} ${message.location().url}`);
  });
  await page.goto(address);
  await page.locator('[data-playground][data-ready=true]').waitFor({timeout: 120_000}).catch(async () => {
    const waiting = await page.locator('[data-specimen][data-loading]').evaluateAll(all => all.map(specimen => specimen.dataset.specimen));
    failed = true;
    console.error(`Still loading after two minutes: ${waiting.join(', ') || 'the page itself'}. The pictures show it as it is.`);
  });
  await page.evaluate(() => document.fonts.ready);
  const ignored = await page.locator('[data-ignored]').allTextContents();
  if (ignored.length > 0) {
    failed = true;
    console.error(`Not understood: ${ignored.join(', ')}`);
  }
  mkdirSync(out, {recursive: true});
  console.log(address);
  for (const specimen of await page.locator('[data-specimen]').all()) {
    const path = resolve(out, `${await specimen.getAttribute('data-specimen')}.png`);
    await specimen.screenshot({path});
    const problem = await specimen.locator('[data-problem]').allTextContents();
    console.log(problem.length > 0 ? `${path}  (${problem.join(' ')})` : path);
  }
  for (const error of new Set(errors)) console.error(`Browser error: ${error.slice(0, 400)}`);
} finally {
  await browser.close();
  stop();
}
if (failed) process.exitCode = 1;
