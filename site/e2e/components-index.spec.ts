import {expect,test,type Page} from '@playwright/test';
import registry from '@revido/kit/registry.json' with {type:'json'};
import {scanStages} from './scan-stages';

const realComponents=registry.components.filter(component=>component.hasPreview).length;
const cards=(page:Page)=>page.locator('.components-main section[data-job] a[href^="/components/"]');
const search=(page:Page)=>page.locator('.components-main').getByRole('searchbox',{name:'Filter components'});
const groups=(page:Page)=>page.locator('.gallery-toolbar').getByRole('navigation',{name:'Groups'});
const toolbar=(page:Page)=>page.locator('.gallery-toolbar');
const tile=(page:Page,slug:string)=>page.locator('.gallery-tile').filter({has:page.locator(`a[href="/components/${slug}"]`)});
const primary=(page:Page)=>page.evaluate(()=>{const element=document.querySelector('[data-thumbnail="ready"]');return element?getComputedStyle(element).getPropertyValue('--primary').trim():null});
const queryString=(page:Page)=>new URL(page.url()).search;
const scrollY=(page:Page)=>page.evaluate(()=>window.scrollY);
// Typing or pressing before the page hydrates never reaches React, so retry until the menu is there.
const choose=async(page:Page,role:'menuitemradio'|'menuitemcheckbox',name:string)=>{
 await expect(async()=>{
  if(!await page.getByRole('menu').isVisible())await page.getByRole('button',{name:/^Filter/}).click();
  await expect(page.getByRole('menu')).toBeVisible({timeout:1500});
 }).toPass({timeout:20000});
 await page.getByRole(role,{name}).click();
 await page.keyboard.press('Escape');
 await expect(page.getByRole('menu')).toHaveCount(0);
};
// A tile loads its preview once it has been near the viewport. On a busy machine a timed scroll can pass a tile before
// the browser reports it, and that tile then stays pending however long we wait. So keep bringing the first pending card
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
  await choose(page,'menuitemcheckbox','Show parts of components');
  await expect(cards(page)).toHaveCount(registry.components.length);
  await expect.poll(()=>queryString(page)).toBe('?parts=1');
 });

 test('searches and filters, keeps the URL in step without adding history, and announces the count',async({page})=>{
  await page.goto('/components');
  await expect(cards(page)).toHaveCount(realComponents);
  const entries=await page.evaluate(()=>history.length);
  await choose(page,'menuitemradio','Stable only');
  await search(page).fill('date');
  await expect.poll(()=>queryString(page)).toBe('?q=date&status=stable');
  expect(await page.evaluate(()=>history.length)).toBe(entries);
  const shown=await page.locator('.gallery-tile').count();
  expect(shown).toBeGreaterThan(0);
  await expect(page.getByRole('status',{name:'Results'})).toHaveText(`${shown} components`);
  await expect(page.locator('section[data-job]')).toHaveCount(0);
  await choose(page,'menuitemradio','Any status');
  await expect.poll(()=>queryString(page)).toBe('?q=date');
 });

 test('restores a shared filtered view from the URL',async({page})=>{
  await page.goto('/components?q=date&status=stable');
  await expect(search(page)).toHaveValue('date');
  await expect(page.getByRole('button',{name:'Filter, 1 on'})).toBeVisible();
  await expect(tile(page,'date-picker')).toBeVisible();
  await expect(tile(page,'button')).toHaveCount(0);
 });

 test('opens at the group a breadcrumb names, just under the toolbar, and keeps all others',async({page})=>{
  await page.goto('/components?job=show-records');
  const title=page.locator('#job-show-records-title');
  await expect(title).toBeInViewport();
  const top=(await title.boundingBox())!.y;
  const bar=(await toolbar(page).boundingBox())!;
  expect(top).toBeGreaterThanOrEqual(bar.y+bar.height);
  expect(top).toBeLessThan(bar.y+bar.height+60);
  await expect(cards(page)).toHaveCount(realComponents);
 });

 test('finds a part by name even though parts are hidden, and says whose part it is',async({page})=>{
  await page.goto('/components');
  await search(page).fill('avatar fallback');
  const part=page.locator('.gallery-tile a[href="/components/avatar-fallback"]');
  await expect(part).toBeVisible();
  await expect(part).toContainText('Part of Avatar');
 });

 test('shows an empty state that clears',async({page})=>{
  await page.goto('/components');
  await search(page).fill('zzzzqqqq');
  await expect(page.getByText('Nothing found for “zzzzqqqq”')).toBeVisible();
  await expect(page.getByRole('status',{name:'Results'})).toHaveText('No components found');
  await page.getByRole('button',{name:'Clear filters'}).click();
  await expect(search(page)).toHaveValue('');
  await expect(cards(page)).toHaveCount(realComponents);
 });

 test('one row follows while scrolling, names the group on screen, and jumps to another',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/components');
  const links=groups(page).getByRole('link');
  await expect(links).toHaveText(['Actions','Input','Records','Charts','Chat & AI','Navigate','Layout','Feedback','Overlays']);
  // One row: everything in it stands on the same line, and no name is hidden behind a scroll.
  const middles=await toolbar(page).evaluate(bar=>[...bar.querySelectorAll('input,a,button')].filter(item=>(item as HTMLElement).offsetWidth>0).map(item=>{const box=item.getBoundingClientRect();return Math.round(box.top+box.height/2)}));
  expect(Math.max(...middles)-Math.min(...middles)).toBeLessThanOrEqual(2);
  expect(await groups(page).locator('ul').evaluate(list=>list.scrollWidth<=list.clientWidth+1)).toBe(true);
  await links.filter({hasText:'Layout'}).click();
  await expect(page).toHaveURL(/#job-structure-a-page$/);
  await expect(links.filter({hasText:'Layout'})).toHaveAttribute('aria-current','true');
  await expect(groups(page).locator('[aria-current]')).toHaveCount(1);
  const header=(await page.getByRole('banner',{name:'Revido Kit'}).boundingBox())!;
  expect((await toolbar(page).boundingBox())!.y).toBe(header.height);
  const title=(await page.locator('#job-structure-a-page-title').boundingBox())!;
  expect(title.y).toBeGreaterThanOrEqual(header.height+(await toolbar(page).boundingBox())!.height);
  expect(title.y).toBeLessThan(260);
 });

 test('after a jump with the keyboard, Tab goes on in that group',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/components');
  await firstPreview(page);
  await groups(page).getByRole('link',{name:'Navigate'}).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#job-navigate-title')).toBeFocused();
  await expect(page.locator('#job-navigate-title')).toBeInViewport();
  await page.keyboard.press('Tab');
  expect(await page.evaluate(()=>document.activeElement!.closest('section')?.id)).toBe('job-navigate');
 });

 test('nothing moves when the previews arrive: the page has its full height from the start',async({page})=>{
  test.setTimeout(120000);
  await page.goto('/components');
  await expect(cards(page)).toHaveCount(realComponents);
  const height=()=>page.evaluate(()=>document.documentElement.scrollHeight);
  const before=await height();
  await loadEveryPreview(page);
  expect(await height()).toBe(before);
 });

 test('search results start at the top, and clearing the search goes back to the same place',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/components');
  await firstPreview(page);
  await page.evaluate(()=>window.scrollTo(0,9000));
  await page.keyboard.press('/');
  await page.keyboard.type('date');
  await expect(tile(page,'date-picker')).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(search(page)).toHaveValue('');
  await expect.poll(()=>scrollY(page)).toBe(9000);
 });

 test('follows a theme picked in the header without losing the search, and after a reload',async({page})=>{
  test.setTimeout(120000);
  await page.goto('/components?q=button');
  await firstPreview(page);
  const before=await primary(page);
  expect(before).toBeTruthy();
  await page.getByRole('button',{name:'Customize site theme'}).click();
  await page.getByRole('dialog',{name:'Site appearance'}).getByText('Grove',{exact:true}).click();
  await expect.poll(()=>primary(page)).not.toBe(before);
  const themed=await primary(page);
  await expect(search(page)).toHaveValue('button');
  await page.reload();
  await firstPreview(page);
  await expect.poll(()=>primary(page)).toBe(themed);
 });

 test('every tile is a live preview once scrolled to, at its real size',async({page})=>{
  test.setTimeout(120000);
  await page.goto('/components');
  await loadEveryPreview(page);
  const tiles=await page.locator('section[data-job] .gallery-tile').evaluateAll(nodes=>nodes.map(node=>{
   const stage=node.querySelector<HTMLElement>('.preview-stage');
   return {slug:node.querySelector('a')!.getAttribute('href')!.replace('/components/',''),state:node.querySelector('[data-thumbnail]')?.getAttribute('data-thumbnail'),scale:stage?Math.round(stage.getBoundingClientRect().width/stage.offsetWidth*100)/100:0};
  }));
  expect(tiles.filter(item=>item.state!=='ready')).toEqual([]);
  expect(tiles.filter(item=>item.scale!==1)).toEqual([]);
 });

 for(const width of [320,390,820,1440]){
  test(`no preview is a sliver or cut off at its side at ${width}px`,async({page})=>{
   test.setTimeout(120000);
   await page.setViewportSize({width,height:900});
   await page.goto('/components');
   await loadEveryPreview(page);
   // A little tile of a 320px screen has 114px inside, which is under the limits this scan has for the stages of a page.
   if(width>320)expect(await page.evaluate(scanStages)).toEqual([]);
   const wrong=await page.locator('section[data-job] .gallery-tile').evaluateAll(nodes=>nodes.flatMap(node=>{
    const slug=node.querySelector('a')!.getAttribute('href')!.replace('/components/','');
    const frame=node.querySelector('.gallery-stage')!.getBoundingClientRect();
    const stage=node.querySelector<HTMLElement>('.preview-stage')!;
    const box=stage.getBoundingClientRect();
    if(box.width<40||box.height<8)return [`${slug}: ${Math.round(box.width)}x${Math.round(box.height)}`];
    return stage.scrollWidth>stage.clientWidth+1&&box.left+stage.scrollWidth*box.width/stage.offsetWidth>frame.right+1?[`${slug}: cut off`]:[];
   }));
   expect(wrong).toEqual([]);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  });
 }

 for(const width of [320,390,820,1440]){
  test(`every beta component says so in full at ${width}px`,async({page})=>{
   await page.setViewportSize({width,height:900});
   await page.goto('/components');
   const beta=registry.components.filter(component=>component.status==='beta'&&component.hasPreview).map(component=>component.component);
   const marks=page.locator('section[data-job] .gallery-name',{has:page.locator('.gallery-beta')});
   const shown=await marks.evaluateAll(names=>names.map(name=>{
    const [row,mark,word]=[name,name.querySelector('.gallery-beta')!,name.querySelector('strong')!];
    const [outer,inner]=[row.getBoundingClientRect(),mark.getBoundingClientRect()];
    return {name:word.textContent,seen:inner.width>0&&inner.top>=outer.top-1&&inner.bottom<=outer.bottom+1&&inner.left>=outer.left-1&&inner.right<=outer.right+1,quiet:getComputedStyle(mark).color!==getComputedStyle(word).color};
   }));
   expect(beta.length).toBeGreaterThan(0);
   expect(shown.map(({name})=>name)).toEqual(expect.arrayContaining(beta));
   expect(shown.filter(({seen,quiet})=>!seen||!quiet)).toEqual([]);
  });
 }

 test('"/" focuses the search and the tab order runs start here, search, groups, filter, then the tiles',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/components');
  await firstPreview(page);
  await page.getByRole('heading',{level:1,name:'Components'}).click();
  await page.keyboard.press('/');
  await expect(search(page)).toBeFocused();
  await page.getByRole('heading',{level:1,name:'Components'}).click();
  const order:string[]=[];
  for(let i=0;i<30;i++){
   await page.keyboard.press('Tab');
   order.push(await page.evaluate(()=>{const el=document.activeElement as HTMLElement|null;return el?`${el.closest('.gallery-tile')?'tile':el.closest('.gallery-start')?'start':el.tagName}|${el.getAttribute('aria-label')??el.textContent?.trim().slice(0,30)??''}`:''}));
  }
  const at=(pattern:RegExp)=>order.findIndex(item=>pattern.test(item));
  const walk=[at(/^start\|Button/),at(/Filter components/),at(/^A\|Actions/),at(/^A\|Overlays/),at(/^BUTTON\|Filter$/),at(/^tile\|Button/),at(/^tile\|SplitButton/)];
  expect(walk.every(index=>index>=0),JSON.stringify({walk,order})).toBe(true);
  expect([...walk].sort((a,b)=>a-b)).toEqual(walk);
 });

 test('a tile reached with the keyboard stays clear of the toolbar',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/components');
  await firstPreview(page);
  await page.evaluate(()=>window.scrollTo(0,3000));
  // From a link far below, back up with the keyboard: every stop has to be visible under the sticky row.
  await page.locator('a.gallery-link[href="/components/time-field"]').focus();
  for(let i=0;i<12;i++){
   await page.keyboard.press('Shift+Tab');
   const gap=await page.evaluate(()=>document.activeElement!.getBoundingClientRect().top-document.querySelector('.gallery-toolbar')!.getBoundingClientRect().bottom);
   expect(gap).toBeGreaterThanOrEqual(0);
  }
  // The margin sits on the links, not on the root: a root scroll-padding would also act on the toolbar's own buttons.
  expect(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollPaddingTop)).toBe('auto');
 });

 test('has no console errors or failed requests while filtering',async({page})=>{
  const problems:string[]=[];
  page.on('pageerror',error=>problems.push(error.message));
  page.on('console',message=>{if(message.type()==='error'&&!message.text().startsWith('Failed to load resource'))problems.push(message.text())});
  page.on('response',response=>{if(response.status()>=400&&!new URL(response.url()).pathname.startsWith('/api/'))problems.push(`${response.status()} ${response.url()}`)});
  await page.goto('/components');
  await groups(page).getByRole('link',{name:'Navigate'}).click();
  await choose(page,'menuitemcheckbox','Show parts of components');
  await search(page).fill('tab');
  await page.waitForTimeout(800);
  expect(problems).toEqual([]);
 });

 test('no name leaves its tile, from a tablet to a wide screen',async({page})=>{
  await page.goto('http://localhost:3188/components');
  await page.evaluate(()=>document.fonts.ready);
  for(const width of [744,768,820,980,1024,1060,1100,1200,1280,1440]){
   await page.setViewportSize({width,height:800});
   const long=await page.locator('.gallery-tile').evaluateAll(tiles=>tiles.filter(tile=>tile.querySelector('.gallery-name strong')!.getBoundingClientRect().right>tile.getBoundingClientRect().right).map(tile=>tile.querySelector('.gallery-name strong')!.textContent));
   expect(long,`${width}px`).toEqual([]);
  }
 });

 test.describe('on a phone',()=>{
  test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});

  test('the groups stay under the header while the search row scrolls away',async({page})=>{
   await page.goto('/components');
   await firstPreview(page);
   for(const item of [toolbar(page).getByRole('button',{name:'All components'}),search(page),toolbar(page).getByRole('button',{name:'Filter'})])await expect(item).toBeInViewport();
   const links=groups(page).getByRole('link');
   await expect(links).toHaveCount(9);
   for(const link of await links.all())expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
   await links.filter({hasText:'Records'}).tap();
   await expect(links.filter({hasText:'Records'})).toHaveAttribute('aria-current','true');
   await expect(links.filter({hasText:'Records'})).toBeInViewport();
   const header=(await page.getByRole('banner',{name:'Revido Kit'}).boundingBox())!;
   const field=(await search(page).boundingBox())!;
   expect(field.y+field.height).toBeLessThanOrEqual(header.height);
   const bar=(await toolbar(page).boundingBox())!;
   const title=(await page.locator('#job-show-records-title').boundingBox())!;
   expect((await groups(page).boundingBox())!.y).toBeGreaterThanOrEqual(header.height-1);
   expect(title.y).toBeGreaterThanOrEqual(bar.y+bar.height);
   // Header and groups together leave most of the screen to the list.
   expect(bar.y+bar.height).toBeLessThanOrEqual(130);
   // The others are one more tap away from here.
   await links.filter({hasText:'Navigate'}).tap();
   await expect(page.getByRole('heading',{level:2,name:'Navigate'})).toBeInViewport();
  });

  test('the field stays in sight while somebody searches',async({page})=>{
   await page.goto('/components');
   await firstPreview(page);
   await search(page).fill('a');
   await expect(page.locator('.gallery-toolbar[data-searching]')).toBeVisible();
   await page.evaluate(()=>window.scrollTo(0,1500));
   await expect(search(page)).toBeInViewport();
  });

  for(const [width,columns,most] of [[320,2,25000],[390,2,25000],[768,3,18500]] as const){
   test(`the whole gallery is short enough to scan at ${width}px, and every preview fits its tile`,async({page})=>{
    test.setTimeout(120000);
    await page.setViewportSize({width,height:844});
    await page.goto('/components');
    await loadEveryPreview(page);
    expect(await page.evaluate(()=>document.documentElement.scrollHeight)).toBeLessThanOrEqual(most);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const tiles=await page.locator('section[data-job] .gallery-tile').evaluateAll(nodes=>nodes.map(node=>{
     const box=(selector:string)=>node.querySelector(selector)!.getBoundingClientRect();
     const [stage,preview,name]=[box('.gallery-stage'),box('.preview-stage'),node.querySelector<HTMLElement>('.gallery-name strong')!];
     return {slug:name.textContent,left:Math.round(stage.left),cut:preview.left<stage.left-1||preview.top<stage.top-1,runsOff:preview.right>stage.right+1,small:Math.round(preview.width/node.querySelector<HTMLElement>('.preview-stage')!.offsetWidth*100)/100<.8,blank:preview.width<16||preview.height<4,name:name.offsetWidth>name.parentElement!.clientWidth};
    }));
    expect(new Set(tiles.map(item=>item.left)).size).toBe(columns);
    expect(tiles.filter(item=>item.cut||item.small||item.blank||item.name||item.runsOff)).toEqual([]);
   });
  }
 });

 for(const width of [320,390,768,820]){
  test(`tiles that end with their buttons, a list or a text show them whole at ${width}px`,async({page})=>{
   await page.setViewportSize({width,height:900});
   await page.goto('/components');
   await firstPreview(page);
   for(const slug of ['bulk-action-bar','toolbar','combo-box','textarea','composer-surface','empty-state','alert-dialog','popover']){
    const card=tile(page,slug);
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator('[data-thumbnail=ready]'),slug).toBeVisible({timeout:20000});
    // The tile measures its preview once more when the font is there.
    await expect.poll(()=>card.evaluate(node=>{
     const frame=node.querySelector('.gallery-stage')!.getBoundingClientRect();
     const cut=[...node.querySelectorAll<HTMLElement>('button,a[data-slot],[role=option],textarea')].filter(item=>{
      const box=item.getBoundingClientRect();
      const isSeen=box.width>1&&box.height>1&&!item.closest('.gallery-link');
      return isSeen&&(box.left<frame.left||box.right>frame.right||box.bottom>frame.bottom||(item.localName==='textarea'&&item.scrollHeight>item.clientHeight+1));
     });
     return cut.map(item=>item.textContent||item.localName);
    }),slug).toEqual([]);
   }
  });
 }

 test('the toolbar sits on the page surface rather than a box of its own',async({page})=>{
  await page.goto('/components');
  const [bar,surface]=await page.evaluate(()=>['.gallery-toolbar','.site'].map(name=>getComputedStyle(document.querySelector(name)!).backgroundColor));
  expect(bar).toBe(surface);
 });
});

test('the production page lists every real component without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});
 const page=await context.newPage();
 await page.goto('http://localhost:3188/components');
 await expect(page.locator('.components-main section[data-job] a[href^="/components/"]')).toHaveCount(realComponents);
 await context.close();
});
