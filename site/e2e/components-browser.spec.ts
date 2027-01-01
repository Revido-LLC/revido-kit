import {expect,test,type Page} from '@playwright/test';
import registry from '@revido/kit/registry.json' with {type:'json'};
import {jobNeighbors,railOrder,toIndexComponents} from '../src/features/catalog/index-model';

const SECTIONS=['Take actions','Collect input','Show records','Chart and measure','Chat and assistants','Navigate','Structure a page','Give feedback and status','Layer on top'];
const items=toIndexComponents(registry.components);
const rail=(page:Page)=>page.locator('aside[data-slot="sidebar"]');
const section=(page:Page,name:string)=>rail(page).getByRole('heading',{name,exact:true});
// A component with parts is announced as "Button, 1 part", so rail links are found by destination, not by exact name.
const railLink=(page:Page,slug:string)=>rail(page).locator(`a[href="/components/${slug}"]`);
const search=(page:Page)=>rail(page).getByRole('searchbox',{name:'Search components'});

test.describe('components browser sidebar',()=>{
 test('lists every job with its components',async({page})=>{
  await page.goto('/components');
  for(const name of SECTIONS)await expect(section(page,name)).toBeVisible();
  await expect(railLink(page,'button')).toBeVisible();
  await expect(rail(page).locator('a[href^="/components/"]')).toHaveCount(items.filter(item=>!item.isPart).length);
  await expect(rail(page).locator('[aria-expanded]')).toHaveCount(0);
 });

 test('reveals the current component for a deep link',async({page})=>{
  await page.goto('/components/calendar');
  const current=railLink(page,'calendar');
  await expect(current).toHaveAttribute('aria-current','page');
  await expect(current).toBeInViewport();
 });

 test('the rail stands on the page\'s own ground, without a line, and marks the current name in the brand color',async({page})=>{
  await page.goto('/components/calendar');
  await expect(rail(page)).toHaveCSS('border-inline-end-width','0px');
  const ground=await page.locator('.site').evaluate(el=>getComputedStyle(el).backgroundColor);
  await expect(rail(page).locator('.catalog-sidebar')).toHaveCSS('background-color',ground);
  const brand=await rail(page).evaluate(el=>{const probe=el.appendChild(document.createElement('i'));probe.style.color='var(--primary-text)';const color=getComputedStyle(probe).color;probe.remove();return color});
  await expect(railLink(page,'calendar')).toHaveCSS('color',brand);
  await expect(railLink(page,'button')).not.toHaveCSS('color',brand);
  // Plain sentence-case headings, not small capitals.
  await expect(section(page,'Collect input')).toHaveCSS('text-transform','none');
 });

  // The index offers no rail search (its toolbar filters instead), so the rail search is exercised on a detail page.
 test('search filters the sidebar and clearing restores it',async({page})=>{
  const problems:string[]=[];
  page.on('pageerror',error=>problems.push(error.message));
  // The dev server has no studio builder, so /api/* 404s by design; every other failure still counts.
  page.on('console',message=>{if(message.type()==='error'&&!message.text().startsWith('Failed to load resource'))problems.push(message.text())});
  page.on('response',response=>{if(response.status()>=400&&!new URL(response.url()).pathname.startsWith('/api/'))problems.push(`${response.status()} ${response.url()}`)});
  await page.goto('/components/button');
  // Typing before the page hydrates never reaches React, so retry the first search until the results appear.
  await expect(async()=>{
   await search(page).fill('badge');
   await expect(railLink(page,'badge')).toBeVisible({timeout:1500});
  }).toPass({timeout:20000});
  await expect(section(page,'Take actions')).toHaveCount(0);
  await search(page).fill('zzzzqq');
  await expect(page.getByText('No components found.')).toBeVisible();
  for(const awkward of ['(*[\\','<script>alert(1)</script>','x'.repeat(300)]){
   await search(page).fill(awkward);
   await expect(rail(page)).toBeVisible();
  }
  await search(page).fill('');
  await expect(section(page,'Take actions')).toBeVisible();
  expect(problems).toEqual([]);
 });

 test('keeps its place from one component to the next',async({page})=>{
  await page.goto('/components/select');
  const box=rail(page).locator('[data-slot="sidebar-content"]');
  await expect.poll(()=>box.evaluate(element=>element.scrollTop)).toBeGreaterThan(0);
  const before=await box.evaluate(element=>element.scrollTop);
  await railLink(page,'slider').click();
  await expect(page).toHaveURL(/\/components\/slider$/);
  await expect(railLink(page,'slider')).toHaveAttribute('aria-current','page');
  await page.waitForTimeout(500);
  expect(await box.evaluate(element=>element.scrollTop)).toBe(before);
 });

 test('follows the next link into a part',async({page})=>{
  const around=jobNeighbors(items,'button')!;
  expect(around.next).not.toBeNull();
  await page.goto('/components/button');
  await page.getByRole('link',{name:/^Next:/}).click();
  await expect(page).toHaveURL(new RegExp(`/components/${around.next!.slug}$`));
  await expect(railLink(page,around.next!.slug)).toHaveAttribute('aria-current','page');
 });

 test('typing in the gallery\'s search narrows the names beside it',async({page})=>{
  await page.goto('/components');
  const gallery=page.getByRole('searchbox',{name:'Filter components'});
  await expect(async()=>{
   await gallery.fill('badge');
   await expect(railLink(page,'button')).toHaveCount(0,{timeout:1500});
  }).toPass({timeout:20000});
  await expect(railLink(page,'badge')).toBeVisible();
 });

 test('a deep link to a component at the bottom of the list does not scroll the page',async({page})=>{
  const groups=railOrder(toIndexComponents(registry.components));
  const last=groups.at(-1)!.entries.at(-1)!;
  await page.goto(`/components/${last.slug}`);
  await page.waitForTimeout(1200);
  expect(await page.evaluate(()=>scrollY)).toBe(0);
  const current=railLink(page,last.slug);
  await expect(current).toHaveAttribute('aria-current','page');
  await expect(current).toBeInViewport();
 });

 test('the rail fills the viewport below the sticky header',async({page})=>{
  await page.goto('/components');
  const header=page.getByRole('banner',{name:'Revido Kit'});
  for(const y of [0,40,1200]){
   await page.evaluate(top=>window.scrollTo(0,top),y);
   await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(y);
   const headerBox=(await header.boundingBox())!;
   const railBox=(await rail(page).boundingBox())!;
   expect(headerBox.y).toBe(0);
   expect(railBox.y).toBe(headerBox.height);
   expect(railBox.y+railBox.height).toBe(page.viewportSize()!.height);
   await expect(header.getByRole('button',{name:'Search site'})).toBeInViewport();
  }
 });

 test('keeps the sidebar while moving between components',async({page})=>{
  await page.goto('/components');
  await railLink(page,'button').click();
  await expect(page).toHaveURL(/\/components\/button$/);
  await expect(rail(page)).toBeVisible();
  await expect(railLink(page,'button')).toHaveAttribute('aria-current','page');
 });
});

test.describe('components browser on a phone',()=>{
 test.use({viewport:{width:375,height:812}});
 test('opens from a menu button, closes after choosing, and fits the screen',async({page})=>{
  await page.goto('/components');
  await expect(rail(page)).toBeHidden();
  await page.getByRole('button',{name:'Open components menu'}).click();
  const sheet=page.getByRole('dialog');
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole('heading',{name:'Take actions',exact:true})).toBeVisible();
  for(const link of (await sheet.locator('a').all()).slice(0,5))expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await sheet.getByRole('searchbox',{name:'Search components'}).fill('butt');
  await expect(sheet.locator('a[href="/components/calendar"]')).toHaveCount(0);
  await sheet.locator('a[href="/components/button"]').click();
  await expect(page).toHaveURL(/\/components\/button$/);
  await expect(sheet).toBeHidden();
 });

 test('the sheet stands on the page\'s ground in dark mode, with the current name in view',async({page})=>{
  await page.emulateMedia({colorScheme:'dark'});
  await page.goto('/components/button');
  const background=await page.locator('.site').evaluate(el=>getComputedStyle(el).backgroundColor);
  const open=page.getByRole('button',{name:'Open components menu'});
  const sheet=page.getByRole('dialog',{name:'Components'});
  await expect(async()=>{
   if(!await sheet.isVisible())await open.click();
   await expect(sheet).toBeVisible({timeout:1500});
  }).toPass({timeout:15000});
  await expect(sheet.locator('.catalog-sidebar')).toHaveCSS('background-color',background);
  await expect(sheet.getByRole('searchbox',{name:'Search components'})).toBeVisible();
  await expect(sheet.locator('a[aria-current="page"]')).toBeInViewport();
 });
 for(const width of [320,375,414]){
  test(`has no horizontal scroll at ${width}px`,async({page})=>{
   await page.setViewportSize({width,height:800});
   for(const path of ['/components','/components/button'])
    {await page.goto(path);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}
  });
 }
});
