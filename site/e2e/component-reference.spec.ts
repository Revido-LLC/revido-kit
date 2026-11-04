import { expect, test } from '@playwright/test';

test('component references expose usage, keyboard and API details from the Kit', async ({ page }) => {
  await page.goto('/components/button');
  await expect(page.getByRole('heading', { name: 'Consider an alternative' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Keyboard interaction' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Props', exact: true })).toBeVisible();
  await expect(page.getByRole('rowheader', { name: 'onPress', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Dialog ↗', exact: true })).toHaveAttribute('href', '/components/dialog');
});

test('component imports honor subpaths and type-only exports', async ({ page }) => {
  await page.goto('/components/editor');
  await expect(page.getByText("import { Editor } from '@revido-llc/kit/editor';", { exact: true })).toBeVisible();
  await page.goto('/components/option');
  await expect(page.getByText("import type { Option } from '@revido-llc/kit';", { exact: true })).toBeVisible();
});
