import {expect, test} from '@playwright/test';

test.use({baseURL: 'http://localhost:3188'});

for (const mode of ['light', 'dark'] as const) for (const path of ['/examples/projects', '/examples/delivery', '/playground']) {
  test(`the loading sign of ${path} goes when the app is there, in ${mode}`, async ({page}) => {
    await page.addInitScript(value => localStorage.setItem('revido-kit-theme', value), mode);
    await page.goto(path);
    const status = page.locator('.app-wait [role=status]');
    await expect(status).toHaveText('The app is ready', {timeout: 20_000});
    await expect(page.locator('.app-wait [data-slot=spinner]')).toHaveCount(0);
    if (path !== '/playground') {
      const ground = await page.frameLocator('iframe').locator('.site').evaluate(element => getComputedStyle(element).backgroundColor);
      expect(ground).not.toBe('rgba(0, 0, 0, 0)');
    }
  });
}

test('the loading sign says what it waits for, and comes back when the app starts over', async ({page}) => {
  let isOpen = false;
  await page.route('**/examples/projects/app', async route => {
    while (!isOpen) await new Promise(resolve => setTimeout(resolve, 50));
    await route.continue().catch(() => undefined);
  });
  await page.goto('/examples/projects', {waitUntil: 'commit'});
  const status = page.locator('.app-wait [role=status]');
  await expect(status).toHaveText('Loading the app');
  await expect(page.locator('.app-wait [data-slot=spinner]')).toBeVisible();
  isOpen = true;
  await expect(status).toHaveText('The app is ready', {timeout: 20_000});
  isOpen = false;
  await page.getByRole('button', {name: 'Start over'}).click();
  await expect(status).toHaveText('Loading the app');
  isOpen = true;
  await expect(status).toHaveText('The app is ready', {timeout: 20_000});
});

test('a hard-to-read theme from a link is never called readable', async ({page}) => {
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, {seen});
    new MutationObserver(() => {if (document.body?.innerText.includes('Readable in light and dark')) seen.push('readable');}).observe(document, {childList: true, subtree: true, characterData: true});
  });
  await page.goto('/playground?colors.error=%23FFE1E1');
  await expect(page.getByText(/things? to fix/)).toBeVisible({timeout: 20_000});
  expect(await page.evaluate(() => (window as unknown as {seen: string[]}).seen)).toEqual([]);
});

for (const [path, frame] of [['/examples/projects', '**/examples/projects/app'], ['/playground', '**/playground/stage']] as const) {
  test(`an app in ${path} that never comes is said, and comes after another try`, async ({page}) => {
    await page.clock.install();
    let isOpen = false;
    await page.route(frame, route => isOpen ? route.continue() : route.abort());
    await page.goto(path);
    // The wait starts once the page itself runs.
    await page.waitForLoadState('networkidle');
    const wait = page.locator('.app-wait');
    await expect(wait.getByRole('status')).toHaveText('Loading the app');
    await page.clock.runFor(19_000);
    await expect(wait.getByRole('status')).toHaveText('Loading the app');
    await page.clock.runFor(2_000);
    await expect(wait.getByRole('status')).toHaveText('The app did not load. Check your connection and try again.');
    const again = wait.getByRole('button', {name: 'Try again'});
    // Nothing lies over the button: a real press reaches it.
    await again.click({trial: true});
    await again.focus();
    isOpen = true;
    await page.keyboard.press('Enter');
    await expect(async () => {
      await page.clock.runFor(200);
      await expect(wait.getByRole('status')).toHaveText('The app is ready', {timeout: 100});
    }).toPass({timeout: 20_000});
    await expect(again).toHaveCount(0);
    await expect(page.locator('body')).not.toBeFocused();
  });
}

test('the frame of the theme editor is shown once its app is drawn, not before', async ({page}) => {
  // The code of the app comes late, after the page of the frame itself.
  const own = new Set([...(await (await page.request.get('/playground/stage')).text()).matchAll(/\/_next\/static\/chunks\/[^"\\]+\.js/g)].map(([path]) => path));
  await page.route('**/_next/static/chunks/*.js', async route => {
    const isOfApp = route.request().frame() !== page.mainFrame() && !own.has(new URL(route.request().url()).pathname);
    if (isOfApp) await new Promise(resolve => setTimeout(resolve, 1500));
    await route.continue().catch(() => undefined);
  });
  await page.addInitScript(() => {
    if (window !== window.top) return;
    const texts: number[] = [];
    Object.assign(window, {texts});
    new MutationObserver(changes => {
      for (const {target} of changes) if (target instanceof HTMLIFrameElement && target.dataset.drawn !== undefined) texts.push(target.contentDocument!.body.innerText.trim().length);
    }).observe(document, {attributes: true, attributeFilter: ['data-drawn'], subtree: true});
  });
  await page.goto('/playground');
  await expect(page.locator('iframe[data-drawn]').first()).toBeAttached({timeout: 20_000});
  const texts = await page.evaluate(() => (window as unknown as {texts: number[]}).texts);
  expect(texts.length).toBeGreaterThan(0);
  expect(Math.min(...texts)).toBeGreaterThan(100);
});
