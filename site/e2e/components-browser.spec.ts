import {expect,test,type Page} from '@playwright/test';

const SECTIONS=['Actions','Forms','Data display','Navigation','Layout','Feedback','Overlays'];
const rail=(page:Page)=>page.locator('aside[data-slot="sidebar"]');
const section=(page:Page,name:string)=>rail(page).getByRole('button',{name,exact:true});
const search=(page:Page)=>rail(page).getByRole('searchbox',{name:'Search components'});

test.describe('components browser sidebar',()=>{
 test('lists every category with its components',async({page})=>{
  await page.goto('/components');
  for(const name of SECTIONS)await expect(section(page,name)).toBeVisible();
  await section(page,'Actions').click();
  await expect(rail(page).getByRole('link',{name:'Button',exact:true})).toBeVisible();
 });

 test('reveals the current component for a deep link',async({page})=>{
  await page.goto('/components/calendar');
  await expect(section(page,'Forms')).toHaveAttribute('aria-expanded','true');
  await expect(section(page,'Actions')).toHaveAttribute('aria-expanded','false');
  const current=rail(page).getByRole('link',{name:'Calendar',exact:true});
  await expect(current).toHaveAttribute('aria-current','page');
  await expect(current).toBeInViewport();
 });

 test('search filters the sidebar and clearing restores it',async({page})=>{
  const problems:string[]=[];
  page.on('pageerror',error=>problems.push(error.message));
  page.on('console',message=>{if(message.type()==='error')problems.push(message.text())});
  await page.goto('/components');
  await search(page).fill('badge');
  await expect(rail(page).getByRole('link',{name:'Badge',exact:true})).toBeVisible();
  await expect(section(page,'Actions')).toHaveCount(0);
  await search(page).fill('zzzzqq');
  await expect(page.getByText('No components found.')).toBeVisible();
  for(const awkward of ['(*[\\','<script>alert(1)</script>','x'.repeat(300)]){
   await search(page).fill(awkward);
   await expect(rail(page)).toBeVisible();
  }
  await search(page).fill('');
  await expect(section(page,'Actions')).toBeVisible();
  expect(problems).toEqual([]);
 });

 test('keeps the sidebar while moving between components',async({page})=>{
  await page.goto('/components');
  await section(page,'Actions').click();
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
  await sheet.getByRole('button',{name:'Actions',exact:true}).click();
  await sheet.getByRole('link',{name:'Button',exact:true}).click();
  await expect(page).toHaveURL(/\/components\/button$/);
  await expect(sheet).toBeHidden();
 });
 for(const width of [320,375,414]){
  test(`has no horizontal scroll at ${width}px`,async({page})=>{
   await page.setViewportSize({width,height:800});
   for(const path of ['/components','/components/button'])
    {await page.goto(path);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}
  });
 }
});
