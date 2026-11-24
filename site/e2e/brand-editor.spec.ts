import {expect,test} from '@playwright/test';

test('the public beta is labelled in the hero', async ({page}) => {
  await page.goto('/');
  const hero = page.getByRole('region',{name:'Build a real React workflow.'});
  await expect(hero.getByText('Public beta',{exact:true})).toBeInViewport();
});

test('heading and body font searches preview different typefaces and apply across routes', async ({page}) => {
  await page.setViewportSize({width:1130,height:960});
  await page.goto('/');
  const hero = page.getByRole('region',{name:'Make it look like you.'});
  await hero.getByRole('button',{name:'Fine-tune',exact:true}).click();
  const editor = page.getByRole('dialog',{name:'Fine-tune your brand'});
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
  await expect(hero.getByRole('heading',{name:'Make it look like you.'})).toHaveCSS('font-family',family.heading);
  await expect(page.locator('main h1')).toHaveCSS('font-family',family.heading);
  await page.goto('/docs');
  await expect(page.locator('main h1')).toHaveCSS('font-family',family.heading);
  await expect(page.locator('body')).toHaveCSS('font-family',family.body);
});

test('the editor opens from the mobile header with a contained preview and font list', async ({page}) => {
  await page.setViewportSize({width:375,height:614});
  await page.goto('/docs');
  await page.getByRole('button',{name:'Customize site theme'}).click();
  await page.getByRole('dialog',{name:'Site appearance'}).getByRole('button',{name:'Fine-tune'}).click();
  const editor = page.getByRole('dialog',{name:'Fine-tune your brand'});
  await expect(editor.getByRole('region',{name:'Brand preview'})).toBeInViewport();
  await editor.getByRole('tab',{name:'Typography'}).click();
  const heading = editor.getByRole('combobox',{name:'Heading font'});
  await heading.fill('mono');
  await page.getByRole('option',{name:/System Mono/}).click();
  await expect(heading).toHaveValue('System Mono');
  const body = editor.getByRole('combobox',{name:'Body font'});
  await body.fill('geo');
  await page.getByRole('option',{name:/DM Sans/}).click();
  await expect(body).toHaveValue('DM Sans');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await editor.getByRole('button',{name:'Cancel'}).click();
  await expect(editor).toBeHidden();
});
