import {test, expect, type Page} from '@playwright/test';
import {existsSync} from 'node:fs';
import registry from '@revido/kit/registry.json' with {type:'json'};
import {plainLine} from '../src/features/catalog/plain-words';

/** What moved by itself while the page loaded, on an empty cache with fonts that arrive late. 0 is still, 0.1 is annoying. */
test.use({baseURL:'http://localhost:3188'});

async function shift(page:Page,path:string,ready:string){
 test.skip(!existsSync(new URL('../out/components/button.html',import.meta.url)),'needs the production export: run pnpm build first');
 await page.route('**/api/**',route=>route.abort());
 await page.route(/\.(woff2|ttf)(\?|$)/,async route=>{await new Promise(done=>setTimeout(done,1200));await route.continue();});
 await page.addInitScript(()=>{
  const seen={score:0,moved:[] as string[]};
  (window as unknown as {shift:typeof seen}).shift=seen;
  new PerformanceObserver(list=>{for(const entry of list.getEntries() as (PerformanceEntry&{value:number;hadRecentInput:boolean;sources:{node?:Element;previousRect:DOMRect;currentRect:DOMRect}[]})[]){
   if(entry.hadRecentInput)continue;
   seen.score+=entry.value;
   seen.moved.push(...entry.sources.map(({node,previousRect,currentRect})=>`${node?.nodeName} ${node instanceof Element?node.className:''} ${Math.round(previousRect.top)}+${Math.round(previousRect.height)} -> ${Math.round(currentRect.top)}+${Math.round(currentRect.height)}`));
  }}).observe({type:'layout-shift',buffered:true});
 });
 await page.goto(path);
 await page.locator(ready).first().waitFor();
 await page.evaluate(()=>document.fonts.ready);
 await page.waitForTimeout(500);
 return page.evaluate(()=>(window as unknown as {shift:{score:number;moved:string[]}}).shift);
}

for(const width of [360,390,412])test(`the home page stays still at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:844});
 const {score,moved}=await shift(page,'/','h1');
 expect(score,moved.join('\n')).toBeLessThan(.02);
});

// The stand-in for a web font is sized to match it, so lines break in the same place before and after it arrives. A
// description that ends within about 1% of the line may still differ; this counts how many do.
for(const width of [1440,390])test(`descriptions keep their lines when the web font arrives at ${width}px`,async({page})=>{
 test.skip(!existsSync(new URL('../out/components/button.html',import.meta.url)),'needs the production export: run pnpm build first');
 await page.setViewportSize({width,height:900});
 let release=()=>{};const held=new Promise<void>(done=>{release=done});
 await page.route(/\.(woff2|ttf)(\?|$)/,async route=>{await held;await route.continue();});
 await page.goto('/components/data-grid',{waitUntil:'domcontentloaded'});
 await page.locator('.component-header p').waitFor();
 const heights=()=>page.evaluate(texts=>{
  const line=document.querySelector<HTMLElement>('.component-header p')!;
  // All of them at once, so the page is laid out once.
  const copies=texts.map(value=>{const copy=line.cloneNode() as HTMLElement;copy.textContent=value;return copy});
  line.after(...copies);
  const result=copies.map(copy=>copy.offsetHeight);
  for(const copy of copies)copy.remove();
  return result;
 },registry.components.map(item=>plainLine({slug:item.slug,description:item.description,isPart:'composedWith' in item})));
 const before=await heights();
 release();
 await page.waitForFunction(()=>[...document.fonts].some(font=>font.family.includes('Inter Variable')&&font.status==='loaded'));
 await page.evaluate(()=>document.fonts.ready);
 const after=await heights();
 const moved=registry.components.filter((_,index)=>before[index]!==after[index]).map(item=>item.slug);
 expect(moved.length,moved.join(', ')).toBeLessThanOrEqual(Math.ceil(registry.components.length*.05));
});

for(const slug of ['data-grid','file-preview','calendar'])for(const width of [1440,390])test(`${slug} keeps room for its preview at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 const {score,moved}=await shift(page,`/components/${slug}`,'.doc-preview .preview-stage > :not(:empty)');
 expect(score,moved.join('\n')).toBeLessThan(.02);
});
