import {test, expect, type Page} from '@playwright/test';
import {expectCopied} from './clipboard';

// The lower sections of the home page. PROOF_PAGE shows them on another page while they are being built.
const PAGE = process.env.PROOF_PAGE ?? '/';
const edge = (page: Page) => page.getByRole('region', {name: 'Pull the edge.'});
const agent = (page: Page) => page.getByRole('region', {name: 'Your agent hears what is wrong'});
const windowWidth = (page: Page) => edge(page).locator('[data-window]').evaluate(element => Math.round(element.getBoundingClientRect().width));
const noSidewaysScroll = (page: Page) => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

test.describe('pull the edge', () => {
  test('dragging the edge turns the table into a list and folds the filters', async ({page}) => {
    await page.setViewportSize({width: 1440, height: 900});
    await page.goto(PAGE);
    const section = edge(page);
    const handle = section.getByRole('separator', {name: 'Edge of the screen'});
    await expect(section.getByText(/^\d+ px wide$/)).toBeAttached({timeout: 30_000});
    await handle.scrollIntoViewIfNeeded();
    await expect(section.getByRole('region', {name: 'Tally'})).toBeVisible();
    await expect(section.getByRole('radio', {name: 'Late'})).toBeVisible();
    const box = (await handle.boundingBox())!;
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x, y);
    await page.mouse.down();
    await page.mouse.move(box.x - 400, y, {steps: 5});
    await page.mouse.move(box.x - 900, y, {steps: 5});
    await page.mouse.up();
    await expect.poll(() => windowWidth(page)).toBeLessThan(420);
    await expect(section.getByRole('region', {name: 'Tally'})).toBeHidden();
    await expect(section.getByRole('radio', {name: 'Late'})).toBeHidden();
    await expect(section.getByRole('button', {name: 'Filter'})).toBeVisible();
    await expect(section.getByText('The table becomes a list', {exact: true})).toBeVisible();
    // The Kit's table stacks its rows: the values of one row no longer share a line.
    const row = section.getByRole('row', {name: /Ostrava Steel/});
    const [name, due] = [await row.getByText('Ostrava Steel').boundingBox(), await row.getByText('20 Jan 2027').boundingBox()];
    expect(due!.y).toBeGreaterThan(name!.y + name!.height / 2);
  });

  test('the edge moves with the arrow keys, and the buttons set a width', async ({page}) => {
    await page.setViewportSize({width: 1440, height: 900});
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.goto(PAGE);
    const section = edge(page);
    await section.getByText('Tablet', {exact: true}).click();
    await expect.poll(() => windowWidth(page)).toBe(820);
    await section.getByRole('separator').focus();
    await page.keyboard.press('ArrowLeft');
    await expect.poll(() => windowWidth(page)).toBeLessThan(800);
    await section.getByText('Phone', {exact: true}).click();
    await expect.poll(() => windowWidth(page)).toBe(390);
    await expect(section.getByText('390 px wide')).toBeVisible();
  });

  test('the switches change the mode, the language and the rows', async ({page}) => {
    await page.setViewportSize({width: 1440, height: 900});
    await page.goto(PAGE);
    const section = edge(page);
    const row = section.getByRole('row').nth(1);
    const tall = (await row.boundingBox())!.height;
    await section.getByText('Dense rows').click();
    // The press also swaps the drawn table for the live one; a row that is just being replaced has no height yet.
    await expect.poll(async () => (await row.boundingBox())?.height ?? tall).toBeLessThan(tall);
    const light = await section.locator('[data-window]').evaluate(element => getComputedStyle(element).backgroundColor);
    await section.getByText('Dark', {exact: true}).click();
    await expect.poll(() => section.locator('[data-window]').evaluate(element => getComputedStyle(element).backgroundColor)).not.toBe(light);
    await section.getByText('Arabic, right to left').click();
    await expect(section.locator('[dir=rtl][lang=ar]')).toBeVisible();
    await expect(section.getByRole('heading', {name: 'الفواتير'})).toBeVisible();
    const [menu, table] = [await section.getByRole('region', {name: 'Tally'}).boundingBox(), await section.getByRole('grid').boundingBox()];
    expect(menu!.x).toBeGreaterThan(table!.x);
  });

  test('on a phone a slider changes the width, and an invoice opens on its own and hands the focus back', async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.goto(PAGE);
    const section = edge(page);
    await expect(section.getByRole('separator', {name: 'Edge of the screen'})).toHaveCount(0);
    await section.getByRole('row', {name: /Marlow Print/}).click();
    const back = section.getByRole('button', {name: 'Back to invoices'});
    await expect(back).toBeFocused();
    await expect(section.getByRole('grid')).toBeHidden();
    await section.getByRole('button', {name: 'Mark as paid'}).click();
    await back.click();
    const row = section.getByRole('row', {name: /Marlow Print/});
    await expect(row).toContainText('Paid');
    await expect.poll(() => section.getByRole('grid').evaluate(grid => grid.contains(document.activeElement))).toBe(true);
    await section.getByRole('slider', {name: 'Width'}).focus();
    await page.keyboard.press('End');
    await expect(section.getByText('Navigation, table and details side by side')).toBeVisible();
    await expect(section.getByRole('region', {name: 'Tally'})).toBeVisible();
    await noSidewaysScroll(page);
  });
});

test.describe('agent proof', () => {
  test('the reader steps from the request to a screen that works, and nothing moves by itself', async ({page}) => {
    await page.goto(PAGE);
    const section = agent(page);
    await expect(section.getByRole('tab', {name: 'Ask'})).toHaveAttribute('aria-selected', 'true');
    await section.getByRole('button', {name: 'Next: check'}).click();
    await expect(section.getByText('42 of 100')).toBeVisible();
    await expect(section.getByText(/No empty state: DataTable says only/)).toBeVisible();
    await section.getByRole('button', {name: 'Next: repair'}).click();
    await expect(section.getByText('Repaired 3 places in 1 file(s)')).toBeVisible();
    await section.getByRole('button', {name: 'Next: use'}).click();
    await section.getByRole('searchbox', {name: 'Search customers'}).fill('nobody');
    await expect(section.getByText('No invoices found')).toBeVisible();
    await section.getByRole('searchbox').fill('fjord');
    const download = page.waitForEvent('download');
    await section.getByRole('button', {name: 'Download invoices'}).click();
    expect((await download).suggestedFilename()).toBe('invoices.csv');
  });

  test('copies a first prompt', async ({page, context}) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(PAGE);
    await expectCopied(page, () => agent(page).getByRole('button', {name: /Copy a first prompt|Copied/}).first().click(), text => {
      expect(text).toContain('npx @revido/kit check');
      expect(text).toContain('https://kit.revido.co/llms.txt');
    });
    await expect(agent(page).getByRole('status').filter({hasText: 'Prompt copied'})).toBeAttached();
  });
});

test('the end of the page copies exact commands and fits a phone', async ({page, context}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({width: 390, height: 844});
  await page.goto(PAGE);
  const start = page.getByRole('region', {name: 'Start with what you have.'});
  await expectCopied(page, () => start.locator('button').first().click(), text => expect(text).toMatch(/^npm install --save-exact @revido\/kit@\d+\.\d+\.\d+\nnpx @revido\/kit init$/));
  await expect(start.getByRole('link', {name: 'Read the quickstart'})).toHaveAttribute('href', '/docs');
  await noSidewaysScroll(page);
});
