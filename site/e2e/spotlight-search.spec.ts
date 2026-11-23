import {expect, test, type Page} from '@playwright/test';

const trigger = (page: Page) => page.getByRole('button', {name: 'Search site'});
const dialog = (page: Page) => page.getByRole('dialog', {name: 'Search site'});

test.use({contextOptions: {reducedMotion: 'reduce'}});

async function openByClick(page: Page) {
  await expect(async () => {
    await trigger(page).click();
    await expect(dialog(page)).toBeVisible({timeout: 1500});
  }).toPass();
}

test('Spotlight focuses search, resets on close, and opens a component by keyboard', async ({page}) => {
  await page.goto('/components');
  await openByClick(page);
  const input = dialog(page).getByRole('combobox', {name: 'Search site'});
  await expect(input).toBeFocused();
  const centered = (await dialog(page).boundingBox())!;
  expect(centered.width).toBe(520);
  expect(centered.x + centered.width / 2).toBe(page.viewportSize()!.width / 2);
  await input.fill('xyzy-does-not-exist');
  await expect(dialog(page).getByText('No results found.')).toBeVisible();
  const empty = (await dialog(page).boundingBox())!;
  expect(empty.x).toBe(centered.x);
  expect(empty.width).toBe(centered.width);

  await input.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(trigger(page)).toBeFocused();
  const shortcut = (await trigger(page).getAttribute('aria-keyshortcuts'))!;
  await page.keyboard.press(shortcut.replace('+K', '+k'));
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');

  await input.fill('date range picker');
  await expect(dialog(page).getByRole('option', {name: /^DateRangePicker/})).toBeVisible();
  await input.press('Enter');
  await expect(page).toHaveURL(/\/components\/date-range-picker$/);
  await expect(page.getByRole('heading', {name: 'DateRangePicker', level: 1})).toBeVisible();
  await expect(dialog(page)).toBeHidden();

  await openByClick(page);
  await page.mouse.click(8, 8);
  await expect(dialog(page)).toBeHidden();
  await expect(trigger(page)).toBeFocused();
});

test('Spotlight opens a site page using the phone search button', async ({page}) => {
  await page.setViewportSize({width: 375, height: 614});
  await page.goto('/');
  await openByClick(page);
  const mobile = (await dialog(page).boundingBox())!;
  expect(mobile.x).toBe(16);
  expect(mobile.width).toBe(343);
  const input = dialog(page).getByRole('combobox');
  await input.fill('quickstart');
  await dialog(page).getByRole('option', {name: 'Quickstart', exact: true}).click();
  await expect(page).toHaveURL(/\/docs$/);
  await expect(dialog(page)).toBeHidden();
});

test('Spotlight keeps the current reading position when opened from the sticky header', async ({page}) => {
  await page.goto('/docs');
  await page.getByRole('heading',{name:'Use the Kit with AI agents'}).scrollIntoViewIfNeeded();
  const position = await page.evaluate(() => window.scrollY);
  expect(position).toBeGreaterThan(0);
  await openByClick(page);
  await expect(dialog(page).getByRole('combobox')).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBeCloseTo(position,0);
  await dialog(page).getByRole('button',{name:'Close search'}).click();
  await expect(dialog(page)).toBeHidden();
  expect(await page.evaluate(() => window.scrollY)).toBeCloseTo(position,0);
});

for (const {width, dir} of [{width: 1058, dir: 'ltr'}, {width: 1600, dir: 'ltr'}, {width: 1058, dir: 'rtl'}]) {
  test(`catalog nav and content share both gutters at ${width}px (${dir})`, async ({page}) => {
    await page.setViewportSize({width, height: 614});
    for (const path of ['/components', '/components/button']) {
      await page.goto(path);
      await page.evaluate(direction => { document.documentElement.dir = direction; }, dir);
      const nav = (await page.getByRole('navigation', {name: 'Main navigation'}).boundingBox())!;
      const navEnd = (await page.locator('.nav-end').boundingBox())!;
      const body = (await page.locator('main [data-slot="page-body"]').first().boundingBox())!;
      expect(dir === 'rtl' ? nav.x + nav.width : nav.x).toBeCloseTo(dir === 'rtl' ? body.x + body.width : body.x, 0);
      expect(dir === 'rtl' ? navEnd.x : navEnd.x + navEnd.width).toBeCloseTo(dir === 'rtl' ? body.x : body.x + body.width, 0);
    }
  });
}
