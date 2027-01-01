import {expect, test, type Page} from '@playwright/test';

/** The app inside the frame of its example page, once it reacts to people. */
const frameOf = async (page: Page) => {
  const app = page.frameLocator('iframe');
  await expect(app.locator('[data-example-app][data-ready=true]')).toBeVisible({timeout: 20_000});
  // The frame can be taller than the window, and a menu in it may open below the fold.
  await page.locator('iframe').evaluate(frame => frame.scrollIntoView({block: 'center'}));
  return app;
};
const openApp = async (page: Page, slug: string, query = '') => {
  await page.goto(`/examples/${slug}/app${query}`);
  await expect(page.locator('[data-example-app][data-ready=true]')).toBeVisible();
};
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test('invoice review saves the reference and status from the public gallery', async ({page}) => {
  await page.goto('/examples');
  await page.getByRole('region', {name: 'Run an app'}).getByRole('link', {name: 'Open invoice review'}).click();
  await expect(page).toHaveURL(/\/examples\/invoice-review$/);
  await expect(page.getByRole('heading', {name: 'Invoice review', level: 1})).toBeVisible();
  const app = await frameOf(page);
  const invoice = app.getByRole('row', {name: 'Cedar & Pine'});
  await invoice.getByRole('rowheader').click();
  const drawer = app.getByRole('dialog', {name: 'Review INV-1042'});
  await drawer.getByRole('textbox', {name: 'Billing reference'}).fill('PO-2026');
  await drawer.getByRole('button', {name: /Invoice status/}).click();
  await app.getByRole('option', {name: 'Ready to send'}).click();
  await drawer.getByRole('button', {name: 'Save invoice'}).click();
  await expect(invoice.getByRole('gridcell', {name: 'Ready to send'})).toBeVisible();
  await invoice.getByRole('rowheader').press('Enter');
  await expect(drawer.getByRole('textbox', {name: 'Billing reference'})).toHaveValue('PO-2026');
});

test('event explorer filters on mobile and opens the matching event properties', async ({page}) => {
  await page.setViewportSize({width: 390, height: 760});
  await openApp(page, 'event-explorer');
  const search = page.getByRole('searchbox', {name: 'Search events'});
  await search.fill('missing');
  await expect(page.getByText('No matching events')).toBeVisible();
  await search.fill('/signup');
  const grid = page.getByRole('grid', {name: 'Analytics events'});
  await expect(grid.getByRole('rowheader')).toHaveCount(1);
  const event = grid.getByRole('rowheader', {name: 'Trial started'});
  await event.press('Enter');
  const drawer = page.getByRole('dialog', {name: 'Trial started'});
  await expect(drawer.getByText('Chrome')).toBeVisible();
  await expect(drawer.getByText('/signup')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(event).toBeFocused();
  expect(await fits(page)).toBe(true);
});

test('monitor settings updates an interval and pauses a sample monitor', async ({page}) => {
  await page.setViewportSize({width: 390, height: 760});
  await openApp(page, 'monitor-settings');
  const monitor = page.getByRole('row', {name: 'Public API'});
  const drawer = page.getByRole('dialog', {name: 'Public API settings'});
  await expect(async () => {
    await monitor.getByRole('rowheader').click();
    await expect(drawer).toBeVisible({timeout: 1200});
  }).toPass({timeout: 10000});
  await drawer.getByRole('textbox', {name: 'Check interval (seconds)'}).fill('180');
  await drawer.getByText('Monitoring enabled', {exact: true}).click();
  await expect(drawer.getByRole('checkbox', {name: 'Monitoring enabled'})).not.toBeChecked();
  await drawer.getByRole('button', {name: 'Save settings'}).click();
  await expect(drawer).toBeHidden();
  await expect(monitor.getByRole('gridcell', {name: '180 sec'})).toBeVisible();
  await expect(monitor.getByRole('gridcell', {name: 'Paused'})).toBeVisible();
  expect(await fits(page)).toBe(true);
});

test('settings points at what is wrong, keeps the rest, and saves once it is right', async ({page}) => {
  await openApp(page, 'settings');
  const name = page.getByRole('textbox', {name: 'Studio name'});
  await name.fill('');
  await page.getByRole('textbox', {name: 'Website'}).fill('https://wrong');
  await page.getByRole('button', {name: 'Save changes'}).click();
  await expect(name).toBeFocused();
  await expect(page.getByText('Write the name customers know.')).toBeVisible();
  await expect(page.getByText('2 fields need your attention')).toBeVisible();
  await name.fill('Ash Glaze');
  await expect(page.getByText('One field needs your attention')).toBeVisible();
  await page.getByRole('textbox', {name: 'Website'}).fill('ashglaze.example');
  await page.getByRole('button', {name: 'Save changes'}).click();
  await expect(page.getByText('Studio saved')).toBeVisible();
  await expect(page.getByRole('button', {name: 'Save changes'})).toHaveCount(0);
  await name.fill('Something else');
  await page.getByRole('button', {name: 'Discard'}).click();
  await expect(name).toHaveValue('Ash Glaze');
});

test('a driver hands a parcel to a neighbor on a phone, and can undo it', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await openApp(page, 'delivery');
  await page.getByRole('button', {name: 'I am here'}).click();
  await page.getByText('Roll of paper, 2 m').click();
  await expect(page.getByRole('button', {name: '1 parcel to mark'})).toBeDisabled();
  await page.getByText('Small box').click();
  await page.getByRole('button', {name: 'Hand over'}).click();
  const sheet = page.getByRole('dialog', {name: 'Who has it now?'});
  await sheet.getByText('A neighbor').click();
  await sheet.getByRole('button', {name: 'Done, next stop'}).click();
  await expect(sheet.getByText('Which number? The customer has to find it.')).toBeVisible();
  await sheet.getByRole('textbox', {name: 'House number'}).fill('120');
  await sheet.getByRole('button', {name: 'Done, next stop'}).click();
  await expect(page.getByRole('heading', {name: 'Tulip Court 7'})).toBeVisible();
  await expect(page.getByText('3 of 7 stops')).toBeVisible();
  await page.getByRole('button', {name: 'Undo'}).click();
  await expect(page.getByRole('heading', {name: 'Canal Row 118'})).toBeVisible();
  for (const place of ['Route', 'Office', 'Me']) expect((await page.getByRole('navigation', {name: 'Main'}).getByRole('button', {name: place}).boundingBox())!.height).toBeGreaterThanOrEqual(44);
});

test('a task moves to another column from its menu, without a mouse', async ({page}) => {
  await openApp(page, 'projects');
  await page.getByRole('button', {name: 'Actions for Trail conditions on the map'}).press('Enter');
  await page.getByRole('menuitem', {name: 'Move to In progress'}).press('Enter');
  const lane = page.getByRole('region', {name: /In progress/}).or(page.getByRole('group', {name: /In progress/})).first();
  await expect(lane.getByText('Trail conditions on the map')).toBeVisible();
});

test('the theme switch changes the app and keeps what was typed', async ({page}) => {
  await page.goto('/examples/clinic');
  const app = await frameOf(page);
  const root = app.locator('[data-example-app]');
  const reason = app.getByRole('textbox', {name: 'Reason'});
  await reason.fill('Sore ankle');
  const color = () => reason.evaluate(element => getComputedStyle(element).color);
  const before = await color();
  const theme = page.getByRole('radiogroup', {name: 'Theme'});
  await theme.getByText('Dark').click();
  await expect(root).toHaveAttribute('data-look', 'other');
  await expect(reason).toHaveValue('Sore ankle');
  expect(await color()).not.toBe(before);
  await theme.getByText('Kit default').click();
  await expect(root).toHaveAttribute('data-look', 'kit');
  await expect(page.getByRole('link', {name: 'Full screen'})).toHaveAttribute('href', '/examples/clinic/app?look=kit');
});

test('the page can show an app that loads, is empty or failed, and trying again brings the data', async ({page}) => {
  await page.goto('/examples/finance');
  const app = await frameOf(page);
  await expect(app.getByRole('heading', {name: 'Latest payments'})).toBeVisible();
  const state = page.getByRole('button', {name: /State of the data/});
  await state.click();
  await page.getByRole('option', {name: 'Error'}).click();
  await app.getByRole('button', {name: 'Try again'}).click();
  await expect(app.locator('[data-example-app]')).toHaveAttribute('data-state', 'loading');
  await expect(app.getByRole('heading', {name: 'Latest payments'})).toBeVisible();
  await expect(state).toContainText('With data');
});

for (const slug of ['projects', 'clinic', 'finance', 'support', 'inbox', 'invoice-review', 'event-explorer', 'monitor-settings', 'settings', 'delivery']) {
  test(`${slug} has all its states, and fits a phone`, async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    await openApp(page, slug, '?state=error');
    await expect(page.getByRole('button', {name: 'Try again'})).toBeVisible();
    await openApp(page, slug, '?state=empty');
    await expect(page.locator('[data-example-app][data-state=empty]')).toBeVisible();
    await expect(page.locator('[data-slot=empty-state]').first()).toBeVisible();
    await openApp(page, slug, '?look=other');
    await expect(page.locator('[data-example-app][data-look=other]')).toBeVisible();
    // No part of the app is wider than the phone unless it can scroll there.
    expect(await page.evaluate(() => {
      const scrolls = (element: Element | null): boolean => Boolean(element) && (/auto|scroll/.test(getComputedStyle(element!).overflowX) && element!.scrollHeight <= element!.clientHeight + 1 || scrolls(element!.parentElement));
      return [...document.querySelectorAll('[data-example-app] :is(button,input,textarea,[data-slot=card])')].filter(element => {
        const box = element.getBoundingClientRect();
        return box.width > 1 && box.right > innerWidth + 1 && !scrolls(element.parentElement);
      }).map(element => element.outerHTML.slice(0, 120));
    })).toEqual([]);
  });
}

test('the app alone fills the window without the site around it', async ({page}) => {
  await openApp(page, 'projects');
  await expect(page.getByRole('navigation', {name: 'Main navigation'})).toBeHidden();
  await expect(page.locator('.site-footer')).toBeHidden();
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
});

test('the code is split into files and copied whole', async ({page, context}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/examples/settings');
  const code = page.getByRole('region', {name: 'The code'});
  await code.getByRole('tab', {name: 'studio-form.tsx'}).click();
  await expect(code.getByRole('tabpanel')).toContainText('export function StudioForm');
  await code.getByRole('button', {name: 'Copy file'}).click();
  await expect(code.getByRole('button', {name: 'Copied', exact: true})).toBeVisible();
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  expect(await clipboard()).toMatch(/^'use client';[\s\S]*export function StudioForm/);
  await code.getByRole('button', {name: 'Copy all files'}).click();
  await expect(code.getByRole('button', {name: 'Copied all files'})).toBeVisible();
  for (const file of ['settings/app.tsx', 'settings/theme.ts', 'shared.tsx']) expect(await clipboard()).toContain(`// ${file}\n`);
  await code.getByRole('button', {name: 'Copy for your agent'}).click();
  await expect(code.getByRole('button', {name: 'Copied for your agent'})).toBeVisible();
  expect(await clipboard()).toContain('https://kit.revido.co/llms.txt');
});

test('an example links to the components it is built with, and those pages link back', async ({page}) => {
  await page.goto('/examples/event-explorer');
  const builtWith = page.getByRole('region', {name: 'Components in this example'});
  await expect(builtWith.getByRole('link')).toHaveText(['DataTable', 'SearchField', 'Sheet', 'BarChart', 'SegmentedControl', 'DescriptionList', 'Meter', 'StatCard', 'Switch', 'Badge']);
  await builtWith.getByRole('link', {name: 'SearchField'}).click();
  await expect(page).toHaveURL(/\/components\/search-field$/);
  const usedIn = page.getByRole('region', {name: 'See it in a working example'});
  await expect(usedIn.getByRole('link')).toHaveText(['Event explorer']);
  await expect(usedIn.getByRole('link', {name: 'Event explorer'})).toHaveAttribute('href', '/examples/event-explorer');
});

test('components no example uses do not get an empty examples section', async ({page}) => {
  await page.goto('/components/popover');
  await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  await expect(page.getByRole('region', {name: 'See it in a working example'})).toHaveCount(0);
});
