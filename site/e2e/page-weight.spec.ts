import {existsSync} from 'node:fs';
import {expect, test, type Page} from '@playwright/test';

/** What a page loads before anybody does something. Measured on the production export, as the browser gets it. */
test.use({baseURL: 'http://localhost:3188'});
test.beforeEach(() => test.skip(!existsSync(new URL('../out/index.html', import.meta.url)), 'needs the production export: run pnpm build first'));

const KB = 1000;
/** Scripts named in a page's HTML, without the one that only old browsers load. In kB before compression, about three times what travels. */
async function scriptsOf(page: Page, path: string) {
  const html = await (await page.request.get(path)).text();
  const paths = new Set([...html.matchAll(/<script[^>]*src="([^"]+)"(?![^>]*noModule)/g)].map(match => match[1]!));
  const sizes = await Promise.all([...paths].map(async path => (await (await page.request.get(path)).body()).length));
  return {total: sizes.reduce((sum, size) => sum + size, 0) / KB, largest: Math.max(...sizes) / KB};
}

// Room of about 10% above what they were when this was written. Something new that is heavy can load later: see src/features/loading.
for (const [path, most] of Object.entries({'/': 1100, '/components': 1250, '/components/data-table': 1750, '/examples': 1100, '/colors': 1800, '/playground': 1600, '/playground/stage': 1150})) {
  test(`${path} starts with few scripts`, async ({page}) => {
    const {total, largest} = await scriptsOf(page, path);
    expect(total).toBeLessThan(most);
    // A whole data file slipped into a script once: 1.5 MB.
    expect(largest).toBeLessThan(400);
  });
}

// Before compression, with the styles and the data in the page. The home page once grew to 994 kB without anybody noticing.
for (const [path, most] of Object.entries({'/': 900, '/docs': 500, '/components': 930})) {
  test(`the HTML of ${path} stays small`, async ({page}) => {
    expect((await (await page.request.get(path)).body()).length / KB).toBeLessThan(most);
  });
}

test('no page loads the builder or a font it does not show', async ({page}) => {
  const asked: string[] = [];
  page.on('request', request => asked.push(new URL(request.url()).pathname));
  for (const path of ['/', '/components', '/docs']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }
  expect(asked.filter(path => path.startsWith('/api/'))).toEqual([]);
  expect(asked.filter(path => /InterVariable|italic/i.test(path))).toEqual([]);
});

test('the builder still starts where it is shown', async ({page}) => {
  const asked = page.waitForRequest(request => new URL(request.url()).pathname.startsWith('/api/'));
  await page.goto('/build');
  await asked;
});

test('somebody who saves data gets nothing ahead of time', async ({browser}) => {
  const count = async (saveData: boolean) => {
    const context = await browser.newContext({baseURL: 'http://localhost:3188'});
    await context.addInitScript(saves => Object.defineProperty(navigator, 'connection', {value: {saveData: saves, effectiveType: '4g'}}), saveData);
    const page = await context.newPage();
    let scripts = 0;
    page.on('request', request => {if (request.resourceType() === 'script') scripts += 1;});
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    await context.close();
    return scripts;
  };
  expect(await count(true)).toBeLessThan(await count(false) - 10);
});

test('the home page is complete without scripts', async ({browser}) => {
  const context = await browser.newContext({baseURL: 'http://localhost:3188', javaScriptEnabled: false});
  const page = await context.newPage();
  await page.goto('/');
  for (const part of ['calendar', 'chat-thread', 'weekly-hours-editor', 'combo-chart', 'command', 'data-table']) {
    await expect(page.locator(`[data-slot="${part}"]`).first(), part).toBeAttached();
  }
  await expect(page.locator('main [data-slot=skeleton]')).toHaveCount(0);
  await expect(page.getByText('Nothing found.')).toHaveCount(0);
  await context.close();
});
