import {expect,test,type Page} from '@playwright/test';
import { expectCopied } from './clipboard';

const open=async(page:Page,slug='button')=>{
 await page.goto(`/components/${slug}`);
 // React Aria names an open menu after its trigger button, so the role alone identifies it (only one is open).
 const menu=page.getByRole('menu');
 // A click before the page hydrates is ignored, so retry the open without toggling it shut.
 await expect(async()=>{
  if(!await menu.isVisible())await page.getByRole('button',{name:'Use with AI'}).click();
  await expect(menu).toBeVisible({timeout:1500});
 }).toPass({timeout:20000});
};

test.describe('use a component with your AI agent',()=>{
 test.use({permissions:['clipboard-read','clipboard-write']});

 test('the menu offers copy, view and open-in actions',async({page})=>{
  await open(page);
  for(const name of ['Copy prompt for your AI agent','Copy page as Markdown','View as Markdown','Open in Claude','Open in ChatGPT','Open in Cursor'])
   await expect(page.getByRole('menuitem',{name:new RegExp(name)})).toBeVisible();
 });

 test('copy prompt puts a self-contained prompt on the clipboard',async({page})=>{
  await expectCopied(page,async()=>{
   await open(page,'field-description');
   await page.getByRole('menuitem',{name:/Copy prompt for your AI agent/}).click();
   await expect(page.getByText('Prompt copied')).toBeVisible();
  },text=>{
   expect(text).toContain('This catalog is a development preview. Use your installed Kit version');
   expect(text).toContain('import { FieldDescription');
   expect(text).toContain('```tsx');
   expect(text).toContain('https://kit.revido.co/components/field-description.md');
   expect(text).toContain('https://kit.revido.co/llms.txt');
  });
 });

 test('one press copies the same prompt as the menu',async({page})=>{
  let fromMenu='';
  await expectCopied(page,async()=>{
   await open(page);
   await page.getByRole('menuitem',{name:/Copy prompt for your AI agent/}).click();
   await expect(page.getByText('Prompt copied')).toBeVisible();
  },text=>{expect(text).toContain('Use the Revido Kit "Button" component');fromMenu=text;});
  await page.evaluate(()=>navigator.clipboard.writeText(''));
  await expectCopied(page,()=>page.getByRole('button',{name:'Copy for your agent'}).click(),text=>expect(text).toBe(fromMenu));
 });

 test('copy page as Markdown copies the component page',async({page})=>{
  await expectCopied(page,async()=>{
   await open(page);
   await page.getByRole('menuitem',{name:/Copy page as Markdown/}).click();
   await expect(page.getByText('Markdown copied')).toBeVisible();
  },text=>{
   expect(text.startsWith('# Button')).toBe(true);
   expect(text).toContain('## Props');
   expect(text).not.toContain('/design/');
  });
 });

 test('copying the Markdown starts the clipboard write before the download finishes',async({page})=>{
  // Safari drops the click's permission if the write waits for the network, so the write has to begin first.
  await page.addInitScript(()=>{
   const log:string[]=[];(window as unknown as {__clip:string[]}).__clip=log;
   const realFetch=window.fetch.bind(window);
   window.fetch=async(input:RequestInfo|URL,init?:RequestInit)=>{
    const url=String(input instanceof Request?input.url:input);
    if(!url.endsWith('.md'))return realFetch(input,init);
    log.push('fetch-start');await new Promise(resolve=>setTimeout(resolve,600));
    const response=await realFetch(input,init);log.push('fetch-done');return response;
   };
   const clip=navigator.clipboard;const write=clip.write.bind(clip);const writeText=clip.writeText.bind(clip);
   clip.write=(data:ClipboardItems)=>{log.push('write');return write(data)};
   clip.writeText=(text:string)=>{log.push('writeText');return writeText(text)};
  });
  await expectCopied(page,async()=>{
   await open(page);
   await page.getByRole('menuitem',{name:/Copy page as Markdown/}).click();
   await expect(page.getByText('Markdown copied')).toBeVisible();
   const log=await page.evaluate(()=>(window as unknown as {__clip:string[]}).__clip);
   expect(log).toContain('write');
   expect(log.indexOf('write')).toBeLessThan(log.indexOf('fetch-done'));
  },text=>expect(text.startsWith('# Button')).toBe(true));
 });

 test('open-in links carry a short prompt that cites the Markdown page',async({page})=>{
  await open(page);
  const cases:[string,string][]=[['Open in Cursor','https://cursor.com/link/prompt?text='],['Open in Claude','https://claude.ai/new?q='],['Open in ChatGPT','https://chatgpt.com/?q=']];
  for(const [name,prefix] of cases){
   const item=page.getByRole('menuitem',{name:new RegExp(name)});
   const href=(await item.getAttribute('href'))!;
   expect(href.startsWith(prefix),name).toBe(true);
   expect(href.length,name).toBeLessThan(2000);
   expect(decodeURIComponent(href.slice(prefix.length)),name).toContain('https://kit.revido.co/components/button.md');
   await expect(item).toHaveAttribute('target','_blank');
  }
 });

 test('view as Markdown opens the generated page',async({page})=>{
  await open(page);
  await expect(page.getByRole('menuitem',{name:/View as Markdown/})).toHaveAttribute('href','/components/button.md');
 });

 test('a blocked clipboard shows the text, selectable, instead of failing silently',async({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('denied')),readText:()=>Promise.resolve('')},configurable:true})});
  await open(page);
  await page.getByRole('menuitem',{name:/Copy prompt for your AI agent/}).click();
  await expect(page.getByText(/blocked copying/)).toBeVisible();
  await expect(page.getByRole('textbox',{name:'Text to copy'})).toHaveValue(/Use the Revido Kit "Button" component/);
 });

 test('every component page has the menu',async({page})=>{
  for(const slug of ['badge','dialog','data-table']){
   await page.goto(`/components/${slug}`);
   await expect(page.getByRole('button',{name:'Use with AI'}),slug).toBeVisible();
  }
 });
});

test.describe('agent-readable files',()=>{
 test('llms.txt and a component page are served as Markdown text',async({request})=>{
  const llms=await request.get('/llms.txt');
  expect(llms.status()).toBe(200);
  const llmsText=await llms.text();
  expect(llmsText).toContain('Kit token utilities only');
  expect(llmsText).toContain('https://kit.revido.co/components/button.md');
  const page=await request.get('/components/button.md');
  expect(page.status()).toBe(200);
  expect((await page.text()).startsWith('# Button')).toBe(true);
 });
 test('an unknown component page is never served as an empty success',async({request})=>{
  // The dev server answers a non-HTML request for an unknown dynamic route with a 500; the static export on the CDN
  // returns a plain 404 (checked against the live site after each deploy). Either way it must not be a 200.
  const response=await request.get('/components/not-a-component.md');
  expect(response.status()).toBeGreaterThanOrEqual(400);
 });
});
