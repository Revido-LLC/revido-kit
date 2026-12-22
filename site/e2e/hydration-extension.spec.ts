import {test, expect} from '@playwright/test';

/** Load the page with an extension's attribute already on `target`, and collect the hydration errors React reports. */
async function loadWithAttribute(page: import('@playwright/test').Page, target:'html'|'body') {
  const errors:string[]=[];
  page.on('console', message=>{if(message.type()==='error'&&/hydrated but some attributes|hydration failed/i.test(message.text())) errors.push(message.text());});
  await page.route('**/', async route=>{
    const response=await route.fetch();
    const html=await response.text();
    const modified=html.replace(`<${target}`, `<${target} data-cap-chrome-extension-installed="true"`);
    await route.fulfill({response,body:modified});
  });
  await page.goto('/');
  return errors;
}

test('ignores the extension attribute on the document root',async({page})=>{
  const errors=await loadWithAttribute(page,'html');
  await expect(page.locator('html')).toHaveAttribute('data-cap-chrome-extension-installed','true');
  // React reports a mismatch while it hydrates, so a control that responds means any report has been made.
  const theme=page.locator('.site');
  const before=await theme.getAttribute('data-theme');
  await expect(async()=>{
    await page.getByRole('button',{name:'Toggle theme'}).click();
    await expect(theme).not.toHaveAttribute('data-theme',before??'',{timeout:1000});
  }).toPass({timeout:20000});
  expect(errors).toEqual([]);
});

test('still reports unexpected mismatches on nested elements',async({page})=>{
  const errors=await loadWithAttribute(page,'body');
  await expect.poll(()=>errors.length,{timeout:20000}).toBeGreaterThan(0);
});
