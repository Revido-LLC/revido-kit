import {expect,test} from '@playwright/test';

test('invoice review saves the reference and status from the public gallery', async ({page}) => {
  await page.goto('/examples');
  const workflows = page.getByRole('region',{name:'Run a workflow.'});
  await workflows.getByRole('link',{name:'Try invoice review'}).click();
  await expect(page).toHaveURL(/\/examples\/invoice-review$/);
  await expect(page.getByRole('heading',{name:'Invoice review',level:1})).toBeVisible();
  const invoice = page.getByRole('row',{name:/INV-1042/});
  await invoice.getByRole('rowheader').click();
  const drawer = page.getByRole('dialog',{name:'Review INV-1042'});
  await drawer.getByRole('textbox',{name:'Billing reference'}).fill('PO-2026');
  await drawer.getByRole('button',{name:/Invoice status/}).click();
  await page.getByRole('option',{name:'Ready to send'}).click();
  await drawer.getByRole('button',{name:'Save invoice'}).click();
  await expect(invoice.getByRole('gridcell',{name:'Ready to send'})).toBeVisible();
  await invoice.getByRole('rowheader').press('Enter');
  await expect(drawer.getByRole('textbox',{name:'Billing reference'})).toHaveValue('PO-2026');
});

test('event explorer filters on mobile and opens the matching event properties', async ({page}) => {
  await page.setViewportSize({width:390,height:760});
  await page.goto('/examples/event-explorer');
  const search = page.getByRole('searchbox',{name:'Search events'});
  await search.fill('missing');
  await expect(page.getByText('No matching events.')).toBeVisible();
  await search.fill('/signup');
  const grid = page.getByRole('grid',{name:'Analytics events'});
  await expect(grid.getByRole('rowheader')).toHaveCount(1);
  const event = grid.getByRole('rowheader',{name:'Trial started'});
  await event.press('Enter');
  const drawer = page.getByRole('dialog',{name:'Trial started'});
  await expect(drawer.getByText('Chrome')).toBeVisible();
  await expect(drawer.getByText('/signup')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(event).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('monitor settings updates an interval and pauses a sample monitor', async ({page}) => {
  await page.setViewportSize({width:390,height:760});
  await page.goto('/examples/monitor-settings');
  const monitor = page.getByRole('row',{name:'Public API'});
  const drawer = page.getByRole('dialog',{name:'Public API settings'});
  await expect(async () => {
    await monitor.getByRole('rowheader').click();
    await expect(drawer).toBeVisible({timeout:1200});
  }).toPass({timeout:10000});
  await drawer.getByLabel('Check interval (seconds)').fill('180');
  await drawer.getByText('Monitoring enabled',{exact:true}).click();
  await expect(drawer.getByRole('checkbox',{name:'Monitoring enabled'})).not.toBeChecked();
  await drawer.getByRole('button',{name:'Save settings'}).click();
  await expect(drawer).toBeHidden();
  await expect(monitor.getByRole('gridcell',{name:'180 sec'})).toBeVisible();
  await expect(monitor.getByRole('gridcell',{name:'Paused'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('an example links to the components it is built with, and those pages link back', async ({page}) => {
  await page.goto('/examples/event-explorer');
  const builtWith = page.getByRole('region',{name:'Components in this example'});
  await expect(builtWith.getByRole('link')).toHaveText(['DataTable','SearchField','Sheet','Badge']);
  await builtWith.getByRole('link',{name:'SearchField'}).click();
  await expect(page).toHaveURL(/\/components\/search-field$/);
  const usedIn = page.getByRole('region',{name:'See it in a working example'});
  await expect(usedIn.getByRole('link')).toHaveText(['Event explorer']);
  await expect(usedIn.getByRole('link',{name:'Event explorer'})).toHaveAttribute('href','/examples/event-explorer');
});

test('components no example uses do not get an empty examples section', async ({page}) => {
  await page.goto('/components/popover');
  await expect(page.getByRole('heading',{level:1})).toBeVisible();
  await expect(page.getByRole('region',{name:'See it in a working example'})).toHaveCount(0);
});
