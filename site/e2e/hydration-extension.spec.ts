import {test, expect} from '@playwright/test';

async function checkHydration(page: import('@playwright/test').Page, target:'html'|'body') {
  const errors:string[]=[];
  page.on('console', message=>{if(message.type()==='error') errors.push(message.text());});
  await page.route('**/', async route=>{
    const response=await route.fetch();
    const html=await response.text();
    const modified=html.replace(`<${target}`, `<${target} data-cap-chrome-extension-installed="true"`);
    await route.fulfill({response,body:modified});
  });
  await page.goto('/');
  await expect(page.getByRole('button',{name:'Toggle theme'})).toBeVisible();
  await page.waitForTimeout(500);
  return errors.filter(error=>/hydrated but some attributes|hydration failed/i.test(error));
}

test('ignores the extension attribute on the document root',async({page})=>{
  expect(await checkHydration(page,'html')).toEqual([]);
});

test('still reports unexpected mismatches on nested elements',async({page})=>{
  expect((await checkHydration(page,'body')).length).toBeGreaterThan(0);
});
