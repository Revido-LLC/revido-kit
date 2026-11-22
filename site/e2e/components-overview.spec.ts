import {expect,test,type Page} from '@playwright/test';

const cards=(page:Page)=>page.locator('.components-main a[href^="/components/"]');
const ready=(page:Page)=>page.locator('[data-thumbnail="ready"]');

test.describe('components overview',()=>{
 test('shows every category with a card per component',async({page})=>{
  await page.goto('/components');
  await expect(page.getByRole('heading',{level:1,name:'Components'})).toBeVisible();
  await expect(page.locator('.components-main h2')).toHaveText(['Actions','Forms','Data display','Navigation','Layout','Feedback','Overlays']);
  await expect(cards(page)).toHaveCount(265);
  await expect(page.locator('.components-main a[href="/components/button"]')).toContainText('examples');
 });

 test('mounts thumbnails lazily, not all at once',async({page})=>{
  await page.goto('/components');
  await expect.poll(()=>ready(page).count(),{timeout:15000}).toBeGreaterThan(0);
  await page.waitForTimeout(1500);
  const first=await ready(page).count();
  expect(first).toBeLessThanOrEqual(30);
  await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
  await expect.poll(()=>ready(page).count(),{timeout:15000}).toBeGreaterThan(first);
  await expect(cards(page)).toHaveCount(265);
 });

 test('thumbnails never take over the page while scrolling through every card',async({page})=>{
  const problems:string[]=[];
  page.on('pageerror',error=>problems.push(error.message));
  // The dev server has no studio builder, so /api/* 404s by design; everything else must load.
  page.on('console',message=>{if(message.type()==='error'&&!message.text().startsWith('Failed to load resource'))problems.push(message.text())});
  page.on('response',response=>{if(response.status()>=400&&!new URL(response.url()).pathname.startsWith('/api/'))problems.push(`${response.status()} ${response.url()}`)});
  await page.goto('/components');
  const height=await page.evaluate(()=>document.body.scrollHeight);
  const step=await page.evaluate(()=>innerHeight);
  for(let y=0;y<height;y+=step){
   await page.evaluate(top=>window.scrollTo(0,top),y);
   await page.waitForTimeout(120);
   const state=await page.evaluate(()=>({
    locked:getComputedStyle(document.body).overflow==='hidden'||getComputedStyle(document.documentElement).overflow==='hidden',
    strayDialogs:[...document.querySelectorAll('[role="dialog"]')].filter(element=>!element.closest('[data-thumbnail]')).length,
   }));
   expect(state,`at ${y}px`).toEqual({locked:false,strayDialogs:0});
  }
  expect(problems).toEqual([]);
 });

 test('fits a phone without horizontal scroll',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await page.goto('/components');
  await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight/2));
  await page.waitForTimeout(500);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 });

 test('a card opens its component',async({page})=>{
  await page.goto('/components');
  await page.locator('.components-main a[href="/components/button"]').click();
  await expect(page).toHaveURL(/\/components\/button$/);
 });
});
