import {expect,test,type Page} from '@playwright/test';

test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});

/** Amounts and percentages that stand on more than one line, or stick out of the box they are in. */
const brokenNumbers=(page:Page,within:string)=>page.locator(within).first().evaluate(root=>{
 const broken:string[]=[];
 const words=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 for(let node=words.nextNode();node;node=words.nextNode()){
  const text=node.textContent!.trim();
  if(!/^[−€]*[\d.,]+%?$/.test(text)||!node.parentElement!.checkVisibility())continue;
  const range=document.createRange();
  range.selectNodeContents(node);
  const box=range.getBoundingClientRect();
  const frame=node.parentElement!.getBoundingClientRect();
  if(new Set([...range.getClientRects()].map(rect=>Math.round(rect.top))).size>1||box.right>frame.right+1)broken.push(text);
 }
 return broken;
});

for(const width of [320,360,390]){
 test(`the finance app of the home page keeps its amounts and its buttons whole at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto('/');
  const app=page.locator('[data-slot=page-bar]',{hasText:'Overview'}).first();
  await expect(async()=>{
   await page.getByRole('radio',{name:'Finance',exact:true}).tap();
   await expect(app).toBeVisible({timeout:1500});
  }).toPass({timeout:30000});
  await expect(page.getByText('€1,366,000',{exact:true}).first()).toBeVisible();
  expect(await brokenNumbers(page,'main')).toEqual([]);
  const button=(await app.getByRole('button',{name:'Export'}).boundingBox())!;
  const bar=(await app.boundingBox())!;
  expect(button.x+button.width).toBeLessThanOrEqual(bar.x+bar.width);
  await page.getByRole('radio',{name:'6 months'}).or(page.getByRole('button',{name:'6 months'})).filter({visible:true}).first().tap();
  await expect(page.getByText('€796,000',{exact:true}).first()).toBeVisible();
 });
}

for(const look of ['own','kit','other'])for(const width of [320,768,1024]){
 test(`the finance and monitor examples keep their numbers whole at ${width}px, look ${look}`,async({page})=>{
  await page.setViewportSize({width,height:844});
  for(const slug of ['finance','monitor-settings']){
   await page.goto(`/examples/${slug}/app${look==='own'?'':`?look=${look}`}`);
   await expect(page.locator('[data-ready=true]')).toBeVisible({timeout:30000});
   expect(await brokenNumbers(page,'main'),slug).toEqual([]);
  }
 });
}

for(const width of [320,768,1024,1200]){
 test(`the numbers of the shades stay on one line at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.goto('/colors');
  await expect(page.getByRole('heading',{level:1})).toBeVisible();
  expect(await brokenNumbers(page,'main')).toEqual([]);
 });
}

for(const width of [320,820,1024]){
 test(`a finger hits every link of the header and the footer at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.goto('/colors');
  const small=await page.locator('.nav :is(a,button),.site-footer a').evaluateAll(items=>items.flatMap(item=>{
   if(!item.checkVisibility()||item.closest('.site-skip'))return [];
   const {height}=item.getBoundingClientRect();
   return height<44?[`${item.getAttribute('aria-label')??item.textContent}: ${height}`]:[];
  }));
  expect(small).toEqual([]);
 });
}

test('a long name or an example with its own width does not push a component page sideways at 320px',async({page})=>{
 await page.setViewportSize({width:320,height:800});
 for(const slug of ['conversation-outline-button','steps']){
  await page.goto(`/components/${slug}`);
  await expect(page.locator('.doc-preview .preview-stage').first()).toBeVisible({timeout:30000});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth),slug).toBe(320);
 }
});

for(const width of [320,390]){
 test(`the inbox example shows every time in full at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto('/examples/inbox');
  const times=page.frameLocator('iframe').first().locator('[data-slot=conversation-row-time]');
  await expect(times.first()).toBeVisible({timeout:30000});
  // The widths hold once the app runs in its own font.
  await times.first().evaluate(async time=>{const {fonts}=time.ownerDocument;await new Promise(done=>setTimeout(done,500));await fonts.ready;});
  expect(await times.evaluateAll(all=>all.filter(time=>[...time.children].some(text=>text.scrollWidth>text.clientWidth)).map(time=>time.textContent))).toEqual([]);
 });
}
