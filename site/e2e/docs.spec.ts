import {expect, test, type Page} from '@playwright/test';

const block = (page: Page, name: string) => page.getByRole('figure', {name, exact: true});

test('one choice of package manager holds for every command and for the next visit', async ({page}) => {
  await page.goto('/docs');
  const managers = block(page, 'install command').getByRole('radiogroup', {name: 'Package manager for the install command'});
  await managers.getByRole('radio', {name: 'npm', exact: true}).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  await expect(managers.getByRole('radio', {name: 'pnpm'})).toBeChecked();
  const expectPnpm = async () => {
    await expect(block(page, 'install command')).toContainText('pnpm add --save-exact @revido/kit');
    await expect(block(page, 'check command')).toContainText('pnpm exec revido check');
    await expect(block(page, 'lint packages command')).toContainText('pnpm add -D eslint');
    await expect(block(page, 'search commands')).toContainText('pnpm exec revido find date range');
    await expect(block(page, 'project commands')).toContainText('pnpm dev');
    for (const code of await page.locator('figure:has([role=radiogroup][aria-label^="Package manager"]) code').allTextContents()) expect(code).not.toMatch(/^(npm|npx) /m);
  };
  await expectPnpm();
  await page.reload();
  await expectPnpm();
});

test('"On this page" goes to a part and marks where you are', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/docs');
  const list = page.getByRole('navigation', {name: 'On this page'});
  await list.getByRole('link', {name: 'Dark mode'}).click();
  await expect(page).toHaveURL(/#dark-mode$/);
  await expect(page.getByRole('heading', {name: 'Dark mode', level: 2})).toBeInViewport();
  await expect(list.locator('[aria-current=location]')).toHaveText('Dark mode');
  await page.evaluate(() => scrollTo({top: document.documentElement.scrollHeight, behavior: 'instant'}));
  await expect(list.locator('[aria-current=location]')).toHaveText('Badge');
  for (const link of await list.getByRole('link').all()) await expect(page.locator((await link.getAttribute('href'))!)).toHaveCount(1);
});

test('on a phone "On this page" is a menu that stays in reach', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/docs#first-screen');
  await expect(page.getByRole('navigation', {name: 'On this page'})).toBeHidden();
  const button = page.getByRole('button', {name: /^On this page/});
  await expect(button).toHaveText('On this page: Build a first screen');
  await expect(button).toBeInViewport();
  await button.press('Enter');
  await page.getByRole('menuitem', {name: 'Coding agents'}).click();
  const heading = page.getByRole('heading', {name: 'Use the Kit with AI agents'});
  await expect(heading).toBeInViewport();
  await expect(button).toHaveText('On this page: Coding agents');
  // The heading comes to rest below the bar, not behind it.
  await expect.poll(async () => (await heading.boundingBox())!.y - (await button.boundingBox())!.y - (await button.boundingBox())!.height).toBeGreaterThan(0);
});

test('a chosen color changes the script to copy and the pictures below it', async ({page}) => {
  await page.goto('/docs');
  const script = block(page, 'theme script');
  await expect(script).toContainText('#0F766E');
  const add = page.getByRole('button', {name: 'Add order'});
  const before = await add.evaluate(element => getComputedStyle(element).backgroundColor);
  await page.getByRole('radiogroup', {name: 'Brand color'}).getByText('Raspberry').click();
  await expect(script).toContainText('#B3264F');
  await expect.poll(() => add.evaluate(element => getComputedStyle(element).backgroundColor)).not.toBe(before);
  await expect(page.getByRole('link', {name: 'See every shade of this color'})).toHaveAttribute('href', '/colors?colors.brand=B3264F');
});

test('the first screen works, and the code under it is the same screen', async ({page}) => {
  await page.goto('/docs');
  const part = page.getByRole('region', {name: 'Build a first screen'});
  await part.getByRole('textbox', {name: 'Customer'}).fill('Ada Rowe');
  await part.getByRole('button', {name: 'Add order'}).click();
  await expect(part.getByText('Ada Rowe')).toBeVisible();
  await expect(block(page, 'first screen')).toContainText('Ben Achterberg');
  await expect(block(page, 'first screen')).toContainText('<main');
});

test('the language sample turns around for Arabic and back for English', async ({page}) => {
  await page.goto('/docs');
  const part = page.getByRole('region', {name: 'Right to left, and other languages'});
  await expect(part.locator('[dir=rtl]').getByText('الطلب PS-104')).toBeVisible();
  await part.getByText('English', {exact: true}).click();
  await expect(part.getByText('Order PS-104')).toBeVisible();
  await expect(part.locator('[dir=rtl]')).toHaveCount(0);
});

test('a wrong address suggests the page it may have meant, and finds others', async ({page}) => {
  await page.goto('/buton');
  await expect(page.getByRole('heading', {name: 'Page not found', level: 1})).toBeVisible();
  const suggestion = page.getByRole('region', {name: 'Did you mean'}).or(page.locator('section').filter({has: page.getByRole('heading', {name: 'Did you mean'})}));
  await expect(suggestion.getByRole('link', {name: 'Button', exact: true})).toHaveAttribute('href', '/components/button');
  const main = page.getByRole('main');
  await expect(main.getByRole('link', {name: 'Quickstart'})).toHaveAttribute('href', '/docs');
  const search = main.getByRole('searchbox', {name: 'Search pages and components'});
  await search.fill('calendar');
  await expect(main.getByRole('heading', {name: 'Found', exact: true})).toBeVisible();
  await search.fill('zzqqxx');
  await expect(main.getByText('Nothing found for “zzqqxx”', {exact: false})).toBeVisible();
  await expect(main.getByRole('heading', {name: 'Main pages'})).toBeVisible();
  await search.fill('calendar');
  await main.getByRole('link', {name: 'Calendar', exact: true}).click();
  await expect(page).toHaveURL(/\/components\/calendar$/);
});

test('a shared page says that it loads, and what to do when it does not', async ({page}) => {
  const paths = ['**/api/health', '**/api/studio-manifest'];
  for (const path of paths) await page.route(path, () => undefined);
  await page.goto('/share');
  const main = page.getByRole('main');
  await expect(main.getByText('Loading the shared page…')).toBeVisible();
  for (const path of paths) {
    await page.unroute(path);
    await page.route(path, route => route.fulfill({status: 404}));
  }
  await page.reload();
  await expect(main.getByRole('heading', {name: 'The shared page did not load'})).toBeVisible();
  await Promise.all([page.waitForEvent('load'), main.getByRole('button', {name: 'Try again'}).click()]);
  await expect(main.getByRole('link', {name: 'Build your own page'})).toHaveAttribute('href', '/build');
});
