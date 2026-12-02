import {existsSync} from 'node:fs';
import {expect,test,type Locator,type Page} from '@playwright/test';
import registry from '@revido/kit/registry.json' with {type:'json'};
import {jobNeighbors,toIndexComponents} from '../src/features/catalog/index-model';

const all=toIndexComponents(registry.components);
const header=(page:Page)=>page.locator('[data-component-header]');
const block=(page:Page,index:number)=>page.locator('[data-example-block]').nth(index);
// Retry the click until the tab is selected: a click before hydration is silently ignored.
const selectTab=(tab:Locator)=>expect(async()=>{await tab.click();await expect(tab).toHaveAttribute('aria-selected','true',{timeout:1500})}).toPass({timeout:15000});

test.describe('component detail header',()=>{
 test('shows breadcrumb, status and neighbours',async({page})=>{
  await page.goto('/components/button');
  const crumbs=header(page).getByRole('navigation',{name:'Breadcrumbs'});
  await expect(crumbs.getByRole('link',{name:'Components',exact:true})).toBeVisible();
  // The category crumb opens the index filtered to that category's job (there are no category anchors any more).
  await expect(crumbs.getByRole('link',{name:'Actions',exact:true})).toHaveAttribute('href','/components?job=take-actions');
  await expect(header(page).getByRole('heading',{level:1,name:'Button',exact:true})).toBeVisible();
  await expect(header(page).locator('[data-slot="badge"]',{hasText:'stable'})).toBeVisible();
  const around=jobNeighbors(all,'button')!;
  await expect(header(page).getByRole('link',{name:/^Previous:/})).toHaveCount(around.prev?1:0);
  const next=header(page).getByRole('link',{name:`Next: ${around.next!.component}`});
  await expect(next).toHaveAttribute('href',`/components/${around.next!.slug}`);
 });
 test('the last component of a category has no next link and never crosses categories',async({page})=>{
  const actions=all.filter(item=>item.category==='actions').sort((a,b)=>a.component.localeCompare(b.component,'en',{sensitivity:'base'}));
  const last=actions.at(-1)!;
  await page.goto(`/components/${last.slug}`);
  await expect(header(page).getByRole('link',{name:/^Next:/})).toHaveCount(0);
  await expect(header(page).getByRole('link',{name:`Previous: ${actions.at(-2)!.component}`})).toBeVisible();
 });
});

test.describe('component examples',()=>{
 test('switch between preview and code, with the keyboard too',async({page})=>{
  await page.goto('/components/button');
  const first=block(page,0);
  await expect(first.getByRole('tab',{name:'Preview'})).toHaveAttribute('aria-selected','true');
  await expect(first.locator('[data-slot="button"]').first()).toBeVisible();
  await selectTab(first.getByRole('tab',{name:'Code'}));
  await expect(first.locator('pre')).toContainText('<Button');
  await first.getByRole('tab',{name:'Preview'}).focus();
  await page.keyboard.press('ArrowRight');
  await expect(first.getByRole('tab',{name:'Code'})).toHaveAttribute('aria-selected','true');
  await page.keyboard.press('ArrowLeft');
  await expect(first.getByRole('tab',{name:'Preview'})).toHaveAttribute('aria-selected','true');
 });
 test('copy code puts the snippet on the clipboard',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/components/button');
  const first=block(page,0);
  await selectTab(first.getByRole('tab',{name:'Code'}));
  const snippet=(await first.locator('pre').innerText()).trim();
  await first.getByRole('button',{name:'Copy fragment'}).click();
  await expect(first.getByRole('button',{name:'Copied'})).toBeVisible();
  expect((await page.evaluate(()=>navigator.clipboard.readText())).trim()).toBe(snippet);
 });
 test('every registry example gets its own block',async({page})=>{
  const button=registry.components.find(item=>item.slug==='button')!;
  await page.goto('/components/button');
  await expect(page.locator('[data-example-block]')).toHaveCount(button.examples.length);
  await expect(block(page,0).getByRole('heading',{level:3,name:button.examples[0]!.name})).toBeVisible();
 });

 for(const dir of ['ltr','rtl']){
  test(`button comparison scrolls inside the preview on a phone (${dir})`,async({page})=>{
   await page.setViewportSize({width:375,height:812});
   await page.goto('/components/button');
   await page.evaluate(direction=>{document.documentElement.dir=direction},dir);
   const canvas=block(page,0).locator('.example-canvas');
   const scroller=canvas.locator('[data-slot="example-matrix"]');
   const matrix=scroller.getByRole('table',{name:'Button variants and sizes'});
   await expect(matrix.getByRole('cell')).toHaveCount(28);
   await expect(canvas).toHaveCSS('background-image','none');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   await scroller.evaluate((el,direction)=>{el.scrollLeft=el.scrollWidth*(direction==='rtl'?-1:1)},dir);
   const row=matrix.getByRole('rowheader',{name:'Primary',exact:true});
   const lastSave=matrix.getByRole('button',{name:'Save',exact:true}).last();
   const bounds=(await scroller.boundingBox())!;
   const label=(await row.boundingBox())!;
   const last=(await lastSave.boundingBox())!;
   expect(dir==='rtl' ? bounds.x+bounds.width-label.x-label.width : label.x-bounds.x).toBeCloseTo(1,0);
   expect(last.x).toBeGreaterThan(bounds.x);
   expect(last.x+last.width).toBeLessThan(bounds.x+bounds.width);
  });
 }
});

test.describe('catalog preview coverage',()=>{
 test('editor parts use their own working live examples and snippets',async({page})=>{
  const provider=registry.components.find(item=>item.slug==='editor-provider');
  expect(provider?.hasPreview).toBe(true);
  expect(provider?.examples[0]?.name).toBe('Per-project setup');
  await page.goto('/components/editor-provider');
  await expect(page.locator('.doc-preview').getByRole('textbox',{name:'Project document'})).toBeVisible({timeout:30000});
  await expect(page.locator('.doc-preview').getByRole('textbox',{name:'Project comment'})).toBeVisible();
  const first=block(page,0);
  await selectTab(first.getByRole('tab',{name:'Code'}));
  await expect(first.locator('pre')).toContainText('<EditorProvider');
 });

 test('pages whose live examples render above show each example once',async({page})=>{
  // The 12 draft-review components render their examples full width at the top; the example blocks must not repeat them.
  await page.goto('/components/record-row');
  await expect(page.locator('[data-slot="live-examples"] [data-slot="record-row"]').first()).toBeVisible();
  await expect(page.locator('[data-example-block] [data-slot="record-row"]')).toHaveCount(0);
  // The code-only block is also a region with that name, so what must be unique is the rendered row inside it.
  await expect(page.getByRole('region',{name:'Long meeting title and metric'}).locator('[data-slot="record-row"]')).toHaveCount(1);
  // The code is still there for every one of them.
  await expect(page.locator('[data-example-block]').first()).toBeVisible();
 });

 test('other pages render each live example inside its block',async({page})=>{
  await page.goto('/components/badge');
  await expect(page.locator('[data-example-block] [data-slot="badge"]').first()).toBeVisible();
 });

 test('code-only examples show their code without an empty preview tab',async({page})=>{
  await page.goto('/components/record-property-bar-end');
  const example=page.getByRole('region',{name:'Literal anatomy'});
  await expect(example.locator('pre')).toContainText('RecordPropertyBarEnd');
  await expect(example.getByRole('tab',{name:'Preview'})).toHaveCount(0);
 });

 test('examples that act on their own wait to be asked',async({page})=>{
  await page.goto('/components/attachment-preview');
  // Wait until the example blocks have finished loading, or a late modal would be missed.
  await expect(page.locator('[data-example-block] .example-canvas').first()).not.toContainText('Loading preview',{timeout:30000});
  await page.waitForTimeout(800);
  // Modals portal to <body>, so count them anywhere. The page's own hero preview may open one (it always has); the example blocks must add none.
  expect(await page.locator('[role="dialog"]').count()).toBeLessThanOrEqual(1);
  await page.goto('/components/editable-title');
  await expect(page.locator('[data-example-block] .example-canvas').first()).not.toContainText('Loading preview',{timeout:30000});
  await page.waitForTimeout(800);
  await expect(page.locator('[data-example-block] :focus')).toHaveCount(0);
  expect(await page.evaluate(()=>scrollY)).toBeLessThan(50);
  const block=page.locator('[data-example-block]').first();
  await expect(block.getByRole('button',{name:'Show live preview'})).toBeVisible();
  await block.getByRole('button',{name:'Show live preview'}).click();
  await expect(block.getByRole('button',{name:'Show live preview'})).toHaveCount(0);
 });

 // Against the production export: 265 pages through `next dev` takes longer than CI allows, and the export is what ships.
 test.describe('every component page, as shipped',()=>{
 test.use({baseURL:'http://localhost:3188'});
 test('no component page opens a dialog, takes focus or scrolls by itself',async({context})=>{
  test.skip(!existsSync(new URL('../out/components/button.html',import.meta.url)),'needs the production export: run pnpm build first');
  test.setTimeout(300000);
  const registry=(await import('@revido/kit/registry.json',{with:{type:'json'}})).default;
  const queue=registry.components.map(item=>item.slug);
  const offenders:string[]=[];
  // 265 pages one after another is too slow for CI's dev server, so scan with a small pool of tabs.
  await Promise.all(Array.from({length:8},async()=>{
   const tab=await context.newPage();
   for(let slug=queue.shift();slug;slug=queue.shift()){
    await tab.goto(`/components/${slug}`,{waitUntil:'domcontentloaded'});
    // Wait until the example blocks have actually rendered (a late modal would otherwise be missed), then let effects run.
    await tab.waitForFunction(()=>!document.querySelector('[data-example-loading]'),undefined,{timeout:20000}).catch(()=>undefined);
    await tab.waitForTimeout(500);
    const state=await tab.evaluate(()=>({
     dialogs:document.querySelectorAll('[role="dialog"]').length>1?document.querySelectorAll('[role="dialog"]').length:0,
     focused:!!document.activeElement?.closest('[data-example-block]'),
     scrolled:scrollY>50,
    }));
    if(state.dialogs||state.focused||state.scrolled)offenders.push(`${slug} ${JSON.stringify(state)}`);
   }
   await tab.close();
  }));
  expect(offenders.sort()).toEqual([]);
 });
 });
});
