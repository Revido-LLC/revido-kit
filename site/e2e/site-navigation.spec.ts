import {test,expect} from '@playwright/test';
import { expectCopied } from './clipboard';
import {RELEASE_TAG} from './release';

test('navigation and theme persist across the public site',async({page})=>{
  await page.goto('/');
  await expect(page.getByRole('banner', {name: 'Revido Kit'})).toHaveCount(1);
  const nav=page.getByRole('navigation',{name:'Main navigation'});
  await nav.getByRole('link',{name:'Components'}).click();
  await expect(page).toHaveURL(/\/components$/);
  await expect(nav.getByRole('link',{name:'Components'})).toHaveAttribute('aria-current','page');
  await nav.getByRole('link',{name:'Docs'}).click();
  await expect(page).toHaveURL(/\/docs$/);
  await expect(nav.locator('[aria-current=page]')).toHaveText('Docs');
  await page.getByRole('button',{name:'Toggle theme'}).click();
  await expect(page.locator('.site')).toHaveAttribute('data-theme','dark');
  await page.getByRole('contentinfo').getByRole('link',{name:'Page builder'}).click();
  await expect(page).toHaveURL(/\/build$/);
  await expect(page.locator('.site')).toHaveAttribute('data-theme','dark');
  await expect(page.getByRole('contentinfo')).toHaveCount(1);
});

test('the phone menu is a sheet with large links that follows one and closes',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await page.goto('/');
  const toggle=page.getByRole('banner').getByRole('button',{name:'Open navigation'});
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await toggle.click();
  const sheet=page.getByRole('dialog',{name:'Menu'});
  await expect(sheet).toBeVisible();
  const nav=sheet.getByRole('navigation',{name:'Mobile navigation'});
  for(const link of await nav.getByRole('link').all())expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await sheet.getByRole('radio',{name:'Dark'}).press('Space');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.click();
  await nav.getByRole('link',{name:'Examples'}).click();
  await expect(page).toHaveURL(/\/examples$/);
  await expect(page.getByRole('banner').getByRole('button',{name:'Open navigation'})).toHaveAttribute('aria-expanded','false');
  await expect(nav).toBeHidden();
  await expect(page.getByRole('contentinfo')).toHaveCount(1);
});

test('header buttons are large enough for a finger on a phone',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await page.goto('/');
  for(const name of ['Search site','Customize site theme','Open navigation']){
    const box=(await page.getByRole('banner').getByRole('button',{name}).boundingBox())!;
    expect(Math.min(box.width,box.height),name).toBeGreaterThanOrEqual(44);
  }
});

test('the header keeps the color of the page while content passes under it',async({page})=>{
  await page.goto('/docs');
  const ground=await page.locator('.site').evaluate(element=>getComputedStyle(element).backgroundColor);
  for(const top of [0,400,0]){
    await page.evaluate(y=>scrollTo(0,y),top);
    await expect(page.locator('.nav')).toHaveCSS('background-color',ground);
    await expect(page.locator('.nav')).toHaveCSS('opacity','1');
    expect(await page.locator('.nav').evaluate(element=>getComputedStyle(element,'::before').content)).toBe('none');
  }
});

test('links to sections that left the home page arrive at their new place',async({page})=>{
  for(const [hash,path] of [['#revos','/examples'],['#builder','/build'],['#brand-studio','/playground']]){
    await page.goto('about:blank');
    await page.goto(`/${hash}`);
    await expect(page).toHaveURL(new RegExp(`${path}$`));
  }
});

test('footer uses the Kit link for safe external navigation',async({page})=>{
  await page.goto('/');
  const link=page.getByRole('link',{name:/Meet Revido/});
  await expect(link).toHaveAttribute('data-slot','link');
  await expect(link).toHaveAttribute('href','https://revido.co');
  await expect(link).toHaveAttribute('target','_blank');
  await expect(link).toHaveAttribute('rel','noopener noreferrer');
});

test('keyboard users can skip to the main content on every public route', async ({page}) => {
  for (const route of ['/', '/components', '/components/button', '/examples', '/docs', '/build', '/share', '/preview/model-picker/0']) {
    // The built site: a dev server that compiles every page for the first time runs out of time.
    await page.goto(`http://localhost:3188${route}`);
    const skip = page.getByRole('link', {name: 'Skip to content'});
    await page.keyboard.press('Tab');
    await expect(skip).toBeFocused();
    await skip.press('Enter');
    await expect(page.locator('main#main-content')).toBeFocused();
  }
});

test('the skip link focuses the quickstart before scripts load', async ({browser}) => {
  const page = await browser.newPage({javaScriptEnabled:false});
  try {
    await page.goto('http://localhost:3188/docs');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link',{name:'Skip to content'});
    await expect(skip).toBeFocused();
    await skip.press('Enter');
    await expect(page.locator('main#main-content')).toBeFocused();
  } finally {
    await page.close();
  }
});

test('quickstart shows and copies the install command of each package manager for the same release',async({page,context})=>{
  await page.setViewportSize({width:375,height:812});
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/docs');
  await expect(page.getByRole('heading',{name:'Quickstart',level:1})).toBeVisible();
  const install=page.getByRole('figure',{name:'install command',exact:true});
  for (const [manager,command] of [
    ['npm',`npm install --save-exact @revido/kit${RELEASE_TAG}\nnpx @revido/kit init`],
    ['pnpm',`pnpm add --save-exact @revido/kit${RELEASE_TAG}\npnpm exec revido init`],
    ['yarn',`yarn add --exact @revido/kit${RELEASE_TAG} lucide-react motion\nyarn revido init`],
    ['bun',`bun add --exact @revido/kit${RELEASE_TAG}\nbunx @revido/kit init`],
  ]) {
    await install.getByText(manager!,{exact:true}).first().click();
    await expect(install.locator('code')).toHaveText(command!);
    await expectCopied(page,()=>install.getByRole('button',{name:'Copy install command'}).click(),text=>expect(text).toBe(command));
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
