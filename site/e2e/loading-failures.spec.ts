import {existsSync} from 'node:fs';
import {expect, test, type Page} from '@playwright/test';

// The production export: only there is code split the way people get it.
test.use({baseURL: 'http://localhost:3188'});
test.beforeAll(() => expect(existsSync(new URL('../out/index.html', import.meta.url)), 'This file needs the production export. Run `pnpm build` in site/ first.').toBe(true));

/** Nothing loads ahead of time, so the press itself asks for the code. */
const savesData = (page: Page) => page.addInitScript(() => Object.defineProperty(navigator, 'connection', {value: {saveData: true, effectiveType: '4g'}}));
const CODE = '**/_next/static/chunks/*.js';
const block = (page: Page) => page.route(CODE, route => route.abort());
const notice = (page: Page) => page.locator('.load-notice');

/** "Try again" goes away with its message. Whoever pressed it with the keyboard goes on from there, not from the top of the page. */
const expectFocusKept = (page: Page) => expect(page.locator('body')).not.toBeFocused();

async function open(page: Page, path: string) {
  await savesData(page);
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

test('another sample app that does not load leaves the page, and comes after another try', async ({page}) => {
  await open(page, '/');
  await block(page);
  const finance = page.getByRole('radiogroup', {name: 'Sample app'}).getByRole('radio', {name: 'Finance'});
  await finance.click();
  const problem = page.getByText('This part could not be loaded.', {exact: false});
  await expect(problem).toBeVisible({timeout: 15_000});
  await expect(page.getByRole('heading', {level: 1})).toHaveText(/One kit/);
  await page.unroute(CODE);
  await page.getByRole('button', {name: 'Try again'}).click();
  const app = page.getByRole('group', {name: /^Finance/});
  await expect(app.locator('[data-slot=page-bar]')).toBeVisible();
  await expect(problem).toHaveCount(0);
  await expectFocusKept(page);
});

for (const [name, part] of [['Search site', 'dialog'], ['Customize site theme', 'dialog']] as const) {
  test(`"${name}" says that it did not load, and opens after another try`, async ({page}) => {
    await open(page, '/docs');
    await block(page);
    await page.getByRole('banner').getByRole('button', {name}).click();
    await expect(notice(page)).toContainText('This could not be loaded', {timeout: 15_000});
    await page.unroute(CODE);
    await notice(page).getByRole('button', {name: 'Try again'}).click();
    await expect(page.getByRole(part)).toBeVisible();
    await expect(notice(page)).toHaveText('');
  });
}

test('"Use theme" says that it did not load', async ({page}) => {
  await open(page, '/playground');
  await expect(page.locator('[data-ready=true]')).toBeVisible({timeout: 20_000});
  await block(page);
  await page.getByRole('button', {name: 'Use theme'}).click();
  await expect(notice(page)).toContainText('This could not be loaded', {timeout: 15_000});
});

test('a message that did its work gives the focus back to where somebody was', async ({page}) => {
  await open(page, '/playground');
  await expect(page.locator('[data-ready=true]')).toBeVisible({timeout: 20_000});
  await block(page);
  const button = page.getByRole('button', {name: 'Use theme'});
  await button.focus();
  await page.keyboard.press('Enter');
  const again = notice(page).getByRole('button', {name: 'Try again'});
  await expect(again).toBeVisible({timeout: 15_000});
  await again.focus();
  await page.keyboard.press('Enter');
  await expect(notice(page)).toContainText('This could not be loaded', {timeout: 15_000});
  await expect(again).toBeFocused();
  await notice(page).getByRole('button', {name: 'Close'}).click();
  await expect(notice(page)).toHaveText('');
  await expect(button).toBeFocused();
});

test('the status of an example is in the page before it says that something went wrong', async ({page}) => {
  await savesData(page);
  await page.addInitScript(() => {
    const said: string[] = [];
    Object.assign(window, {said});
    const known = new WeakSet<Element>();
    new MutationObserver(() => {
      for (const status of document.querySelectorAll('[role=status]')) {
        if (!known.has(status) && /could not be loaded/.test(status.textContent ?? '')) said.push(status.textContent!);
        known.add(status);
      }
    }).observe(document, {childList: true, subtree: true, characterData: true});
  });
  const own = await page.request.get('/components/badge');
  const first = new Set([...(await own.text()).matchAll(/\/_next\/static\/chunks\/[^"\\]+\.js/g)].map(([path]) => path));
  await page.route(CODE, route => first.has(new URL(route.request().url()).pathname) ? route.continue() : route.abort());
  await page.goto('/components/badge');
  await expect(page.getByRole('region', {name: 'Badge, live'}).getByText('This preview could not be loaded.')).toBeVisible({timeout: 20_000});
  expect(await page.evaluate(() => (window as unknown as {said: string[]}).said)).toEqual([]);
});

test('the phone menu still has its links when its sheet does not load', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await open(page, '/docs');
  await block(page);
  const toggle = page.getByRole('button', {name: 'Open navigation'});
  await toggle.click();
  const links = page.getByRole('navigation', {name: 'Mobile navigation'}).getByRole('link');
  await expect(links.first()).toBeVisible({timeout: 15_000});
  await expect(links).toHaveCount(7);
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.unroute(CODE);
  await links.filter({hasText: 'Examples'}).click();
  await expect(page).toHaveURL(/\/examples$/);
  await expect(links).toHaveCount(0);
});

test('a tab from before a release loads the page again, once', async ({page}) => {
  await open(page, '/docs');
  let loads = 0;
  page.on('request', request => {if (request.isNavigationRequest()) loads += 1;});
  await page.route(CODE, route => route.fulfill({status: 404, body: 'Not found'}));
  const reloaded = page.waitForEvent('domcontentloaded');
  await page.getByRole('button', {name: 'Search site'}).click();
  await reloaded;
  expect(loads).toBe(1);
  await page.unroute(CODE);
  await page.reload();
  await page.waitForLoadState('networkidle');
  // Code that is still gone after that is said, not loaded for ever.
  await page.route(CODE, route => route.fulfill({status: 404, body: 'Not found'}));
  await page.getByRole('button', {name: 'Search site'}).click();
  await expect(notice(page)).toContainText('This could not be loaded', {timeout: 15_000});
  expect(loads).toBe(2);
});

test('a component page says that an example did not load, and draws it after another try', async ({page}) => {
  await savesData(page);
  const own = await page.request.get('/components/badge');
  const first = new Set([...(await own.text()).matchAll(/\/_next\/static\/chunks\/[^"\\]+\.js/g)].map(([path]) => path));
  await page.route(CODE, route => first.has(new URL(route.request().url()).pathname) ? route.continue() : route.abort());
  await page.goto('/components/badge');
  const stage = page.getByRole('region', {name: 'Badge, live'});
  await expect(stage.getByText('This preview could not be loaded.')).toBeVisible({timeout: 20_000});
  await expect(page.getByText('This one has no live preview.', {exact: false})).toHaveCount(0);
  await page.unroute(CODE);
  await stage.getByRole('button', {name: 'Try again'}).click();
  await expect(stage.locator('[data-slot=badge]').first()).toBeVisible();
  await expectFocusKept(page);
});

test('a page whose code does not load says so in the look of the site', async ({page}) => {
  await open(page, '/docs');
  await block(page);
  await page.getByRole('navigation', {name: 'Main navigation'}).getByRole('link', {name: 'Colors'}).click();
  await expect(page.getByRole('heading', {level: 1, name: 'This page could not be shown'})).toBeVisible({timeout: 15_000});
  await expect(page.getByRole('banner')).toBeVisible();
  await page.unroute(CODE);
  await page.getByRole('button', {name: 'Load again'}).click();
  await expect(page).toHaveURL(/\/colors/);
  await expect(page.getByRole('heading', {level: 1})).not.toHaveText('This page could not be shown');
});

for (const width of [1440, 390]) test(`the words of a page that is not there start under the logo at ${width}px`, async ({page}) => {
  await page.setViewportSize({width, height: 900});
  await page.goto('/404.html');
  const start = (selector: string) => page.locator(selector).first().evaluate(element => element.getBoundingClientRect().left);
  const logo = await start('.nav .brand-mark');
  expect(Math.abs(await start('main h1') - logo)).toBeLessThan(4);
});
