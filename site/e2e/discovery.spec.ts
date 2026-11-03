import { test, expect } from '@playwright/test';

test('searches components with an accessible empty state', async ({ page }) => {
  await page.goto('/components');
  const search = page.getByRole('searchbox', { name: 'Search components' });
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
  await expect(page.getByText('The public package is being prepared.', {exact:false})).toBeVisible();
  await expect(page.getByText('npm install --save-exact @revido-llc/kit', {exact:false})).toBeVisible();
  await expect(page.getByText('@revido-llc/kit/css', {exact:false}).first()).toBeVisible();
  await expect(page.getByText('KitProvider', {exact:false}).first()).toBeVisible();
  await expect(page.getByText(/synthetic/i)).toBeVisible();
});

test('the generation prompt has a visible keyboard focus indicator', async ({ page }) => {
  await page.goto('/');
  const prompt = page.getByRole('textbox', { name: 'What page do you want to build?' });
  await prompt.focus();
  await expect(prompt).toHaveCSS('outline-style', 'solid');
  await expect(prompt).toHaveCSS('outline-width', '3px');
});
