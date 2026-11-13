import {expect,test} from '@playwright/test';

test('Rev page polish: the readable column shares its right edge with the composer',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/preview/conversation/0');
  const conversation=page.locator('[data-slot="example-canvas"] [data-slot="conversation"]');
  await expect(conversation.locator('[data-slot="conversation-footer"] [data-slot="editor-composer"]')).toBeVisible();
  const widths=await conversation.evaluate(root=>{
    const box=(selector:string)=>root.querySelector(selector)!.getBoundingClientRect();
    const answers=[...root.querySelectorAll('[data-from="assistant"] [data-slot="message-body"]')];
    return {column:box('[data-slot="conversation-content"]').width,contentRight:box('[data-slot="conversation-content"]').right,footerRight:box('[data-slot="conversation-footer"] > div:last-child').right,userRight:box('[data-from="user"] [data-slot="message-bubble"]').right,answerRight:answers.at(-1)!.getBoundingClientRect().right,body:answers.at(-1)!.getBoundingClientRect().width};
  });
  expect(widths.column).toBe(576);
  expect(widths.body).toBe(536);
  for(const edge of [widths.footerRight,widths.userRight,widths.answerRight])expect(Math.abs(edge-widths.contentRight)).toBeLessThanOrEqual(1);
});

test('Rev page polish: five and six column tables fit a 536px body at 1440',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/preview/prose/1');
  const prose=page.locator('[data-slot="example-canvas"] [data-slot="prose"]');
  await expect(prose.locator('p').nth(1)).toContainText('confirm owners');
  await page.evaluate(()=>document.fonts.ready);
  const five=await prose.evaluate(root=>{
    const p=root.querySelectorAll('p')[1]!;
    const text=p.firstChild!;
    const tops:number[]=[];
    for(let index=0;index<text.textContent!.length;index++){const range=document.createRange();range.setStart(text,index);range.setEnd(text,index+1);tops.push(Math.round(range.getBoundingClientRect().top));}
    const table=root.querySelector('table')!;
    return {body:root.getBoundingClientRect().width,firstLine:tops.filter(top=>top===tops[0]).length,table:table.getBoundingClientRect().width,scroll:table.scrollWidth,client:table.clientWidth,lead:getComputedStyle(root.querySelector('p')!).fontSize,bodySize:getComputedStyle(p).fontSize};
  });
  expect(five.body).toBe(536);
  expect(five.firstLine).toBeGreaterThanOrEqual(65);
  expect(five.firstLine).toBeLessThanOrEqual(85);
  expect(five.table).toBe(536);
  expect(five.scroll).toBeLessThanOrEqual(five.client);
  expect(five.lead).toBe('16px');
  expect(five.bodySize).toBe('14px');
  await page.goto('/preview/prose/4');
  const wide=page.locator('[data-slot="example-canvas"] [data-slot="prose"] table');
  await expect(wide.locator('th')).toHaveCount(6);
  expect(await wide.evaluate(table=>table.scrollWidth<=table.clientWidth)).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('Rev page polish: phone overflow follows notifications and non-Rev accessory has a baseline',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await page.goto('/preview/page-header/0');
  const canvas=page.locator('[data-slot="example-canvas"]');
  const bar=canvas.locator('[data-slot="page-bar"]').first();
  await expect(bar.getByRole('button',{name:'More page actions'})).toBeVisible();
  const metrics=await bar.evaluate(root=>{
    const bell=root.querySelector('[aria-label="Notifications"]')!;
    const more=root.querySelector('[aria-label="More page actions"]')!;
    return {width:root.getBoundingClientRect().width,height:root.getBoundingClientRect().height,order:Boolean(bell.compareDocumentPosition(more)&Node.DOCUMENT_POSITION_FOLLOWING)};
  });
  expect(metrics.width).toBeGreaterThanOrEqual(373);
  expect(metrics.height).toBeGreaterThanOrEqual(54);
  expect(metrics.height).toBeLessThanOrEqual(62);
  expect(metrics.order).toBe(true);
  await expect(canvas.getByRole('button',{name:'Retry saving'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.goto('/preview/page-header/2');
  await expect(page.locator('[data-slot="example-canvas"] [data-slot="page-bar-accessory"]')).toContainText('Shared project');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('Rev page polish: the same overflow menu opens the questions submenu',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await page.goto('/preview/page-header/3');
  await page.getByRole('button',{name:'More page actions'}).click();
  const menu=page.getByRole('menu',{name:'More page actions'});
  await expect(menu.getByRole('menuitem',{name:'Your questions'})).toBeVisible();
  expect(await menu.getByRole('menuitem').allTextContents()).toEqual(['Your questions','Sources','Export']);
  await menu.getByRole('menuitem',{name:'Your questions'}).click();
  await expect(page.getByRole('menu',{name:'Your questions'}).getByRole('menuitem',{name:'What changed in scope?'})).toBeVisible();
});

test('Rev page polish: a touch action stays visible while answer text remains selectable',async({browser})=>{
  const context=await browser.newContext({viewport:{width:375,height:812},hasTouch:true,isMobile:true});
  const page=await context.newPage();
  try{
    await page.goto('/preview/message/7');
    await expect(page.getByText('The scope changed.',{exact:true})).toBeVisible();
    const state=await page.locator('[data-slot="message"]').filter({hasText:'The scope changed.'}).evaluate(root=>{
      const body=root.querySelector('[data-slot="message-body"]')!;
      const meta=root.querySelector('[data-slot="message-meta"]')!;
      const text=body.firstChild!;
      const range=document.createRange();range.setStart(text,0);range.setEnd(text,5);
      const selection=getSelection()!;selection.removeAllRanges();selection.addRange(range);
      return {coarse:matchMedia('(pointer: coarse)').matches,actionOpacity:getComputedStyle(meta).opacity,touchAction:getComputedStyle(body).touchAction,selected:selection.toString(),slack:root.textContent!.includes('From Slack')};
    });
    expect(state).toEqual({coarse:true,actionOpacity:'1',touchAction:'auto',selected:'The s',slack:true});
  }finally{await context.close();}
});
