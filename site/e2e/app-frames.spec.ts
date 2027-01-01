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
