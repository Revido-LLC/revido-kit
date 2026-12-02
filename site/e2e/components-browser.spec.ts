import {expect,test,type Page} from '@playwright/test';
import registry from '@revido/kit/registry.json' with {type:'json'};
import {jobNeighbors,railOrder,toIndexComponents} from '../src/features/catalog/index-model';

const SECTIONS=['Take actions','Collect input','Show records','Chart and measure','Chat and assistants','Navigate','Structure a page','Give feedback and status','Layer on top'];
const items=toIndexComponents(registry.components);
const rail=(page:Page)=>page.locator('aside[data-slot="sidebar"]');
const section=(page:Page,name:string)=>rail(page).getByRole('button',{name,exact:true});
const search=(page:Page)=>rail(page).getByRole('searchbox',{name:'Search components'});

test.describe('components browser sidebar',()=>{
 test('lists every job with its components',async({page})=>{
  await page.goto('/components');
  for(const name of SECTIONS)await expect(section(page,name)).toBeVisible();
  await section(page,'Take actions').click();
  await expect(rail(page).getByRole('link',{name:'Button',exact:true})).toBeVisible();
 });

 test('reveals the current component for a deep link',async({page})=>{
  await page.goto('/components/calendar');
  await expect(section(page,'Collect input')).toHaveAttribute('aria-expanded','true');
  await expect(section(page,'Take actions')).toHaveAttribute('aria-expanded','false');
  const current=rail(page).getByRole('link',{name:'Calendar',exact:true});
  await expect(current).toHaveAttribute('aria-current','page');
  await expect(current).toBeInViewport();
 });

 test('the desktop sidebar uses the header palette and the catalog heading font',async({page})=>{
  await page.goto('/components/calendar');
  const layout=rail(page).locator('.catalog-sidebar');
  const header=page.getByRole('banner',{name:'Revido Kit'});
  const headingFont=await page.getByRole('heading',{name:'Calendar',level:1}).evaluate(el=>getComputedStyle(el).fontFamily);
  await expect(section(page,'Collect input')).toHaveCSS('font-family',headingFont);
  await expect(section(page,'Collect input').locator('svg[data-slot="icon"]')).toHaveCount(1);
  const accent=await section(page,'Collect input').locator('svg[data-slot="icon"]').evaluate(el=>getComputedStyle(el).color);
  await expect(rail(page).getByRole('link',{name:'Calendar',exact:true})).toHaveCSS('color',accent);
  expect(await layout.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(await header.evaluate(el=>getComputedStyle(el).backgroundColor));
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
   await expect(rail(page).getByRole('link',{name:'Badge',exact:true})).toBeVisible({timeout:1500});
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

 test('reopens a collapsed job when moving to the next component in it, parts included',async({page})=>{
  const around=jobNeighbors(items,'button')!;
  expect(around.next).not.toBeNull();
  await page.goto('/components/button');
  await section(page,'Take actions').click();
  await expect(section(page,'Take actions')).toHaveAttribute('aria-expanded','false');
  await page.getByRole('link',{name:/^Next:/}).click();
  await expect(page).toHaveURL(new RegExp(`/components/${around.next!.slug}$`));
  await expect(section(page,'Take actions')).toHaveAttribute('aria-expanded','true');
  await expect(rail(page).getByRole('link',{name:around.next!.component,exact:true})).toHaveAttribute('aria-current','page');
 });

 test('a deep link to a component at the bottom of the list does not scroll the page',async({page})=>{
  const groups=railOrder(toIndexComponents(registry.components));
  const last=groups.at(-1)!.entries.at(-1)!;
  await page.goto(`/components/${last.slug}`);
  await page.waitForTimeout(1200);
  expect(await page.evaluate(()=>scrollY)).toBe(0);
  const current=rail(page).getByRole('link',{name:last.component,exact:true});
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
  await section(page,'Take actions').click();
  await rail(page).getByRole('link',{name:'Button',exact:true}).click();
  await expect(page).toHaveURL(/\/components\/button$/);
  await expect(rail(page)).toBeVisible();
  await expect(rail(page).getByRole('link',{name:'Button',exact:true})).toHaveAttribute('aria-current','page');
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
  await sheet.getByRole('button',{name:'Take actions',exact:true}).click();
  await sheet.getByRole('link',{name:'Button',exact:true}).click();
  await expect(page).toHaveURL(/\/components\/button$/);
  await expect(sheet).toBeHidden();
 });

 test('the mobile sidebar uses the same brand palette in dark mode',async({page})=>{
  await page.emulateMedia({colorScheme:'dark'});
  await page.goto('/components/button');
  const header=page.getByRole('banner',{name:'Revido Kit'});
  const background=await header.evaluate(el=>getComputedStyle(el).backgroundColor);
  const open=page.getByRole('button',{name:'Open components menu'});
  const sheet=page.getByRole('dialog',{name:'Components'});
  await expect(async()=>{
   if(!await sheet.isVisible())await open.click();
   await expect(sheet).toBeVisible({timeout:1500});
  }).toPass({timeout:15000});
  await expect(sheet.locator('.catalog-sidebar')).toHaveCSS('background-color',background);
  await expect(sheet.getByRole('searchbox',{name:'Search components'})).toBeVisible();
 });
 for(const width of [320,375,414]){
  test(`has no horizontal scroll at ${width}px`,async({page})=>{
   await page.setViewportSize({width,height:800});
   for(const path of ['/components','/components/button'])
    {await page.goto(path);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}
  });
 }
});
