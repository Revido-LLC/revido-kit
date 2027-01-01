import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import {readFileSync} from 'node:fs';
import { expectCopied } from './clipboard';
const kitPackage = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as {version:string};
test('keeps one studio and its draft across workspace navigation without inference',async({page})=>{
 page.on('console',message=>console.log('browser:',message.type(),message.text()));
 page.on('pageerror',error=>console.log('browser-error:',error.message));
 const code=`customElements.define('revido-studio',class extends HTMLElement{async mount(options){let prompt=options.prompt||'';return {setMode(){},selectSeed(){},setPrompt(v){prompt=v},async submit(){throw Error('unavailable')},playRecording(){},inspect(){},snapshot(){return {prompt,selectedVersionId:null,phase:'unavailable'}},destroy(){}}}});`;
 const id='b'.repeat(40);let requests=0;
 await page.route('**/api/studio-manifest',r=>r.fulfill({json:{apiVersion:1,kitVersion:kitPackage.version,catalogHash:'a'.repeat(64),studioBuildId:id,modulePath:`/studio-assets/releases/${id}/entry.js`,integrity:'sha256-'+createHash('sha256').update(code).digest('base64'),seedIds:['projects'],componentSlugs:['badge']}}));
 await page.route('**/api/health',r=>r.fulfill({json:{generationEnabled:false}}));
 await page.route('**/api/compose',r=>{requests++;return r.abort()});
 await page.route('**/studio-assets/releases/**',r=>r.fulfill({contentType:'application/javascript',body:code}));
 await page.goto('/build');await page.locator('revido-studio').waitFor({state:'attached'});await page.getByLabel('What page do you want to build?').fill('A project dashboard');
 await expect(page.getByRole('button', {name: 'Send'})).toHaveCount(0);
 await expect(page.getByText('This page writes the text. Your coding agent builds the page in your own project.')).toBeVisible();
 await page.getByRole('button',{name:'Toggle theme'}).click();
 await page.evaluate(()=>{(window as unknown as {studio:Element|null}).studio=document.querySelector('revido-studio')});
 await page.getByRole('banner').getByRole('link',{name:'Docs',exact:true}).click();await expect(page).toHaveURL(/\/docs$/);
 await page.getByRole('contentinfo').getByRole('link',{name:'Page builder'}).click();await expect(page).toHaveURL(/\/build/);await expect(page.locator('#build-prompt')).toHaveValue('A project dashboard');
 expect(await page.evaluate(()=>(window as unknown as {studio:Element|null}).studio===document.querySelector('revido-studio'))).toBe(true);expect(requests).toBe(0);await page.goBack();await expect(page.locator('.site')).toHaveAttribute('data-theme','dark');
});

test('says plainly that generation is off and offers starters, examples and an agent prompt, without an error look',async({page,context})=>{
 await context.grantPermissions(['clipboard-read','clipboard-write']);
 const code=`customElements.define('revido-studio',class extends HTMLElement{async mount(options){this.textContent='Curated example';const root=this;return {setMode(){},selectSeed(){},reset(seed){root.textContent='Starter: '+(seed||'none')},setPrompt(){},async submit(){throw Error('unavailable')},playRecording(){},inspect(){},snapshot(){return {selectedVersionId:null,phase:'unavailable'}},destroy(){}}}});`;
 const id='d'.repeat(40);
 await page.route('**/api/studio-manifest',r=>r.fulfill({json:{apiVersion:1,kitVersion:kitPackage.version,catalogHash:'a'.repeat(64),studioBuildId:id,modulePath:`/studio-assets/releases/${id}/entry.js`,integrity:'sha256-'+createHash('sha256').update(code).digest('base64'),seedIds:['projects','clients','billing'],componentSlugs:['badge']}}));
 await page.route('**/api/health',r=>r.fulfill({json:{status:'degraded',generationEnabled:false}}));
 await page.route('**/studio-assets/releases/**',r=>r.fulfill({contentType:'application/javascript',body:code}));
 await page.goto('/build');
 await expect(page.getByText('This page writes the text. Your coding agent builds the page in your own project.')).toBeVisible();
 await expect(page.locator('main').getByRole('alert')).toHaveCount(0);
 await expect(page.getByText('3 AI requests per session',{exact:false})).toHaveCount(0);
 await page.getByRole('textbox',{name:'What page do you want to build?'}).fill('A client directory');
 await page.getByRole('radiogroup',{name:'Starter'}).getByText('Billing overview').click();
 await expect(page.getByRole('region',{name:'Page preview'})).toContainText('Starter: billing');
 await expect(page.locator('#main-content').getByRole('link',{name:'See all examples'})).toHaveAttribute('href','/examples');
 // Opening a starter keeps the idea that was written before, and the page shows exactly what is copied.
 await expect(page.getByRole('textbox',{name:'What page do you want to build?'})).toHaveValue('A client directory');
 await expect(page.getByRole('region',{name:'What your agent gets'})).toContainText('A client directory');
 await expectCopied(page,()=>page.getByRole('button',{name:'Copy the prompt'}).click(),text=>expect(text).toContain('A client directory'));
});
