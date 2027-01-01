import {test, expect} from '@playwright/test';

/** Load the page with an extension's attribute already on `target`, and collect the hydration errors React reports. */
async function loadWithAttribute(page: import('@playwright/test').Page, target:'html'|'body') {
  const errors:string[]=[];
  page.on('console', message=>{if(message.type()==='error'&&/hydrated but some attributes|hydration failed/i.test(message.text())) errors.push(message.text());});
  // As an extension does it: on the element itself, as soon as it is there. Changed HTML from `page.route` comes from no
  // address, and a new Chromium keeps such a page away from the dev server's socket, which Next.js waits for.
  await page.addInitScript(name=>{
    const mark=()=>{
      const element=document.querySelector(name);
      element?.setAttribute('data-cap-chrome-extension-installed','true');
      return Boolean(element);
    };
    if(!mark()) new MutationObserver((_,observer)=>{if(mark())observer.disconnect();}).observe(document,{childList:true,subtree:true});
  },target);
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
