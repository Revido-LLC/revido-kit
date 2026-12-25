// Screenshots of Kit components in any theme, taken from the site's /playground page. For agents and for people who
// want to compare a change without clicking.
//
//   pnpm look button badge                                  the Kit default, light
//   pnpm look tabs --set radius.button=8 --set shadow.card=0 --mode both --compare
//   pnpm look invoice-review --width 390 --examples --out /tmp/shots
//   pnpm look inbox --screen --width 1440                 one screen that fills the window, like the real app
//   pnpm look button --url https://kit.revido.co            the released Kit instead of this checkout
//
// Theme values use their createTheme() path. Without --url it uses this checkout's dev server, and starts one when none
// is running. Prints one line per PNG, then any browser error. Exits 1 when a name or value was not understood, a
// preview did not load or draw, or the page threw an error.
import {spawn} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {createServer} from 'node:net';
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
    screen: {type: 'boolean', default: false},
    width: {type: 'string', default: '1280'},
    out: {type: 'string', default: resolve(site, '.look')},
    url: {type: 'string'},
  },
});

// pnpm runs this in site/; a relative --out means the folder the command was typed in.
const out = resolve(process.env.INIT_CWD ?? process.cwd(), values.out);
const PORT = 3187;
const freePort = () => new Promise((done, fail) => {
  const probe = createServer().once('error', fail).listen(0, () => {
    const {port} = probe.address();
    probe.close(() => done(port));
  });
});
/** Whether this checkout's own dev server answers there: another worktree would show other code. */
const isOurs = origin => fetch(`${origin}/playground`).then(async response => response.ok && (await response.text()).includes(`data-checkout="${site}"`), () => false);

/** Where this checkout is served: by the running dev server, or by a new one that stops with this script. */
async function localSite() {
  const usual = `http://localhost:${PORT}`;
  if (await isOurs(usual)) return usual;
  const port = await freePort();
  const server = spawn('pnpm', ['exec', 'next', 'dev', '--port', String(port)], {cwd: site, env: {...process.env, STUDIO_PROXY: 'off'}, stdio: ['ignore', 'pipe', 'pipe'], detached: true});
  let output = '';
  for (const stream of [server.stdout, server.stderr]) stream.on('data', chunk => { output = (output + chunk).slice(-2000); });
  // Its own process group, so the server's children stop too, however this script ends.
  process.on('exit', () => { try { process.kill(-server.pid); } catch { /* It already stopped. */ } });
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => process.exit(1));
  const origin = `http://localhost:${port}`;
  for (const deadline = Date.now() + 120_000; Date.now() < deadline && server.exitCode === null;) {
    if (await isOurs(origin)) return origin;
    await new Promise(done => setTimeout(done, 500));
  }
  throw new Error(`The site's dev server did not start. If one already runs on another port, pass it as --url.\n${output}`);
}

const origin = (values.url ?? await localSite()).replace(/\/$/, '');
let failed = false;
const browser = await chromium.launch();
try {
  const params = [
    ...(positionals.length > 0 ? [`show=${positionals.join(',')}`] : []),
    ...values.set.map(entry => entry.replace('=#', '=')),
    `mode=${values.mode}`, `compare=${values.compare ? 1 : 0}`, `examples=${values.examples ? 1 : 0}`, values.screen ? 'screen=1' : 'bare=1',
  ];
  const address = `${origin}/playground?${params.join('&')}`;
  const page = await browser.newPage({viewport: {width: Number(values.width), height: 900}, reducedMotion: 'reduce'});
  const errors = [];
  page.on('pageerror', error => {
    failed = true;
    errors.push(error.message);
  });
  page.on('console', message => {
    // The page builder's /api runs on another server, so a local site answers 404 there.
    if (message.type() === 'error' && (values.url || !message.location().url.startsWith(`${origin}/api/`))) errors.push(`${message.text()} ${message.location().url}`);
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
    if (problem.length > 0) failed = true;
    console.log(problem.length > 0 ? `${path}  (${problem.join(' ')})` : path);
  }
  for (const error of new Set(errors)) console.error(`Browser error: ${error.slice(0, 400)}`);
} finally {
  await browser.close();
}
// Ends the script even while a server it started is still running; that stops with it.
process.exit(failed ? 1 : 0);
