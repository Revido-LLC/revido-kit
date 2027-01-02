import {existsSync} from 'node:fs';
import {test,expect,type Page} from '@playwright/test';
import registry from '@revido/kit/registry.json' with {type:'json'};
import {scanStages} from './scan-stages';
import {scanStructure} from './scan-structure';

test('shows the real component preview and fails closed for unknown pages',async({page})=>{
 await page.goto('/components/badge');
 // A freshly compiled page can take a while under a busy dev server (the whole suite runs in parallel), so allow headroom.
 await expect(page.getByRole('heading',{name:'Badge',exact:true})).toBeVisible({timeout:30000});
 await expect(page.locator('.doc-preview [data-slot="badge"]').first()).toBeVisible({timeout:30000});
 const missing=await page.goto('/components/does-not-exist');
 expect(missing?.status()).toBe(404);
});

/** Whether the page scrolls sideways, and by how much. */
const overflow=(page:Page)=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);

// Every component page, on the production export. Each shard keeps a few tabs open and moves between pages through the
// site's own router, so the app starts once per tab instead of once per page.
test.describe('every component page, as shipped',()=>{
 test.use({baseURL:'http://localhost:3188',viewport:{width:1280,height:900}});
 test.describe.configure({mode:'parallel'});
 const SHARDS=4;
 const TABS=2;
 for(let shard=0;shard<SHARDS;shard++){
  test(`previews keep their room and nothing scrolls sideways (${shard+1}/${SHARDS})`,async({context})=>{
   test.skip(!existsSync(new URL('../out/components/button.html',import.meta.url)),'needs the production export: run pnpm build first');
   test.setTimeout(240000);
   await context.route('**/api/**',route=>route.abort());
   const queue=registry.components.map(item=>item.slug).filter((_,index)=>index%SHARDS===shard);
   const expected=queue.length;
   const problems:string[]=[];
   let scanned=0;
   await Promise.all(Array.from({length:TABS},async()=>{
    const tab=await context.newPage();
    await tab.goto('/docs');
    await tab.waitForFunction(()=>Boolean((window as unknown as {next?:{router?:unknown}}).next?.router),undefined,{polling:50});
    for(let slug=queue.shift();slug;slug=queue.shift()){
     await tab.setViewportSize({width:1280,height:900});
     await tab.evaluate(path=>(window as unknown as {next:{router:{push(path:string):void}}}).next.router.push(path),`/components/${slug}`);
     await tab.waitForFunction(path=>location.pathname===path
      &&document.querySelector('[data-component-header]')
      &&!document.querySelector('[data-example-loading]')
      &&!document.querySelector('.preview-stage')?.textContent?.startsWith('Loading preview'),`/components/${slug}`,{polling:50,timeout:20000});
     for(const problem of await tab.evaluate(scanStructure))problems.push(`${slug}: ${problem}`);
     for(const width of [1280,375]){
      await tab.setViewportSize({width,height:900});
      for(const problem of await tab.evaluate(scanStages))problems.push(`${slug} at ${width}px: ${problem}`);
      // The page keeps room free for a preview that is still loading, so nothing below moves when it arrives.
      const outgrown=await tab.evaluate(()=>{
       const box=document.querySelector<HTMLElement>('.preview-content');
       if(!box)return 0;
       const live=box.querySelector('.example-canvas');
       // A map is only drawn here, in a box whose height is set.
       if(!live&&box.querySelector('.stage-picture-frame:last-child'))return 0;
       const canvas=getComputedStyle(live!);
       // The height the preview asks for by itself: beside a long list of controls the stage is taller than that.
       const needed=Math.ceil(box.querySelector('.preview-stage')!.getBoundingClientRect().height+parseFloat(canvas.paddingBlockStart)+parseFloat(canvas.paddingBlockEnd));
       // Under a still picture, which has a set height of its own, the live component keeps the room.
       const room=box.querySelector('.stage-picture')?canvas.minBlockSize:getComputedStyle(box).minBlockSize;
       return needed-parseFloat(room)>8?needed:0;
      });
      if(outgrown)problems.push(`${slug} at ${width}px: the stage needs ${outgrown}px and has no room kept for it; set it in stage-room.ts`);
      // Two small examples share a row; one that scrolls there has grown and must leave compact-examples.ts.
      for(const name of await tab.evaluate(()=>innerWidth<1024?[]:[...document.querySelectorAll<HTMLElement>('[data-half]')].filter(example=>{const canvas=example.querySelector('.example-canvas')!;return canvas.scrollWidth>canvas.clientWidth;}).map(example=>example.getAttribute('aria-label'))))problems.push(`${slug} at ${width}px: "${name}" no longer fits half a row; take it out of compact-examples.ts`);
      const extra=await overflow(tab);
      if(extra>0)problems.push(`${slug} at ${width}px: the page scrolls sideways by ${extra}px`);
     }
     scanned++;
    }
    await tab.close();
   }));
   expect(scanned).toBe(expected);
   expect(problems.sort()).toEqual([]);
  });
 }

 test('the scan notices a component that lost its room',async({page})=>{
  await page.goto('/components/callout');
  await expect(page.locator('.example-canvas [data-slot="callout"]').first()).toBeVisible();
  expect(await page.evaluate(scanStages)).toEqual([]);
  // The old stage: a centred flex row, where a component that measures its container shrinks to one letter per line.
  await page.addStyleTag({content:'.preview-stage.preview-stage{inline-size:fit-content!important;min-inline-size:0!important}'});
  expect(await page.evaluate(scanStages)).not.toEqual([]);
 });

 test('small components stay centred at their own size',async({page})=>{
  for(const [slug,slot] of [['button','button'],['badge','badge'],['avatar','avatar']] as const){
   await page.goto(`/components/${slug}`);
   const box=page.locator('.preview-content');
   const first=box.locator(`[data-slot="${slot}"]`).first();
   await expect(first).toBeVisible();
   const measured=await box.evaluate((element,name)=>{
    const outer=element.getBoundingClientRect();
    const items=[...element.querySelectorAll(`[data-slot="${name}"]`)].map(item=>item.getBoundingClientRect());
    const start=Math.min(...items.map(item=>item.left));const end=Math.max(...items.map(item=>item.right));
    return {offset:Math.abs((start+end)/2-(outer.left+outer.right)/2),widest:Math.max(...items.map(item=>item.width))};
   },slot);
   expect(measured.offset,`${slug} is centred`).toBeLessThan(24);
   expect(measured.widest,`${slug} keeps its own width`).toBeLessThan(240);
  }
 });

 test('no other page scrolls sideways on a phone',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  for(const path of ['/','/docs','/components','/examples','/examples/inbox','/examples/invoice-review','/examples/event-explorer','/examples/monitor-settings','/build','/share']){
   await page.goto(path);
   await expect(page.locator('#main-content')).toBeVisible();
   expect(await overflow(page),path).toBeLessThanOrEqual(0);
  }
 });

 test('long code samples stay in their panel and scroll with the keyboard',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await page.goto('/components/callout');
  const panel=page.locator('.example-code').first();
  const code=panel.locator('pre');
  await expect(code).toHaveAttribute('tabindex','0');
  const [box,inner]=[(await panel.boundingBox())!,(await code.boundingBox())!];
  expect(inner.x+inner.width).toBeLessThanOrEqual(box.x+box.width+1);
  await code.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(()=>code.evaluate(element=>element.scrollLeft)).toBeGreaterThan(0);
 });

 test('a code sample that is rewritten after the page loads still scrolls with the keyboard',async({page})=>{
  // The DataTable sample is replaced once its demo has loaded, while its panel keeps the same width.
  // So narrow that its longest line never fits, whatever font the computer has for code.
  await page.setViewportSize({width:320,height:812});
  await page.goto('/components/data-table');
  const code=page.locator('.doc-preview .example-code pre');
  await expect(code).toContainText('Team members',{timeout:30000});
  await expect.poll(()=>code.evaluate(element=>element.scrollWidth>element.clientWidth)).toBe(true);
  await expect(code).toHaveAttribute('tabindex','0');
 });

 test('wide example grids scroll with the keyboard',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await page.goto('/components/callout');
  const grid=page.locator('.example-canvas [data-slot="example-matrix"]').first();
  await expect(grid).toHaveAttribute('tabindex','0',{timeout:30000});
  await grid.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(()=>grid.evaluate(element=>element.scrollLeft)).toBeGreaterThan(0);
 });

 test('registry text shows inline code, not backticks',async({page})=>{
  for(const slug of ['command','avatar','number-field']){
   await page.goto(`/components/${slug}`);
   await expect(page.locator('#main-content li code, .example-block-head code').first()).toBeAttached();
   const raw=await page.locator('.component-header p, .example-block-head p, #main-content li').evaluateAll(nodes=>nodes.map(node=>node.textContent??'').filter(text=>text.includes('`')));
   expect(raw,slug).toEqual([]);
  }
 });
});
