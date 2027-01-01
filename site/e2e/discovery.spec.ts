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
  await expect(page.locator('aside[data-slot="sidebar"]').getByRole('heading', { name: 'Take actions', exact: true })).toBeVisible();
});

test('mobile navigation exposes component, example and documentation links', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('banner').getByRole('button', { name: 'Open navigation' }).click();
  const navigation = page.getByRole('navigation', { name: 'Mobile navigation' });
  await expect(navigation.getByRole('link', { name: 'Components' })).toBeVisible();
  await navigation.getByRole('link', { name: 'Examples' }).click();
  await expect(page).toHaveURL(/\/examples\/?$/);
});

test('documentation explains setup and prototype scope honestly', async ({ page }) => {
  await page.goto('/docs');
  const main = page.getByRole('main');
  await expect(main.getByRole('link', { name: 'public npm registry' })).toHaveAttribute('href', 'https://www.npmjs.com/package/@revido/kit');
  await expect(main.getByRole('link', { name: /Get the Next.js starter/ })).toHaveAttribute('href', 'https://github.com/Revido-LLC/revido-kit-starter-public');
  // Only a build with a verified release names a version; any other says that it installs the public release.
  await expect(main.getByRole('figure', { name: 'install command', exact: true }).locator('code')).toHaveText('npm install --save-exact @revido/kit\nnpx @revido/kit init');
  await expect(main.getByText('A component on this site can be newer than that release.')).toBeVisible();
  await expect(main.getByRole('figure', { name: 'global stylesheet', exact: true })).toContainText('@import "@revido/kit/css";');
  await expect(main.getByRole('figure', { name: 'provider', exact: true })).toContainText('NextKitProvider');
  await expect(main.getByText(/synthetic/i)).toBeVisible();
});

test('documentation tells AI agents where to read the Kit', async ({ page }) => {
  await page.goto('/docs#coding-agents');
  const agents = page.getByRole('region', { name: 'Use the Kit with AI agents' });
  await expect(agents.getByRole('heading', { level: 2 })).toBeInViewport();
  await expect(agents.getByRole('link', { name: 'llms.txt' })).toHaveAttribute('href', '/llms.txt');
  await expect(agents.getByText('Use with AI', { exact: true })).toBeVisible();
  await expect(agents.getByRole('figure', { name: 'prompt for your agent' })).toContainText('https://kit.revido.co/llms.txt');
});

test('the generation prompt has a visible keyboard focus indicator', async ({ page }) => {
  await page.goto('/build');
  const prompt = page.getByRole('textbox', { name: 'What page do you want to build?' });
  /** The line of the field in the Kit's focus color, and a ring of at least 2px around it. */
  const ring = () => prompt.evaluate(el => {
    const probe = el.ownerDocument.body.appendChild(el.ownerDocument.createElement('i'));
    probe.style.color = getComputedStyle(el).getPropertyValue('--ring');
    const focusColor = getComputedStyle(probe).color;
    probe.remove();
    const {borderColor, boxShadow} = getComputedStyle(el);
    const around = boxShadow.split(/,(?![^(]*\))/).filter(shadow => !shadow.includes('inset') && !/rgba\(0, 0, 0, 0\)/.test(shadow));
    const widest = Math.max(0, ...around.map(shadow => Number(/(\S+)px$/.exec(shadow.trim())?.[1] ?? 0)));
    return {line: borderColor === focusColor, ring: widest >= 2};
  });
  expect(await ring()).toEqual({line: false, ring: false});
  for (let i = 0; i < 40 && !(await prompt.evaluate(el => el === document.activeElement)); i++) {
    await page.keyboard.press('Tab');
  }
  await expect(prompt).toBeFocused();
  await expect.poll(ring).toEqual({line: true, ring: true});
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
