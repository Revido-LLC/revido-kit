import { test, expect } from '@playwright/test';

test('searches components with an accessible empty state', async ({ page }) => {
  await page.goto('/components/button');
  // The component pages have a sidebar with its own search (the index filters in its toolbar instead); scope to the sidebar.
  const search = page.locator('aside[data-slot="sidebar"]').getByRole('searchbox', { name: 'Search components' });
  await search.fill('badge');
  await expect(page.getByRole('link', { name: /badge/i }).first()).toBeVisible();
  await search.fill('not-a-real-component-xyz');
  await expect(page.getByText('No components found.')).toBeVisible();
  await search.fill('');
  // Clearing brings the job sections back.
  await expect(page.locator('aside[data-slot="sidebar"]').getByRole('button', { name: 'Take actions', exact: true })).toBeVisible();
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
  await expect(page.getByRole('link', { name: /Get the Next.js starter/ })).toHaveAttribute('href', 'https://github.com/Revido-LLC/revido-kit-starter-public');
  await expect(page.getByText('npm install --save-exact @revido-llc/kit@0.14.0', {exact:true})).toBeVisible();
  await expect(page.getByText(/the local catalog may show upcoming APIs/i)).toBeVisible();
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
  await page.goto('/build');
  const prompt = page.getByRole('textbox', { name: 'What page do you want to build?' });
  const composer = page.locator('[data-slot="chat-composer-shell"]');
  const idle = await composer.evaluate(el => getComputedStyle(el).boxShadow);
  await page.getByRole('button',{name:'New chat'}).focus();
  for (let i = 0; i < 20 && !(await prompt.evaluate(el => el === document.activeElement)); i++) {
    await page.keyboard.press('Tab');
  }
  await expect(prompt).toBeFocused();
  await expect.poll(()=>composer.evaluate(el=>getComputedStyle(el).boxShadow)).not.toBe(idle);
});

test('page headings use the homepage display font at phone widths', async ({ page }) => {
  await page.setViewportSize({width: 320,height: 780});
  await page.goto('/');
  const family = await page.locator('main > section h1').first().evaluate(el=>getComputedStyle(el).fontFamily);
  for (const route of ['/components', '/components/record-property-bar-end', '/examples', '/docs', '/build', '/share']) {
    await page.goto(route);
    const title=page.locator('main h1').first();
    await expect(title).toHaveCSS('font-family',family);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),route).toBe(true);
  }
});
