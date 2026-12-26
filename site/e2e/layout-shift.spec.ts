import {test, expect, type Page} from '@playwright/test';
import {existsSync} from 'node:fs';

/** What moved by itself while the page loaded, on an empty cache. 0 is still, 0.1 is annoying. */
test.use({baseURL:'http://localhost:3188'});

async function shift(page:Page,path:string,ready:string,fonts:'late'|'never'){
 test.skip(!existsSync(new URL('../out/components/button.html',import.meta.url)),'needs the production export: run pnpm build first');
 await page.route('**/api/**',route=>route.abort());
 await page.route(/\.(woff2|ttf)(\?|$)/,async route=>{if(fonts==='never')return route.abort();await new Promise(done=>setTimeout(done,1200));await route.continue();});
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
 const {score,moved}=await shift(page,'/','h1','late');
 expect(score,moved.join('\n')).toBeLessThan(.02);
});

// Without the web font: a line of text that breaks elsewhere when the font arrives depends on the machine's own fonts, and
// this is about the room for the preview.
for(const slug of ['data-grid','file-preview','calendar'])for(const width of [1440,390])test(`${slug} keeps room for its preview at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 const {score,moved}=await shift(page,`/components/${slug}`,'.doc-preview .preview-stage > :not(:empty)','never');
 expect(score,moved.join('\n')).toBeLessThan(.02);
});
