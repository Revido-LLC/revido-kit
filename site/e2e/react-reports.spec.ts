import {test, expect} from '@playwright/test';

// Only the development server has React's reports, such as HTML that differs from what the page draws. It compiles a page on
// its first visit, so these tests get time for that.
test.use({baseURL:'http://localhost:3187'});
test.setTimeout(240_000);

for(const path of ['/','/components','/components/button','/examples','/docs','/colors','/playground','/build','/share']) test(`React has nothing to report on ${path}`,async({page})=>{
  const reports:string[]=[];
  page.on('pageerror',error=>reports.push(error.message));
  // The server of the tests has no studio builder, so /api/* 404s by design.
  page.on('console',message=>{if(message.type()==='error'&&!message.text().startsWith('Failed to load resource')) reports.push(message.text());});
  await page.goto(path,{timeout:200_000});
  // React leaves its mark on every element it has taken over.
  await page.waitForFunction(()=>{
    const last=[...document.querySelectorAll('a[href],button')].at(-1);
    return last&&Object.keys(last).some(key=>key.startsWith('__reactFiber'));
  },undefined,{timeout:30_000});
  await page.waitForTimeout(500);
  expect(reports).toEqual([]);
});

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
