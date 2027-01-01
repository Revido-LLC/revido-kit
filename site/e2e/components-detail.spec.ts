import {existsSync} from 'node:fs';
import {expect,test,type Locator,type Page} from '@playwright/test';
import registry from '@revido/kit/registry.json' with {type:'json'};
import {jobNeighbors,railOrder,toIndexComponents} from '../src/features/catalog/index-model';
import { expectCopied } from './clipboard';

const all=toIndexComponents(registry.components);
const header=(page:Page)=>page.locator('[data-component-header]');
const block=(page:Page,index:number)=>page.locator('[data-example-block]').nth(index);
const stage=(page:Page)=>page.locator('.doc-preview');
const pager=(page:Page)=>page.getByRole('navigation',{name:'Previous and next component'});
// Retry until the code is open: a click before hydration is silently ignored.
const showCode=(example:Locator)=>expect(async()=>{
 if(!await example.locator('pre').isVisible())await example.getByRole('button',{name:'Show code'}).click({timeout:1500});
 await expect(example.locator('pre')).toBeVisible({timeout:1500});
}).toPass({timeout:15000});
/** Dialogs that lie over the page. One that is drawn `inline` stands in a stage or a still picture and covers nothing. */
const openLayers=()=>[...document.querySelectorAll('[role="dialog"]')].filter(dialog=>!dialog.closest('.preview-stage, .stage-picture')).length;
const toggle=(control:Locator,attribute:string,value:string)=>expect(async()=>{
 if(await control.getAttribute(attribute)!==value)await control.click();
 await expect(control).toHaveAttribute(attribute,value,{timeout:1500});
}).toPass({timeout:15000});

test.describe('component detail header',()=>{
 test('shows breadcrumb, status and neighbours',async({page})=>{
  await page.goto('/components/button');
  const crumbs=header(page).getByRole('navigation',{name:'Breadcrumbs'});
  await expect(crumbs.getByRole('link',{name:'Components',exact:true})).toBeVisible();
  // The job crumb opens the index filtered to that job.
  await expect(crumbs.getByRole('link',{name:'Take actions',exact:true})).toHaveAttribute('href','/components?job=take-actions');
  await expect(header(page).getByRole('heading',{level:1,name:'Button',exact:true})).toBeVisible();
  await expect(header(page).locator('[data-slot="badge"]',{hasText:'Stable'})).toBeVisible();
  const around=jobNeighbors(all,'button')!;
  await expect(pager(page).getByRole('link',{name:/^Previous:/})).toHaveCount(around.prev?1:0);
  const next=pager(page).getByRole('link',{name:`Next: ${around.next!.component}`});
  await expect(next).toHaveAttribute('href',`/components/${around.next!.slug}`);
 });
 test('the last component of a job has no next link and never crosses jobs',async({page})=>{
  const group=railOrder(all).find(entry=>entry.job.id==='take-actions')!;
  const last=group.entries.at(-1)!;
  await page.goto(`/components/${last.slug}`);
  await expect(pager(page).getByRole('link',{name:/^Next:/})).toHaveCount(0);
  await expect(pager(page).getByRole('link',{name:`Previous: ${group.entries.at(-2)!.component}`})).toBeVisible();
 });
});

test.describe('the stage at the top',()=>{
 test.use({viewport:{width:1440,height:900}});

 test('name, sentence, agent copy, stage, controls and code stand above the fold',async({page})=>{
  await page.goto('/components/button');
  await expect(header(page).locator('p')).toHaveText(/^[^.]+\.$/);
  await expect(header(page).getByRole('button',{name:'Copy for your agent'})).toBeInViewport({ratio:1});
  await expect(stage(page).locator('.preview-stage [data-slot="button"]').first()).toBeInViewport({ratio:1});
  await expect(stage(page).getByRole('region',{name:'Try the props'})).toBeInViewport({ratio:1});
  await expect(stage(page).locator('pre')).toBeInViewport();
 });

 test('the code follows the controls, and Reset brings both back',async({page})=>{
  await page.goto('/components/button');
  const code=stage(page).locator('pre');
  const live=stage(page).locator('.preview-stage [data-slot="button"]').first();
  await expect(live).toBeVisible({timeout:30000});
  const before=await code.innerText();
  const label=stage(page).getByRole('region',{name:'Try the props'}).getByRole('textbox').first();
  await label.fill('Send invoice');
  await expect(live).toContainText('Send invoice');
  await expect(code).toContainText('Send invoice');
  await stage(page).getByRole('button',{name:'Reset'}).click();
  await expect(live).not.toContainText('Send invoice');
  expect(await code.innerText()).toBe(before);
 });

 test('turns dark, right to left and as narrow as a phone, without touching the page',async({page})=>{
  await page.goto('/components/date-range-picker');
  const box=stage(page).locator('.preview-content');
  await expect(box.locator('.example-canvas [data-slot="date-range-picker"]')).toBeVisible({timeout:30000});
  const surface=()=>box.evaluate(element=>getComputedStyle(element).backgroundColor);
  const light=await surface();
  await toggle(stage(page).getByRole('button',{name:'Dark stage'}),'aria-pressed','true');
  await expect(stage(page).locator('[data-slot="kit-theme-scope"]')).toHaveAttribute('data-theme','dark');
  expect(await surface()).not.toBe(light);
  await toggle(stage(page).getByRole('button',{name:'Phone width'}),'aria-pressed','true');
  expect((await box.boundingBox())!.width).toBeLessThanOrEqual(390);
  await toggle(stage(page).getByRole('button',{name:'Right to left'}),'aria-pressed','true');
  await expect(box).toHaveCSS('direction','rtl');
  expect(await page.evaluate(()=>[document.documentElement.classList.contains('dark'),getComputedStyle(document.documentElement).direction])).toEqual([false,'ltr']);
 });

 test('a list opened in a right to left, dark stage follows it',async({page})=>{
  await page.goto('/components/country-select');
  await expect(stage(page).getByRole('combobox',{name:'Country of origin'})).toBeVisible({timeout:30000});
  await toggle(stage(page).getByRole('button',{name:'Dark stage'}),'aria-pressed','true');
  await toggle(stage(page).getByRole('button',{name:'Right to left'}),'aria-pressed','true');
  await stage(page).getByRole('combobox',{name:'Country of origin'}).click();
  const list=page.getByRole('listbox');
  await expect(list).toBeVisible();
  await expect(list).toHaveCSS('direction','rtl');
  await expect(list).toHaveCSS('color-scheme','dark');
  await list.getByRole('option',{name:'Belgium',exact:true}).click();
  await expect(stage(page).getByRole('combobox',{name:'Country of origin'})).toHaveValue('Belgium');
 });

 test('a component without controls shows its first example once',async({page})=>{
  const row=registry.components.find(item=>item.slug==='record-row')!;
  await page.goto('/components/record-row');
  await expect(stage(page).locator('[data-slot="record-row"]').first()).toBeVisible({timeout:30000});
  await expect(stage(page).locator('.example-code-tools')).toContainText(row.examples[0]!.name);
  await expect(page.locator('[data-example-block]')).toHaveCount(row.examples.length-1);
  await expect(page.locator('[data-example-block]').getByRole('heading',{level:3,name:row.examples[0]!.name,exact:true})).toHaveCount(0);
 });
});

test.describe('on this page',()=>{
 test.use({viewport:{width:1440,height:900}});
 test('marks the section being read and leads to it',async({page})=>{
  await page.goto('/components/button');
  const nav=page.getByRole('navigation',{name:'On this page'});
  // Every link has its place on the page.
  const missing=await nav.getByRole('link').evaluateAll(links=>links.map(link=>link.getAttribute('href')!).filter(href=>!document.getElementById(href.slice(1))));
  expect(missing).toEqual([]);
  await expect(page.locator('[data-example-loading]')).toHaveCount(0,{timeout:30000});
  const props=nav.getByRole('link',{name:'Props',exact:true});
  await props.click();
  await expect(page).toHaveURL(/#props$/);
  await expect(page.getByRole('heading',{level:2,name:'Props',exact:true})).toBeInViewport();
  await expect(nav.locator('[aria-current]')).toHaveCount(1);
  await expect(nav.locator('li[data-open]').getByRole('link',{name:'Props',exact:true})).toBeInViewport();
 });
});

test.describe('texts and props',()=>{
 test('a long list of uses opens on request',async({page})=>{
  await page.goto('/components/editor');
  const uses=page.locator('.use-cases [data-kind=use] li');
  await expect(uses.filter({visible:true})).toHaveCount(5);
  const more=page.getByRole('button',{name:/^Show \d+ more: when to use Editor$/});
  // A press on a slow machine can land after its own timeout, so the button may already have done its work.
  await expect(async()=>{if(await more.count())await more.click({timeout:1500});await expect(more).toHaveCount(0,{timeout:1500});}).toPass({timeout:15000});
  await expect(uses.filter({visible:true})).toHaveCount(registry.components.find(item=>item.slug==='editor')!.whenToUse.length);
 });

 for(const width of [390,820])test(`props keep their type, default and whole description at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.goto('/components/button');
  const table=page.getByRole('region',{name:'From the Kit'});
  await expect(table.locator('.prop-facts').first()).toBeVisible();
  const cut=()=>table.locator('.prop-description').evaluateAll(nodes=>nodes.filter(node=>{const box=node.getBoundingClientRect();const frame=node.closest('section')!.getBoundingClientRect();return box.width<200||box.right>frame.right;}).length);
  await expect.poll(cut).toBe(0);
 });
});

test.describe('component examples',()=>{
 test('open and close their code in place, with the keyboard too',async({page})=>{
  await page.goto('/components/button');
  const first=block(page,0);
  await expect(first.locator('[data-slot="button"]').first()).toBeVisible();
  await expect(first.locator('pre')).toHaveCount(0);
  await showCode(first);
  await expect(first.locator('pre')).toContainText('<Button');
  // The live example stays while its code is open.
  await expect(first.locator('.example-canvas')).toBeVisible();
  const hide=first.getByRole('button',{name:'Hide code'});
  await hide.focus();
  await page.keyboard.press('Enter');
  await expect(first.locator('pre')).toHaveCount(0);
  await expect(first.getByRole('button',{name:'Show code'})).toBeFocused();
 });
 test('copy code puts the snippet on the clipboard',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/components/button');
  const first=block(page,0);
  await showCode(first);
  const snippet=(await first.locator('pre').innerText()).trim();
  expect(snippet).toMatch(/^import /);
  await expectCopied(page,async()=>{
   await first.getByRole('button',{name:'Copy code'}).click();
   await expect(first.getByRole('button',{name:'Copied'})).toBeVisible();
  },text=>expect(text.trim()).toBe(snippet));
 });
 test('code has syntax colors that differ between light and dark',async({page})=>{
  await page.goto('/components/button');
  const colors=()=>page.locator('.doc-preview pre [data-token]').evaluateAll(tokens=>[...new Set(tokens.map(token=>getComputedStyle(token).color))].sort());
  await expect(page.locator('.doc-preview pre [data-token]').first()).toBeVisible();
  const light=await colors();
  expect(light.length).toBeGreaterThanOrEqual(3);
  await page.evaluate(()=>localStorage.setItem('revido-kit-theme','dark'));
  await page.reload();
  await expect.poll(colors).not.toEqual(light);
  expect((await colors()).length).toBeGreaterThanOrEqual(3);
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
   await expect(matrix.getByRole('cell')).toHaveCount(32);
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
  await expect(page.locator('.doc-preview pre')).toContainText('<EditorProvider');
 });

 test('pages render each live example inside its block',async({page})=>{
  await page.goto('/components/badge');
  await expect(page.locator('[data-example-block] [data-slot="badge"]').first()).toBeVisible();
 });

 test('code stays at hand for a part with a single example',async({page})=>{
  await page.goto('/components/message-copy-button');
  await expect(page.locator('.doc-preview pre')).toContainText('MessageCopyButton');
  await expect(page.locator('[data-example-block]')).toHaveCount(0);
 });

 test('examples that act on their own wait to be asked',async({page})=>{
  await page.goto('/components/attachment-preview');
  // Wait until the example blocks have finished loading, or a late modal would be missed.
  await expect(page.locator('[data-example-block] .example-canvas').first()).not.toContainText('Loading preview',{timeout:30000});
  await page.waitForTimeout(800);
  await expect.poll(()=>page.evaluate(openLayers)).toBe(0);
  await page.locator('.doc-preview').getByRole('button',{name:'Show live preview'}).click();
  await expect.poll(()=>page.evaluate(openLayers)).toBe(1);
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
    const dialogs=await tab.evaluate(openLayers);
    const state=await tab.evaluate(()=>({
     focused:!!document.activeElement?.closest('[data-example-block]'),
     scrolled:scrollY>50,
    }));
    if(dialogs||state.focused||state.scrolled)offenders.push(`${slug} ${JSON.stringify({dialogs,...state})}`);
   }
   await tab.close();
  }));
  expect(offenders.sort()).toEqual([]);
 });
 });
});
