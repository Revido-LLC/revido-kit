import {createRequire} from 'node:module';
import {expect, test, type Page, type Request} from '@playwright/test';

// The production export: many pages, and the styles people really get.
test.use({contextOptions: {reducedMotion: 'reduce'}});

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const PAGES = ['/', '/components', '/components/button', '/examples', '/examples/projects', '/examples/projects/app', '/colors', '/playground', '/docs', '/build', '/share', '/404'];

interface Violation {id: string; nodes: {target: unknown; html: string}[]}

// Playwright's own `networkidle` is lost for good when a page with a frame loads something after it was idle once.
const traffic = new WeakMap<Page, {open: Set<Request>; last: number}>();
test.beforeEach(({page}) => {
  const state = {open: new Set<Request>(), last: Date.now()};
  traffic.set(page, state);
  const end = (request: Request) => {state.open.delete(request); state.last = Date.now();};
  page.on('request', request => {state.open.add(request); state.last = Date.now();});
  page.on('requestfinished', end);
  page.on('requestfailed', end);
});
/** No request in any frame for half a second. */
const quiet = (page: Page) => expect.poll(() => {
  const {open, last} = traffic.get(page)!;
  return open.size === 0 && Date.now() - last > 500;
}, {timeout: 20_000}).toBe(true);

/** Everything that loads when it comes near is there, and the page is back at its top. */
async function readAll(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) {
      scrollTo(0, y);
      await new Promise(done => setTimeout(done, 60));
    }
    scrollTo(0, 0);
  });
  await quiet(page);
}

/** What axe may find, each for one rule, on one kind of element and one page, because the Kit draws it and not this site. */
const KNOWN: {rule: string; on: string; page: string}[] = [
  // A bar is as high as its number, so a small number is under 24px. The same numbers are in the table of the chart.
  {rule: 'target-size', on: '[data-slot=stacked-bar-chart-target]', page: '/colors'},
  // The Kit's PageBar is a banner, and a whole app has its bar inside the main part.
  {rule: 'landmark-banner-is-top-level', on: 'main [data-slot=page-bar]', page: '/examples/projects/app'},
  // The blank corner of the tables in the Kit's own button examples.
  {rule: 'empty-table-header', on: '[role=table] > [role=row]:first-child > [role=columnheader]:first-child:empty', page: '/components/button'},
];

async function axe(page: Page, path: string) {
  await page.addScriptTag({path: axePath});
  return page.evaluate(async known => {
    const run = (window as unknown as {axe: {run: (context: object, options: object) => Promise<{violations: Violation[]}>}}).axe.run;
    const {violations} = await run(
      document,
      {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']}},
    );
    // A target with more than one step is inside a frame or a shadow root, and nothing there is known.
    const isKnown = (id: string, target: unknown) => Array.isArray(target) && target.length === 1
      && known.some(({rule, on}) => rule === id && document.querySelector(target[0] as string)?.matches(on));
    return violations.flatMap(({id, nodes}) => nodes.filter(({target}) => !isKnown(id, target)).map(({target, html}) => `${id}: ${JSON.stringify(target)} ${html.slice(0, 160)}`));
  }, KNOWN.filter(each => each.page === path));
}

for (const mode of ['light', 'dark'] as const) {
  for (const path of PAGES) {
    test(`axe finds nothing on ${path} in ${mode}`, async ({page}) => {
      await page.addInitScript(value => localStorage.setItem('revido-kit-theme', value), mode);
      await page.goto(path);
      await readAll(page);
      // A handle between two panels has its value once the page's script runs, which on a slow machine is later than quiet.
      await expect(page.locator('[role=separator][tabindex]:not([aria-valuenow])')).toHaveCount(0);
      expect(await axe(page, path)).toEqual([]);
      await expect(page.getByRole('heading', {level: 1})).toHaveCount(1);
      await expect(page.getByRole('main')).toHaveCount(1);
    });
  }
}

test('the search button in the header shows where the keyboard is', async ({page}) => {
  await page.goto('/docs');
  const search = page.getByRole('button', {name: 'Search site'});
  const ring = () => search.evaluate(element => getComputedStyle(element).boxShadow);
  const before = await ring();
  await page.getByRole('navigation', {name: 'Main navigation'}).getByRole('link').last().focus();
  await page.keyboard.press('Tab');
  await expect(search).toBeFocused();
  await expect.poll(ring).not.toBe(before);
});

for (const path of ['/', '/docs', '/colors', '/examples/projects', '/components/button']) {
  test(`going back up ${path} with the keyboard never ends behind the header`, async ({page}) => {
    await page.setViewportSize({width: 1280, height: 700});
    await page.goto(path);
    await readAll(page);
    await page.locator('.site-footer a').first().focus();
    for (let step = 0; step < 60; step++) {
      await page.keyboard.press('Shift+Tab');
      const hidden = await page.evaluate(() => {
        const element = document.activeElement!;
        const header = document.querySelector('.nav')!;
        const {top, bottom, height} = element.getBoundingClientRect();
        // A Kit field hides its real input in one pixel; a region can be higher than the window.
        if (header.contains(element) || height < 3 || height > 400 || top < 0 && bottom > header.clientHeight) return null;
        return bottom <= header.clientHeight ? `${element.getAttribute('aria-label') ?? element.textContent} at ${Math.round(top)}` : null;
      });
      expect(hidden).toBeNull();
    }
  });
}

test('somebody faster than the home page goes back up with the keyboard and misses nothing', async ({page}) => {
  // A processor four times slower needs about 20 seconds for this, even when nothing else runs.
  test.setTimeout(90_000);
  await page.setViewportSize({width: 1280, height: 700});
  await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', {rate: 4});
  await page.goto('/', {waitUntil: 'commit'});
  await page.locator('.site-footer a').first().focus();
  // Parts go live under the keyboard meanwhile. The focus is never lost, and never called back to a part further down.
  let last = Infinity;
  for (let step = 0; step < 70; step++) {
    await page.keyboard.press('Shift+Tab');
    const {name, top} = await page.evaluate(() => {
      const element = document.activeElement!;
      return {name: element === document.body ? 'nothing' : element.getAttribute('aria-label') ?? element.textContent, top: element.getBoundingClientRect().top + scrollY};
    });
    expect(name, `step ${step}`).not.toBe('nothing');
    // Columns stand next to each other, so a step can go down a little.
    expect(top, `step ${step}: ${name}`).toBeLessThan(last + 900);
    last = top;
  }
});

// Each of these is drawn a moment later than its part, or twice: a table measures its room first, and so do tabs.
// On a slow machine it is not a moment but seconds.
for (const [what, selector, name, slower] of [['a column of a table', 'main button', 'Status', 1], ['a column of a table on a slow machine', 'main button', 'Status', 4], ['a field in a row of a table', 'main button', 'Status of Winter routes', 1], ['the text of a tab', 'main [role=tabpanel]', '', 1]] as const) {
  test(`the focus on ${what} stays on the page while the home page goes live`, async ({page}) => {
    test.setTimeout(90_000);
    if (slower > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', {rate: slower});
    await page.addInitScript(([selector, name]) => {
      addEventListener('DOMContentLoaded', () => {
        const isIt = (element: Element) => element.matches(selector) && (!name || (element.getAttribute('aria-label') ?? element.textContent) === name);
        const drawn = [...document.querySelectorAll<HTMLElement>(selector)].find(isIt)!;
        drawn.focus({preventScroll: true});
        const seen = {had: document.activeElement === drawn, isLive: false, lost: 0, isOnIt: false};
        Object.assign(window, {seen});
        const look = () => {
          seen.isLive ||= !drawn.isConnected;
          if (document.activeElement === document.body) seen.lost += 1;
          // The same one in the live part, not only something near it.
          seen.isOnIt = isIt(document.activeElement!) && document.activeElement !== drawn;
          requestAnimationFrame(look);
        };
        look();
      });
    }, [selector, name] as const);
    await page.goto('/');
    const seen = () => page.evaluate(() => (window as unknown as {seen: object}).seen);
    await expect.poll(seen, {timeout: 60_000}).toEqual({had: true, isLive: true, lost: 0, isOnIt: true});
    // A part can draw itself once more.
    await page.waitForTimeout(1500);
    expect(await seen()).toEqual({had: true, isLive: true, lost: 0, isOnIt: true});
  });
}

test('the sample app on a phone does not repeat the name of the site menu', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  for (const path of ['/', '/colors']) {
    await page.goto(path);
    await expect(page.getByRole('button', {name: 'Open navigation'})).toHaveCount(1);
  }
  await expect(page.getByRole('button', {name: 'Open the menu of Trailhead'})).toBeVisible();
});

test('the edge of the screen says its width in pixels', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await page.goto('/');
  const edge = page.getByRole('separator', {name: 'Edge of the screen'});
  await edge.focus();
  await page.keyboard.press('Home');
  await expect(edge).toHaveAttribute('aria-valuetext', '320 pixels wide');
});

test.describe('right to left', () => {
  test.beforeEach(async ({page}) => {
    await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {document.documentElement.dir = 'rtl';}));
  });

  test('pictures of apps fill their frame', async ({page}) => {
    await page.goto('/examples');
    const picture = page.locator('[data-picture]').first();
    await expect(picture.locator(':scope > *')).toBeAttached();
    const gap = () => picture.evaluate(element => Math.abs(element.getBoundingClientRect().right - element.firstElementChild!.getBoundingClientRect().right));
    await expect.poll(gap).toBeLessThan(2);
  });

  test('code and color values keep their own direction, and arrow keys follow the page', async ({page}) => {
    await page.goto('/components/button');
    await expect(page.locator('.code-block').first()).toHaveCSS('direction', 'ltr');
    await page.goto('/colors');
    const shades = page.getByRole('toolbar').first().getByRole('button');
    await expect(shades.first().locator('bdi')).toHaveCSS('unicode-bidi', 'isolate');
    await shades.nth(6).focus();
    await page.keyboard.press('ArrowLeft');
    await expect(shades.nth(7)).toBeFocused();
  });
});

test('colors that are content stay when a device sets its own', async ({page}) => {
  await page.emulateMedia({forcedColors: 'active'});
  await page.goto('/colors');
  const ground = (selector: string) => page.locator(selector).first().evaluate(element => getComputedStyle(element).backgroundColor);
  expect(await ground('.theme-dots i')).toBe('rgb(52, 72, 216)');
  expect(await ground('[data-shade=brand-950]')).not.toBe(await ground('[data-shade=brand-25]'));
  await expect(page.getByRole('navigation', {name: 'Main navigation'}).getByRole('link', {name: 'Colors'})).toHaveCSS('text-decoration-line', 'underline');
});
