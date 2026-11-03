import {test, expect} from '@playwright/test';

test('home showcases interactive Kit components and keeps prompt actions local', async ({page})=>{
  let composeRequests=0;
  page.on('request',request=>{if(request.url().includes('/api/compose')) composeRequests++;});
  await page.goto('/');
  await expect(page.getByRole('grid',{name:'Project tasks'})).toBeVisible();
  await expect(page.getByText('Tasks completed')).toBeVisible();
  await page.getByRole('tab',{name:'Tasks'}).click();
  await expect(page.getByRole('tabpanel',{name:'Tasks'}).getByRole('grid',{name:'Project tasks'})).toBeVisible();
  await page.getByRole('radio',{name:'Mobile preview'}).click();
  await expect(page.locator('.app-preview')).toHaveClass(/preview-mobile/);
  await page.getByRole('button',{name:/Client portal/}).click();
  await expect(page.getByLabel('What page do you want to build?')).toHaveValue('Create a client portal');
  expect(composeRequests).toBe(0);
});

test('home Kit preview fits the mobile viewport', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await expect(page.getByRole('grid',{name:'Project tasks'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});

test('the Kit preview follows light and dark themes', async ({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/');
  const preview=page.locator('.app-preview');
  const light=await preview.evaluate(element=>getComputedStyle(element).backgroundColor);
  await page.getByRole('button',{name:'Toggle theme'}).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  const dark=await preview.evaluate(element=>getComputedStyle(element).backgroundColor);
  expect(dark).not.toEqual(light);
});

test('composer controls retain Kit form and action styling', async ({page})=>{
  await page.goto('/');
  const prompt=page.getByLabel('What page do you want to build?');
  await expect(prompt).toHaveCSS('border-top-width','1px');
  const button=page.getByRole('button',{name:'Generate a page'});
  await expect(button).toHaveCSS('border-radius','9999px');
  await expect(button).toBeDisabled();
});
