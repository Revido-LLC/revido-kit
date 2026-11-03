import {expect, test} from '@playwright/test';

test('gallery shows three Kit compositions and carries a chosen prompt to the composer', async ({page}) => {
  await page.goto('/examples');
  await expect(page.getByRole('heading', {name: 'Project dashboard', level: 2})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Client overview', level: 2})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Billing overview', level: 2})).toBeVisible();
  await page.getByRole('button', {name: 'Start with Client overview'}).click();
  await expect(page).toHaveURL(/\/build\/?$/);
  await expect(page.getByRole('textbox', {name: 'What page do you want to build?'})).toHaveValue(/client overview/i);
});

test('gallery is usable at mobile widths', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/examples');
  await expect(page.getByRole('button', {name: 'Start with Billing overview'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
