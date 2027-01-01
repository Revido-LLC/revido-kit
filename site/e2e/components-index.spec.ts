import {expect,test,type Page} from '@playwright/test';
import registry from '@revido/kit/registry.json' with {type:'json'};
import {scanStages} from './scan-stages';

const realComponents=registry.components.filter(component=>component.hasPreview).length;
const cards=(page:Page)=>page.locator('.components-main section[data-job] a[href^="/components/"]');
const search=(page:Page)=>page.locator('.components-main').getByRole('searchbox',{name:'Filter components'});
const jobChip=(page:Page,name:RegExp)=>page.getByRole('radiogroup',{name:'Filter by job'}).getByRole('radio',{name});
const primary=(page:Page)=>page.evaluate(()=>{const element=document.querySelector('[data-thumbnail="ready"]');return element?getComputedStyle(element).getPropertyValue('--primary').trim():null});
// A Kit switch draws its own track over the native input, so click the label that toggles it.
const partsSwitch=(page:Page)=>page.locator('.components-main').getByText('Show parts',{exact:true});
const queryString=(page:Page)=>new URL(page.url()).search;
const ACTS_ON_MOUNT=['attachment-preview','editable-title'];
// A card loads its preview once it has been near the viewport. On a busy machine a timed scroll can pass a card before
// the browser reports it, and that card then stays pending however long we wait. So keep bringing the first pending card
// into view until none is left; a preview that really never loads still runs into the timeout.
const loadEveryPreview=async(page:Page)=>{
 await expect(cards(page)).toHaveCount(realComponents);
 await expect.poll(()=>page.evaluate(()=>{
  const pending=document.querySelectorAll('section[data-job] [data-thumbnail="pending"]');
  pending[0]?.scrollIntoView({block:'start'});
  return pending.length;
 }),{timeout:90000,intervals:[100]}).toBe(0);
};

// The first preview appears only after the page has hydrated, applied the filter from its URL and fetched that preview's
// code. Against `next dev` on a busy machine that takes longer than the default 5 s, so wait for it separately and leave
// the default timeout to what a test is really checking.
const firstPreview=(page:Page)=>expect(page.locator('[data-thumbnail="ready"]').first()).toBeAttached({timeout:60000});

test.describe('components index',()=>{
 test('lists the real components by default and the parts on request',async({page})=>{
  await page.goto('/components');
  await expect(cards(page)).toHaveCount(realComponents);
  await expect(page.locator('.components-main a[href="/components/avatar-fallback"]')).toHaveCount(0);
  await partsSwitch(page).click();
  await expect(cards(page)).toHaveCount(registry.components.length);
  await expect.poll(()=>queryString(page)).toBe('?parts=1');
 });

 test('narrows by job and search, keeps the URL in step without adding history, and announces the count',async({page})=>{
  await page.goto('/components');
  await expect(cards(page)).toHaveCount(realComponents);
  const entries=await page.evaluate(()=>history.length);
  await jobChip(page,/^Input \d+/).click();
  await search(page).fill('date');
  await expect.poll(()=>queryString(page)).toBe('?q=date&job=collect-input');
  expect(await page.evaluate(()=>history.length)).toBe(entries);
  const shown=await page.locator('.components-main a[href^="/components/"]').count();
  expect(shown).toBeGreaterThan(0);
  await expect(page.getByRole('status',{name:'Results'})).toHaveText(`${shown} components`);
  await expect(page.getByRole('region',{name:'Start here'})).toHaveCount(0);
  await jobChip(page,/^All \d+/).click();
  await expect.poll(()=>queryString(page)).toBe('?q=date');
 });

 test('restores a shared filtered view from the URL',async({page})=>{
  await page.goto('/components?job=collect-input&q=date&status=stable');
  await expect(search(page)).toHaveValue('date');
  await expect(jobChip(page,/^Input \d+/)).toBeChecked();
  await expect(page.getByRole('radiogroup',{name:'Status'}).getByRole('radio',{name:'Stable'})).toBeChecked();
  expect(await page.locator('.components-main a[href^="/components/"]').count()).toBeGreaterThan(0);
  await expect(page.locator('.components-main a[href="/components/button"]')).toHaveCount(0);
 });

 test('finds a part by name even though parts are hidden, and says whose part it is',async({page})=>{
  await page.goto('/components');
  await search(page).fill('avatar fallback');
  const part=page.locator('.components-main a[href="/components/avatar-fallback"]');
  await expect(part).toBeVisible();
  await expect(part).toContainText('Part of Avatar');
 });

 test('shows an empty state that clears',async({page})=>{
  await page.goto('/components');
  await search(page).fill('zzzzqqqq');
  await expect(page.getByRole('status',{name:'Results'})).toHaveText('No components match "zzzzqqqq"');
  await page.getByRole('button',{name:'Clear filters'}).click();
  await expect(search(page)).toHaveValue('');
  await expect(cards(page)).toHaveCount(realComponents);
 });

 test('re-themes the previews from the toolbar without losing the filter or the scroll position, and persists',async({page})=>{
  test.setTimeout(120000);
  // The toolbar stays in view (sticky) from 1440px wide, which is what lets someone re-theme mid-scroll.
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/components');
  await jobChip(page,/^Input \d+/).click();
  await firstPreview(page);
  const before=await primary(page);
  expect(before).toBeTruthy();
  await page.evaluate(()=>window.scrollTo(0,700));
  const y=await page.evaluate(()=>window.scrollY);
  // Focusing a toolbar control while scrolled must not move the page (a root scroll-padding would make it jump).
  await page.getByRole('button',{name:'Grove',exact:true}).focus();
  expect(Math.abs((await page.evaluate(()=>window.scrollY))-y)).toBeLessThanOrEqual(2);
  await page.getByRole('button',{name:'Grove',exact:true}).click();
  await expect.poll(()=>primary(page)).not.toBe(before);
  await expect(page.getByText('Showing in Grove')).toBeVisible();
  await expect(jobChip(page,/^Input \d+/)).toBeChecked();
  // Grove is roomier than the default, so card heights shift a little; what must not happen is a jump back to the top.
  expect(Math.abs((await page.evaluate(()=>window.scrollY))-y)).toBeLessThanOrEqual(60);
  expect(y).toBeGreaterThan(400);
  const themed=await primary(page);
  await page.reload();
  await firstPreview(page);
  await expect.poll(()=>primary(page)).toBe(themed);
  await page.getByRole('button',{name:'Kit default'}).click();
  await expect.poll(()=>primary(page)).toBe(before);
  await expect(page.getByText('Showing in Kit default')).toBeVisible();
 });

 test('every card is a live preview once scrolled to, except the two that act on mount',async({page})=>{
  test.setTimeout(120000);
  await page.goto('/components');
  await loadEveryPreview(page);
  const notReady=await page.locator('section[data-job] .components-card').evaluateAll(nodes=>nodes.filter(node=>node.querySelector('[data-thumbnail]')?.getAttribute('data-thumbnail')!=='ready').map(node=>node.querySelector('a')?.getAttribute('href')?.replace('/components/','')));
  expect(notReady.sort()).toEqual([...ACTS_ON_MOUNT].sort());
 });

 test('no preview collapses to a sliver',async({page})=>{
  test.setTimeout(120000);
  await page.goto('/components');
  await loadEveryPreview(page);
  expect(await page.evaluate(scanStages)).toEqual([]);
  // A control with no width of its own, such as a slider, has no text to squeeze: check the box instead.
  const slivers=await page.locator('section[data-job] .components-card').evaluateAll(nodes=>nodes.flatMap(node=>{
   const stage=node.querySelector('[data-thumbnail="ready"] .thumbnail-stage');
   const slug=node.querySelector('a')?.getAttribute('href')?.replace('/components/','');
   if(!stage)return [];
   const {width,height}=stage.getBoundingClientRect();
   return width<40||(width<90&&height>width*1.5)?[slug]:[];
  }));
  expect(slivers).toEqual([]);
 });

 test('"/" focuses the search and the tab order runs search, theme, filters, then the cards',async({page})=>{
  await page.goto('/components');
  await page.getByRole('heading',{level:1,name:'Components'}).click();
  await page.keyboard.press('/');
  await expect(search(page)).toBeFocused();
  await page.getByRole('heading',{level:1,name:'Components'}).click();
  const order:string[]=[];
  for(let i=0;i<40;i++){
   await page.keyboard.press('Tab');
   order.push(await page.evaluate(()=>{const el=document.activeElement as HTMLElement|null;return el?`${el.getAttribute('role')??el.tagName}|${el.getAttribute('aria-label')??el.textContent?.trim().slice(0,30)??''}`:''}));
  }
  const at=(pattern:RegExp)=>order.findIndex(item=>pattern.test(item));
  const walk=[at(/Filter components/),at(/Orbit/),at(/Dark mode/),at(/radio\|All \d+|All \d+/),at(/^switch\|/),at(/Button/)];
  expect(walk.every(index=>index>=0),JSON.stringify({walk,order})).toBe(true);
  expect([...walk].sort((a,b)=>a-b)).toEqual(walk);
 });

 test('has no console errors or failed requests while filtering',async({page})=>{
  const problems:string[]=[];
  page.on('pageerror',error=>problems.push(error.message));
  page.on('console',message=>{if(message.type()==='error'&&!message.text().startsWith('Failed to load resource'))problems.push(message.text())});
  page.on('response',response=>{if(response.status()>=400&&!new URL(response.url()).pathname.startsWith('/api/'))problems.push(`${response.status()} ${response.url()}`)});
  await page.goto('/components');
  await jobChip(page,/^Navigate/).click();
  await search(page).fill('tab');
  await partsSwitch(page).click();
  await page.getByRole('button',{name:'Ember',exact:true}).click();
  await page.waitForTimeout(800);
  expect(problems).toEqual([]);
 });

 test('shows every job chip at common laptop widths instead of hiding some behind a scroll',async({page})=>{
  for(const width of [1280,1440]){
   await page.setViewportSize({width,height:800});
   await page.goto('/components');
   await expect(jobChip(page,/^Overlays/)).toBeVisible();
   const fits=await page.locator('.components-jobs').evaluate(element=>element.scrollWidth<=element.clientWidth+1);
   expect(fits,`${width}px`).toBe(true);
  }
 });

 test('is sticky only where it stays two rows tall, and keeps focused cards clear of it',async({page})=>{
  const toolbar=page.locator('.components-toolbar');
  await page.setViewportSize({width:1280,height:800});
  await page.goto('/components');
  await expect(toolbar).toHaveCSS('position','static');
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/components');
  await expect(toolbar).toHaveCSS('position','sticky');
  await page.evaluate(()=>window.scrollTo(0,700));
  // The margin sits on the card links, not on the root: a root scroll-padding would also act on the toolbar's own buttons.
  const {margin,bottom,rootPadding}=await page.evaluate(()=>({margin:parseFloat(getComputedStyle(document.querySelector('section[data-job] .components-card-link')!).scrollMarginTop)||0,bottom:document.querySelector('.components-toolbar')!.getBoundingClientRect().bottom,rootPadding:getComputedStyle(document.documentElement).scrollPaddingTop}));
  expect(margin).toBeGreaterThanOrEqual(bottom);
  expect(rootPadding).toBe('auto');
 });

 test('keeps the Beta badge in its own warning colour',async({page})=>{
  await page.goto('/components');
  const badge=page.locator('section[data-job] .components-card-meta [data-slot="badge"]').first();
  await expect(badge).toBeVisible();
  const [own,around]=await badge.evaluate(element=>[getComputedStyle(element).color,getComputedStyle(element.parentElement!).color]);
  expect(own).not.toBe(around);
 });

 test('keeps the toolbar usable on a phone without horizontal page scroll',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/components');
  await expect(search(page)).toBeVisible();
  await jobChip(page,/^Navigate/).scrollIntoViewIfNeeded();
  // A click before the page hydrates moves the focus and chooses nothing, so retry it.
  await expect(async()=>{
   await jobChip(page,/^Navigate/).click();
   await expect(jobChip(page,/^Navigate/)).toBeChecked({timeout:1000});
  }).toPass();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 });
 test('the filter toolbar sits on the page surface rather than a box of its own',async({page})=>{
  await page.goto('/components');
  await expect(page.locator('.components-toolbar')).toBeVisible();
  const [toolbar,surface]=await page.evaluate(()=>[getComputedStyle(document.querySelector('.components-toolbar')!).backgroundColor,getComputedStyle(document.querySelector('.site')!).backgroundColor]);
  expect(toolbar).toBe(surface);
 });
});

test('the production page lists every real component without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});
 const page=await context.newPage();
 await page.goto('http://localhost:3188/components');
 await expect(page.locator('.components-main section[data-job] a[href^="/components/"]')).toHaveCount(realComponents);
 await context.close();
});
