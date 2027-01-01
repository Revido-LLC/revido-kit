import {expect,test,type Page} from '@playwright/test';
import registry from '@revido/kit/registry.json' with {type:'json'};
import {jobNeighbors,railOrder,toIndexComponents} from '../src/features/catalog/index-model';

const items=toIndexComponents(registry.components);
const real=items.filter(item=>!item.isPart);
const avatar=items.find(item=>item.slug==='avatar')!;
const rail=(page:Page)=>page.locator('aside[data-slot="sidebar"]');
const header=(page:Page)=>page.locator('[data-component-header]');
const pager=(page:Page)=>page.getByRole('navigation',{name:'Previous and next component'});

test.describe('components rail by job',()=>{
 test('offers no search on the index but one on every detail page',async({page})=>{
  await page.goto('/components');
  await expect(rail(page).getByRole('group',{name:'Take actions',exact:true})).toBeVisible();
  await expect(rail(page).getByRole('searchbox')).toHaveCount(0);
  for(const slug of ['button','avatar','avatar-fallback']){
   await page.goto(`/components/${slug}`);
   await expect(rail(page).getByRole('searchbox',{name:'Search components'})).toBeVisible();
  }
 });

 test('lists the real components only, parts being disclosed on their own pages',async({page})=>{
  await page.goto('/components');
  await expect(rail(page).locator('[role=group][aria-labelledby]')).toHaveCount(9);
  await expect(rail(page).getByRole('heading')).toHaveCount(0);
  await expect(rail(page).locator('a[data-slot="sidebar-item"]')).toHaveCount(real.length);
  await expect(rail(page).locator('a[href="/components/avatar-fallback"]')).toHaveCount(0);
  // A parent with parts says how many.
  await expect(rail(page).locator('a[href="/components/avatar"]')).toContainText(String(avatar.parts.length));
 });

 test('nests a parent\'s parts beneath it, on the parent and on each part',async({page})=>{
  for(const slug of ['avatar',avatar.parts[0]!.slug]){
   await page.goto(`/components/${slug}`);
   const group=rail(page).getByRole('group',{name:'Parts of Avatar'});
   await expect(group).toBeVisible();
   await expect(group.getByRole('link')).toHaveCount(avatar.parts.length);
   await expect(rail(page).locator(`a[href="/components/${slug}"]`)).toHaveAttribute('aria-current','page');
  }
  // Another parent's parts stay folded away.
  await expect(rail(page).getByRole('group',{name:/^Parts of (?!Avatar)/})).toHaveCount(0);
 });

 test('a deep link to a part reveals it inside the rail without scrolling the page',async({page})=>{
  const last=railOrder(items).at(-1)!.entries.at(-1)!;
  await page.goto(`/components/${last.slug}`);
  await page.waitForTimeout(1200);
  expect(await page.evaluate(()=>scrollY)).toBe(0);
  const current=rail(page).locator(`a[href="/components/${last.slug}"]`);
  await expect(current).toHaveAttribute('aria-current','page');
  await expect(current).toBeInViewport();
 });

 test('a deep link to a part far down a job is revealed inside the rail without scrolling the page',async({page})=>{
  // The part with the most components before it in its job: the furthest the rail has to scroll to reveal it.
  const deepest=railOrder(items).flatMap(group=>group.entries.map((entry,index)=>({entry,index}))).filter(({entry})=>entry.isPart).sort((a,b)=>b.index-a.index)[0]!.entry;
  expect(deepest.parent).toBeDefined();
  await page.goto(`/components/${deepest.slug}`);
  await page.waitForTimeout(1200);
  expect(await page.evaluate(()=>scrollY)).toBe(0);
  await expect(rail(page).getByRole('group',{name:`Parts of ${deepest.parent!.name}`})).toBeVisible();
  const current=rail(page).locator(`a[href="/components/${deepest.slug}"]`);
  await expect(current).toHaveAttribute('aria-current','page');
  await expect(current).toBeInViewport();
 });

 test('previous and next stay inside a job, from its first component to its last',async({page})=>{
  test.setTimeout(120000);
  for(const group of railOrder(items)){
   const first=group.entries[0]!;
   const last=group.entries.at(-1)!;
   await page.goto(`/components/${first.slug}`);
   await expect(pager(page).getByRole('link',{name:/^Previous:/})).toHaveCount(0);
   expect(jobNeighbors(items,first.slug)!.next).not.toBeNull();
   await page.goto(`/components/${last.slug}`);
   await expect(pager(page).getByRole('link',{name:/^Next:/})).toHaveCount(0);
   await expect(pager(page).getByRole('link',{name:/^Previous:/})).toHaveCount(1);
  }
 });

 test('next from a parent lands on its first part, whose breadcrumb names the parent',async({page})=>{
  await page.goto('/components/avatar');
  await pager(page).getByRole('link',{name:/^Next:/}).click();
  await expect(page).toHaveURL(new RegExp(`/components/${avatar.parts[0]!.slug}$`));
  const crumbs=header(page).getByRole('navigation',{name:'Breadcrumbs'});
  await expect(crumbs.getByRole('link',{name:'Avatar',exact:true})).toHaveAttribute('href','/components/avatar');
  await expect(crumbs.getByRole('link',{name:'Show records',exact:true})).toHaveAttribute('href','/components?job=show-records');
 });

 test('rail search finds a part from a detail page',async({page})=>{
  await page.goto('/components/button');
  await expect(async()=>{
   await rail(page).getByRole('searchbox',{name:'Search components'}).fill('avatar fallback');
   await expect(rail(page).getByRole('link',{name:'AvatarFallback',exact:true})).toBeVisible({timeout:1500});
  }).toPass({timeout:20000});
 });

 test('a detail page\'s live previews follow the saved brand, and keep it after a reload',async({page})=>{
  await page.goto('/components/button');
  const primary=()=>page.locator('main [data-slot="button"][data-variant="primary"]').first().evaluate(element=>getComputedStyle(element).backgroundColor);
  await expect(page.locator('main [data-slot="button"][data-variant="primary"]').first()).toBeVisible();
  const before=await primary();
  await page.getByRole('button',{name:'Customize site theme'}).click();
  await page.getByRole('dialog',{name:'Site appearance'}).getByText('Grove',{exact:true}).click();
  await expect.poll(primary).not.toBe(before);
  // A Kit button fades between colours, so compare the settled value after a reload with the default, not a mid-fade read.
  await page.reload();
  await expect(page.locator('main [data-slot="button"][data-variant="primary"]').first()).toBeVisible();
  await expect.poll(primary).not.toBe(before);
 });

 test('walks five detail pages without console errors or failed requests',async({page})=>{
  const problems:string[]=[];
  page.on('pageerror',error=>problems.push(error.message));
  page.on('console',message=>{if(message.type()==='error'&&!message.text().startsWith('Failed to load resource'))problems.push(message.text())});
  page.on('response',response=>{if(response.status()>=400&&!new URL(response.url()).pathname.startsWith('/api/'))problems.push(`${response.status()} ${response.url()}`)});
  for(const slug of ['button','avatar','avatar-fallback','conversation','chat-message-actions']){
   await page.goto(`/components/${slug}`);
   await expect(header(page).getByRole('heading',{level:1})).toBeVisible();
  }
  expect(problems).toEqual([]);
 });

 test('the keyboard goes from the rail search to the first names, and Enter opens one',async({page})=>{
  await page.goto('/components/button');
  const field=rail(page).getByRole('searchbox',{name:'Search components'});
  await expect(async()=>{
   await field.fill('calendar');
   await expect(rail(page).locator('a[href="/components/button"]')).toHaveCount(0,{timeout:1500});
  }).toPass({timeout:20000});
  await field.press('Tab');
  // The scroll area itself may be a stop on the way.
  for(let i=0;i<3&&!await page.evaluate(()=>document.activeElement?.matches('a[href^="/components/"]'));i++)await page.keyboard.press('Tab');
  await expect(rail(page).locator('a[href="/components/calendar"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/components\/calendar$/);
 });
});
