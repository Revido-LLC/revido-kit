import {expect,test,type Page} from '@playwright/test';
import registry from '@revido/kit/registry.json' with {type:'json'};

// The index lists each real component once in its job section (Start here repeats twelve of them as a shortcut) and
// folds the registry's parts under their parents, so "a card per component" means a card per component with a preview.
const realComponents=registry.components.filter(component=>component.hasPreview).length;
const cards=(page:Page)=>page.locator('.components-main section[data-job] a[href^="/components/"]');
const ready=(page:Page)=>page.locator('[data-thumbnail="ready"]');

test.describe('components overview',()=>{
 test('shows every job with a card per real component',async({page})=>{
  await page.goto('/components');
  await expect(page.getByRole('heading',{level:1,name:'Components'})).toBeVisible();
  await expect(page.locator('.components-main section[data-job] h2')).toHaveText(['Take actions','Collect input','Show records','Chart and measure','Chat and assistants','Navigate','Structure a page','Give feedback and status','Layer on top']);
  await expect(cards(page)).toHaveCount(realComponents);
  await expect(page.locator('.components-main section[data-job] a[href="/components/button"]')).toContainText('examples');
 });

 test('mounts thumbnails lazily, not all at once',async({page})=>{
  await page.goto('/components');
  await expect.poll(()=>ready(page).count(),{timeout:15000}).toBeGreaterThan(0);
  await page.waitForTimeout(1500);
  const first=await ready(page).count();
  expect(first).toBeLessThanOrEqual(30);
  await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
  await expect.poll(()=>ready(page).count(),{timeout:15000}).toBeGreaterThan(first);
  await expect(cards(page)).toHaveCount(realComponents);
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

 test('centers the LauncherButton even when its natural width exceeds the thumbnail',async({page})=>{
  await page.setViewportSize({width:1130,height:960});
  await page.goto('/components');
  const card=page.locator('.components-card').filter({has:page.getByRole('link',{name:/^LauncherButton/})});
  // Its card sits below the Start here row now, so bring it near the viewport for the preview to mount.
  await card.scrollIntoViewIfNeeded();
  const thumbnail=card.locator('[data-thumbnail]');
  const launcher=thumbnail.locator('[data-slot="launcher-button"]');
  await expect(launcher).toBeVisible();
  for (const width of [1130,375]) {
   await page.setViewportSize({width,height:960});
   const frame=(await thumbnail.boundingBox())!;
   const button=(await launcher.boundingBox())!;
   expect(button.x+button.width/2).toBeCloseTo(frame.x+frame.width/2,0);
   expect(Math.abs(button.y+button.height/2-(frame.y+frame.height/2))).toBeLessThanOrEqual(1);
   expect(button.x).toBeGreaterThan(frame.x);
   expect(button.x+button.width).toBeLessThan(frame.x+frame.width);
  }
 });

 test('scales a tall address form to fit in its thumbnail',async({page})=>{
  await page.goto('/components');
  const card=page.locator('.components-card').filter({has:page.getByRole('link',{name:/^AddressFields/})});
  await card.scrollIntoViewIfNeeded();
  const thumbnail=card.locator('[data-thumbnail]');
  const address=thumbnail.locator('[data-slot="address-fields"]');
  await expect(address).toBeVisible();
  await expect.poll(async()=>{
   const frame=(await thumbnail.boundingBox())!;
   const form=(await address.boundingBox())!;
   return form.y>=frame.y && form.y+form.height<=frame.y+frame.height;
  }).toBe(true);
 });

 test('a card opens its component',async({page})=>{
  await page.goto('/components');
  await page.locator('.components-main section[data-job] a[href="/components/button"]').click();
  await expect(page).toHaveURL(/\/components\/button$/);
 });
});
