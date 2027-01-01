import {expect,test,type Page} from '@playwright/test';

/** The one way in, from the header of any page. */
async function openEditor(page: Page) {
  await page.getByRole('button',{name:'Customize site theme'}).click();
  await page.getByRole('dialog',{name:'Site appearance'}).getByRole('button',{name:'Fine-tune'}).click();
  return page.getByRole('dialog',{name:'Fine-tune your brand'});
}

test('heading and body font searches preview different typefaces and apply across routes', async ({page}) => {
  // The built site, so a dev server that compiles a page for the first time cannot stall it.
  await page.setViewportSize({width:1130,height:960});
  await page.goto('http://localhost:3188/');
  const editor = await openEditor(page);
  const preview = editor.getByRole('region',{name:'Brand preview'});
  const family = {heading: /instrument.?serif/i, body: /dm.?sans/i};
  await expect(editor.getByRole('button',{name:'Accent color'})).toBeVisible();
  await editor.getByRole('tab',{name:'Typography'}).click();
  const heading = editor.getByRole('combobox',{name:'Heading font'});
  await heading.fill('serif');
  await page.getByRole('option',{name:/Instrument Serif/}).click();
  await expect(heading).toHaveValue('Instrument Serif');
  await expect(preview.getByRole('heading')).toHaveCSS('font-family',family.heading);
  const body = editor.getByRole('combobox',{name:'Body font'});
  await body.fill('geo');
  const dmSans = page.getByRole('option',{name:/DM Sans/});
  await expect(dmSans.locator('[data-slot=option-leading]')).toHaveText('Aa');
  await dmSans.click();
  await expect(body).toHaveValue('DM Sans');
  await expect(preview).toHaveCSS('font-family',family.body);
  await editor.getByRole('button',{name:'Apply style'}).click();
  await expect(editor).toBeHidden();
  await expect(page.locator('main h1')).toHaveCSS('font-family',family.heading);
  await page.goto('http://localhost:3188/docs');
  await expect(page.locator('main h1')).toHaveCSS('font-family',family.heading);
  await expect(page.locator('body')).toHaveCSS('font-family',family.body);
});

test('the editor opens from the mobile header with a contained preview and font list', async ({page}) => {
  await page.setViewportSize({width:375,height:614});
  await page.goto('/docs');
  const editor = await openEditor(page);
  await expect(editor.getByRole('region',{name:'Brand preview'})).toBeInViewport();
  await editor.getByRole('tab',{name:'Typography'}).click();
  const heading = editor.getByRole('combobox',{name:'Heading font'});
  await heading.fill('mono');
  await page.getByRole('option',{name:/System Mono/}).click();
  await expect(heading).toHaveValue('System Mono');
  const body = editor.getByRole('combobox',{name:'Body font'});
  // Both fields are in full view, so opening one never scrolls the dialog, which would close the list again.
  await expect(body).toBeInViewport({ratio:1});
  await body.fill('geo');
  await page.getByRole('option',{name:/DM Sans/}).click();
  await expect(body).toHaveValue('DM Sans');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await editor.getByRole('button',{name:'Cancel'}).click();
  await expect(editor).toBeHidden();
});

test('a preset and the preview mode change the preview, and cancel leaves the site alone', async ({page}) => {
  await page.goto('/docs');
  const ground = () => page.locator('body').evaluate(body => getComputedStyle(body).getPropertyValue('--primary'));
  const before = await ground();
  const editor = await openEditor(page);
  const preview = editor.getByRole('region',{name:'Brand preview'});
  const primary = () => preview.evaluate(element => getComputedStyle(element).getPropertyValue('--primary'));
  const first = await primary();
  const preset = editor.getByRole('group',{name:'Brand presets'}).locator('button[aria-pressed=false]').last();
  await preset.click();
  await expect.poll(primary).not.toBe(first);
  await preview.getByRole('radio',{name:'Dark'}).click();
  await expect(preview).toHaveCSS('color-scheme','dark');
  await editor.getByRole('button',{name:'Cancel'}).click();
  await expect(editor).toBeHidden();
  expect(await ground()).toBe(before);
});
