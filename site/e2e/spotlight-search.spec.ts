import {expect, test, type Page} from '@playwright/test';

const trigger = (page: Page) => page.getByRole('button', {name: 'Search site'});
const dialog = (page: Page) => page.getByRole('dialog', {name: 'Search site'});
const picture = (page: Page) => dialog(page).locator('.search-preview');

test.use({contextOptions: {reducedMotion: 'reduce'}});

async function openByClick(page: Page) {
  await expect(async () => {
    await trigger(page).click();
    await expect(dialog(page)).toBeVisible({timeout: 1500});
  }).toPass();
}

test('search takes the focus, resets on close, and opens a component by keyboard', async ({page}) => {
  await page.goto('/components');
  await openByClick(page);
  const input = dialog(page).getByRole('combobox', {name: 'Search site'});
  await expect(input).toBeFocused();
  const centered = (await dialog(page).boundingBox())!;
  expect(centered.width).toBe(800);
  expect(centered.x + centered.width / 2).toBe(page.viewportSize()!.width / 2);
  await input.fill('xyzy-does-not-exist');
  await expect(dialog(page).getByText('Nothing found for “xyzy-does-not-exist”')).toBeVisible();
  await expect(dialog(page).getByRole('button', {name: 'Browse all components'})).toBeVisible();
  // The panel keeps its place and size, so nothing jumps while typing.
  expect(await dialog(page).boundingBox()).toEqual(centered);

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

test('the highlighted component is shown live beside the list, and follows the arrow keys', async ({page}) => {
  await page.goto('/docs');
  await openByClick(page);
  const input = dialog(page).getByRole('combobox');
  await input.fill('button');
  await expect(dialog(page).getByRole('option', {name: /^Button\b/}).first()).toHaveAttribute('aria-selected', 'true');
  await expect(picture(page).locator('.search-about-title')).toHaveText('Button');
  await expect(picture(page).locator('.search-picture [data-slot="button"]').first()).toBeVisible();
  await input.press('ArrowDown');
  const next = (await dialog(page).locator('[role=option][aria-selected=true] [data-slot], [role=option][aria-selected=true]').first().textContent())!;
  await expect(picture(page).locator('.search-about-title')).not.toHaveText('Button');
  expect(next).toContain((await picture(page).locator('.search-about-title').textContent())!);
  await expect(input).toBeFocused();
  // It only repeats the option, so it stays out of the accessibility tree and the tab order.
  await expect(picture(page)).toHaveAttribute('aria-hidden', 'true');
  await expect(picture(page)).toHaveAttribute('inert', '');
});

test('other names find a component, and what was opened comes back as recent', async ({page}) => {
  await page.goto('/docs');
  await openByClick(page);
  const input = dialog(page).getByRole('combobox');
  await expect(dialog(page).getByText('Recent', {exact: true})).toHaveCount(0);
  await input.fill('modal');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/components\/dialog$/);
  await openByClick(page);
  const recent = dialog(page).getByRole('group', {name: 'Recent'});
  await expect(recent.getByRole('option')).toHaveText([/^Dialog/]);
  await dialog(page).getByRole('button', {name: 'Clear recent'}).click();
  await expect(recent).toHaveCount(0);
});

test('every docs section the search offers exists on the page', async ({page}) => {
  await page.goto('/docs');
  for (const [query, id] of [['choose your colors', 'colors'], ['check your app', 'check'], ['ai agents', 'coding-agents'], ['badge for your readme', 'badge']]) {
    await openByClick(page);
    await dialog(page).getByRole('combobox').fill(query!);
    await dialog(page).getByRole('group', {name: 'Docs'}).getByRole('option').first().click();
    await expect(page).toHaveURL(new RegExp(`/docs#${id}$`));
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
});

test('search switches between light and dark', async ({page}) => {
  await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'});
  await page.goto('/docs');
  await openByClick(page);
  await dialog(page).getByRole('combobox').fill('dark mode');
  await dialog(page).getByRole('option', {name: 'Switch to dark mode'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('the phone search button opens a site page', async ({page}) => {
  await page.setViewportSize({width: 375, height: 614});
  await page.goto('/');
  await openByClick(page);
  const mobile = (await dialog(page).boundingBox())!;
  expect(mobile.x).toBe(16);
  expect(mobile.width).toBe(343);
  await expect(picture(page)).toHaveCount(0);
  const input = dialog(page).getByRole('combobox');
  await input.fill('quickstart');
  const option = dialog(page).getByRole('option', {name: /^Quickstart/});
  expect((await option.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await option.click();
  await expect(page).toHaveURL(/\/docs$/);
  await expect(dialog(page)).toBeHidden();
});

test('search keeps the reading position when opened from the sticky header', async ({page}) => {
  await page.goto('/docs');
  await page.evaluate(() => document.getElementById('coding-agents')!.scrollIntoView());
  const position = await page.evaluate(() => window.scrollY);
  expect(position).toBeGreaterThan(0);
  await openByClick(page);
  await expect(dialog(page).getByRole('combobox')).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBeCloseTo(position, 0);
  await dialog(page).getByRole('button', {name: 'Close search'}).click();
  await expect(dialog(page)).toBeHidden();
  expect(await page.evaluate(() => window.scrollY)).toBeCloseTo(position, 0);
});

// What lines up is what people see: the first link's text with the page's text, the last icon with the page's far edge.
for (const {width, dir} of [{width: 1120, dir: 'ltr'}, {width: 1600, dir: 'ltr'}, {width: 1120, dir: 'rtl'}]) {
  test(`catalog header and content share both edges at ${width}px (${dir})`, async ({page}) => {
    await page.setViewportSize({width, height: 614});
    for (const path of ['/components', '/components/button']) {
      await page.goto(path);
      await page.evaluate(direction => { document.documentElement.dir = direction; }, dir);
      const link = await page.getByRole('navigation', {name: 'Main navigation'}).getByRole('link').first().evaluate(element => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const {left, right} = range.getBoundingClientRect();
        return {left, right};
      });
      const icon = (await page.locator('.nav-github svg').boundingBox())!;
      const body = (await page.locator('main [data-slot="page-body"]').first().boundingBox())!;
      const [start, end] = dir === 'rtl' ? [[link.right, body.x + body.width], [icon.x, body.x]] : [[link.left, body.x], [icon.x + icon.width, body.x + body.width]];
      expect(Math.abs(start![0]! - start![1]!)).toBeLessThanOrEqual(1);
      expect(Math.abs(end![0]! - end![1]!)).toBeLessThanOrEqual(1);
    }
  });
}
