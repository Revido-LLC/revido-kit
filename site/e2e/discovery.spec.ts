import { test, expect } from '@playwright/test';
import kitPackage from '@revido-llc/kit/package.json' with { type: 'json' };

test('searches components with an accessible empty state', async ({ page }) => {
  await page.goto('/components');
  // The components pages have a sidebar with its own search; scope to it.
  const search = page.locator('aside[data-slot="sidebar"]').getByRole('searchbox', { name: 'Search components' });
  await search.fill('badge');
  await expect(page.getByRole('link', { name: /badge/i }).first()).toBeVisible();
  await search.fill('not-a-real-component-xyz');
  await expect(page.getByText('No components found.')).toBeVisible();
  await search.fill('');
  await expect(page.getByRole('link', { name: /badge/i }).first()).toBeVisible();
});

test('mobile navigation exposes component, example and documentation links', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  const navigation = page.getByRole('navigation', { name: 'Mobile navigation' });
  await expect(navigation.getByRole('link', { name: 'Components' })).toBeVisible();
  await navigation.getByRole('link', { name: 'Examples' }).click();
  await expect(page).toHaveURL(/\/examples\/?$/);
});

test('documentation explains setup and prototype scope honestly', async ({ page }) => {
  await page.goto('/docs');
  await expect(page.getByRole('link', { name: 'public npm registry' })).toHaveAttribute('href', 'https://www.npmjs.com/package/@revido-llc/kit');
  await expect(page.getByRole('link', { name: 'public starter template' })).toHaveAttribute('href', 'https://github.com/Revido-LLC/revido-kit-starter-public');
  await expect(page.getByText(`npm install --save-exact @revido-llc/kit@${kitPackage.version}`, {exact:false})).toBeVisible();
  await expect(page.getByText('@revido-llc/kit/css', {exact:false}).first()).toBeVisible();
  await expect(page.getByText('KitProvider', {exact:false}).first()).toBeVisible();
  await expect(page.getByText(/synthetic/i)).toBeVisible();
});

test('documentation tells AI agents where to read the Kit', async ({ page }) => {
  await page.goto('/docs');
  await expect(page.getByRole('heading', { name: 'Use the Kit with AI agents' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'llms.txt' })).toHaveAttribute('href', '/llms.txt');
  await expect(page.getByText('Use with AI', { exact: false }).first()).toBeVisible();
});

test('the generation prompt has a visible keyboard focus indicator', async ({ page }) => {
  await page.goto('/');
  const prompt = page.getByRole('textbox', { name: 'What page do you want to build?' });
  // Kit inputs show focus with a ring rather than an outline. Enter the field
  // with the keyboard and verify the rendered indicator, not a CSS recipe.
  const box = page.locator('.composer');
  const idle = await box.evaluate(el => getComputedStyle(el).boxShadow);
  await page.keyboard.press('Tab');
  for (let i = 0; i < 20 && !(await prompt.evaluate(el => el === document.activeElement)); i++) {
    await page.keyboard.press('Tab');
  }
  await expect(prompt).toBeFocused();
  // The visible focus indicator lives on the composer box (focus-within), not the borderless field.
  const focused = await box.evaluate(el => getComputedStyle(el).boxShadow);
  expect(focused).not.toBe(idle);
});

test('the docs eyebrow keeps its small uppercase style', async ({ page }) => {
  await page.goto('/docs');
  const eyebrow = page.locator('.document-head > span').first();
  await expect(eyebrow).toHaveCSS('font-size', '10px');
  await expect(eyebrow).toHaveCSS('text-transform', 'uppercase');
});
