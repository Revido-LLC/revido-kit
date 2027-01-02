import {expect,test} from '@playwright/test';

test('chat page polish: the readable column shares its right edge with the composer',async({page})=>{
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

test('chat page polish: five and six column tables fit a 536px body at 1440',async({page})=>{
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

test('chat page polish: phone overflow follows notifications and another accessory has a baseline',async({page})=>{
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
  expect(metrics.height).toBeGreaterThanOrEqual(44);
  expect(metrics.height).toBeLessThanOrEqual(52);
  expect(metrics.order).toBe(true);
  await expect(canvas.getByRole('button',{name:'Retry saving'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.goto('/preview/page-header/2');
  await expect(page.locator('[data-slot="example-canvas"] [data-slot="page-bar-accessory"]')).toContainText('Shared project');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for (const width of [320, 375]) test(`chat page polish: questions replace the phone menu at ${width}`,async({page})=>{
  await page.setViewportSize({width,height:812});
  await page.goto('/preview/page-header/3');
  await page.getByRole('button',{name:'More page actions'}).click();
  const menu=page.getByRole('menu',{name:'More page actions'});
  await expect(menu.getByRole('menuitem',{name:'Your questions'})).toBeVisible();
  expect(await menu.getByRole('menuitem').allTextContents()).toEqual(['Sources','Export','Your questions']);
  await menu.getByRole('menuitem',{name:'Your questions'}).click();
  const questions=page.getByRole('menu',{name:'More page actions'});
  await expect(questions.getByRole('menuitem',{name:'What changed in scope?'})).toBeVisible();
  await expect(questions.getByRole('menuitem',{name:'Sources'})).toHaveCount(0);
  await questions.getByRole('menuitem',{name:'Back'}).click();
  await expect(menu.getByRole('menuitem',{name:'Your questions'})).toBeFocused();
  await menu.getByRole('menuitem',{name:'Your questions'}).press('Enter');
  await expect(questions.getByRole('menuitem',{name:'Who owns the handoff?'})).toBeVisible();
  await questions.getByRole('menuitem',{name:'Who owns the handoff?'}).press('Escape');
  await expect(menu.getByRole('menuitem',{name:'Your questions'})).toBeFocused();
});

test('chat page polish: compact and default links are visibly identified in both themes',async({page})=>{
  for (const theme of ['light','dark']) {
    await page.setViewportSize({width:1440,height:900});
    await page.goto('/preview/prose/1');
    if (theme === 'dark') await page.getByRole('button',{name:'Toggle theme'}).click();
    const link=page.locator('[data-slot="example-canvas"] [data-slot="prose"] a');
    const compact=await link.evaluate(node=>({color:getComputedStyle(node).color,decoration:getComputedStyle(node).textDecorationLine,body:getComputedStyle(node.parentElement!).color}));
    expect(compact.color).not.toBe(compact.body);
    expect(compact.decoration).toContain('underline');
    await page.goto('/preview/prose/0');
    const defaultLink=page.locator('[data-slot="example-canvas"] [data-slot="prose"] a');
    const defaultStyle=await defaultLink.evaluate(node=>({color:getComputedStyle(node).color,decoration:getComputedStyle(node).textDecorationLine,body:getComputedStyle(node.parentElement!).color}));
    expect(defaultStyle.color).not.toBe(defaultStyle.body);
    expect(defaultStyle.decoration).toContain('underline');
  }
});

test('chat page polish: on touch, floating actions stay out of the text and a tap shows them, while answer text remains selectable',async({browser})=>{
  const context=await browser.newContext({viewport:{width:375,height:812},hasTouch:true,isMobile:true});
  const page=await context.newPage();
  try{
    await page.goto('/preview/message/7');
    await expect(page.getByText('The scope changed.',{exact:true})).toBeVisible();
    const message=page.locator('[data-slot="message"]').filter({hasText:'The scope changed.'});
    const state=await message.evaluate(root=>{
      const body=root.querySelector('[data-slot="message-body"]')!;
      const meta=root.querySelector('[data-slot="message-meta"]')!;
      const text=body.firstChild!;
      const range=document.createRange();range.setStart(text,0);range.setEnd(text,5);
      const selection=getSelection()!;selection.removeAllRanges();selection.addRange(range);
      return {coarse:matchMedia('(pointer: coarse)').matches,position:getComputedStyle(meta).position,actionOpacity:getComputedStyle(meta).opacity,touchAction:getComputedStyle(body).touchAction,selected:selection.toString(),slack:root.textContent!.includes('From Slack')};
    });
    // Owner decision 2026-11-17: per-message actions never add a row on touch; a tap shows them, a tap elsewhere hides them.
    expect(state.coarse).toBe(true);
    expect(state.position).toBe('absolute');
    expect(state.actionOpacity).toBe('0');
    expect(state.touchAction).toBe('auto');
    expect(state.selected).toBe('The s');
    expect(state.slack).toBe(true);
    const body=message.locator('[data-slot="message-body"]');
    const meta=message.locator('[data-slot="message-meta"]');
    await body.evaluate(node=>{
      const rect=node.getBoundingClientRect();
      const at={bubbles:true,pointerId:7,pointerType:'touch',isPrimary:true,clientX:rect.x+4,clientY:rect.y+4};
      node.dispatchEvent(new PointerEvent('pointerdown',at));
      node.dispatchEvent(new PointerEvent('pointerup',at));
    });
    await expect(meta).toHaveAttribute('data-touch-open','true');
    await expect(meta.getByRole('button',{name:'Copy'})).toBeVisible();
    await page.evaluate(()=>document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'})));
    await expect(meta).not.toHaveAttribute('data-touch-open','true');
  }finally{await context.close();}
});

test('chat page polish: grouped time uses the text gutter and desktop actions float clear of text',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/preview/message/6');
  const group=page.locator('[data-slot="example-canvas"] [data-slot="message-group"]').first();
  const layout=await group.evaluate(root=>{
    const body=root.querySelector('[data-slot="message-body"]')!;
    const meta=root.querySelector('[data-slot="message-group-meta"]')!;
    const action=root.querySelector('[data-slot="message-meta"]')!;
    return {bodyLeft:body.getBoundingClientRect().left,metaLeft:meta.querySelector('time')!.getBoundingClientRect().left,groupTime:meta.querySelector('time')?.textContent,actionPosition:getComputedStyle(action).position,actionTop:action.getBoundingClientRect().top,logTop:root.closest('[data-slot="conversation-log"]')!.getBoundingClientRect().top,actionBottom:action.getBoundingClientRect().bottom,bodyTop:body.getBoundingClientRect().top};
  });
  expect(Math.abs(layout.bodyLeft-layout.metaLeft)).toBeLessThanOrEqual(1);
  expect(layout.groupTime).toContain('9:53');
  expect(layout.actionPosition).toBe('absolute');
  expect(layout.actionTop).toBeGreaterThanOrEqual(layout.logTop);
  // Floating actions (Kit: time and actions float on hover/focus) never cover any message text.
  const overlaps=await group.evaluate(root=>{
    const action=root.querySelector('[data-slot="message-meta"]')!.getBoundingClientRect();
    return [...root.closest('[data-slot="conversation-log"]')!.querySelectorAll('[data-slot="message-body"]')].some(node=>{
      const r=node.getBoundingClientRect();
      return action.left<r.right&&action.right>r.left&&action.top<r.bottom&&action.bottom>r.top;
    });
  });
  expect(overlaps).toBe(false);
});
