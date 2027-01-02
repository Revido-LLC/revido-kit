import {expect, test, type Page} from '@playwright/test';

const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test('the gallery draws every app as a live picture that keyboard and screen readers skip', async ({page}) => {
  await page.goto('/examples');
  await expect(page.getByRole('heading', {level: 1})).toHaveCount(1);
  const apps = page.getByRole('region', {name: 'Run an app'});
  await expect(apps.getByRole('heading', {level: 3})).toHaveText(['Projects', 'Delivery', 'Inbox', 'Clinic', 'Invoice review', 'Settings', 'Finance', 'Event explorer', 'Monitor settings', 'Support']);
  await expect(apps.getByRole('link')).toHaveCount(10);
  for (const [slug, words] of [['projects', 'Trail conditions on the map'], ['clinic', 'Book a visit'], ['finance', 'Latest payments'], ['support', 'Maya Fontaine']] as const) {
    const picture = page.locator(`[data-picture="${slug}"]`);
    await picture.scrollIntoViewIfNeeded();
    await expect(picture.getByText(words).first()).toBeVisible({timeout: 20_000});
    await expect(picture).toHaveAttribute('inert', '');
  }
  // Each picture wears the theme of its app.
  const brand = (slug: string) => page.locator(`[data-picture="${slug}"] [data-slot=button]`).first().evaluate(element => getComputedStyle(element).getPropertyValue('--primary'));
  expect(await brand('finance')).not.toBe(await brand('clinic'));
});

test('a click on a picture opens the app, like its button', async ({page}) => {
  // The built site, so a dev server that compiles a page for the first time cannot stall it.
  await page.goto('http://localhost:3188/examples');
  await expect(page.locator('[data-picture="projects"]').getByText('Trail conditions on the map')).toBeVisible({timeout: 20_000});
  const box = (await page.locator('[data-picture="projects"]').boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + 60);
  await expect(page).toHaveURL(/\/examples\/projects$/);
});

test('a starter opens the builder with its page', async ({page}) => {
  await page.goto('http://localhost:3188/examples');
  const starters = page.getByRole('region', {name: 'Start with one page'});
  await expect(starters.getByRole('heading', {level: 3})).toHaveText(['Project dashboard', 'Client overview', 'Billing overview']);
  await starters.getByRole('button', {name: 'Start with Client overview'}).click();
  await expect(page).toHaveURL(/\/build\/?$/);
  await expect(page.getByRole('textbox', {name: 'What page do you want to build?'})).toBeVisible();
});

test('gallery is usable at mobile widths', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/examples');
  const open = page.getByRole('link', {name: 'Open projects'});
  await expect(open).toBeVisible();
  expect((await open.boundingBox())!.height).toBeGreaterThanOrEqual(40);
  await expect(page.getByRole('button', {name: 'Start with Billing overview'})).toBeVisible();
  expect(await fits(page)).toBe(true);
});
