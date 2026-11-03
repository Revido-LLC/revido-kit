import {expect,test} from '@playwright/test';

test('composer uses a labelled field, keeps its draft, and explains unavailable generation',async({page})=>{
  await page.route('**/api/health',route=>route.fulfill({status:503,body:''}));
  await page.route('**/api/studio-manifest',route=>route.fulfill({status:503,body:''}));
  await page.goto('/build');
  const prompt=page.getByRole('textbox',{name:'What page do you want to build?'});
  await prompt.fill('A client directory');
  await expect(page.getByRole('button',{name:'Generate a page'})).toBeDisabled();
  await expect(page.getByText('Page generation is being connected.')).toBeVisible();
  await page.reload();
  await expect(prompt).toHaveValue('A client directory');
});
