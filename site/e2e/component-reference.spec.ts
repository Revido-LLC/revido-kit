import { expect, test } from '@playwright/test';

test('component references expose usage, keyboard and API details from the Kit', async ({ page }) => {
  await page.goto('/components/button');
  await expect(page.getByRole('heading', { level: 2, name: 'When to use' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: 'Use Button for' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: 'Use something else for' })).toBeVisible();
  const keyboard = page.getByRole('table', { name: 'Keyboard' });
  await expect(keyboard.locator('[data-slot="kbd"]').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Props', exact: true })).toBeVisible();
  await expect(page.getByRole('rowheader', { name: 'onPress', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Dialog', exact: true })).toHaveAttribute('href', '/components/dialog');
});

test('component imports honor subpaths and type-only exports', async ({ page }) => {
  await page.goto('/components/editor');
  await expect(page.locator('.doc-preview pre')).toContainText("import { Editor } from '@revido/kit/editor';");
  await page.goto('/components/option');
  await expect(page.locator('.doc-preview pre')).toContainText("import type { Option } from '@revido/kit';");
});
