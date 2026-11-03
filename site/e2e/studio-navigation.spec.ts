import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
test('keeps one studio and its draft across workspace navigation without inference',async({page})=>{
 page.on('console',message=>console.log('browser:',message.type(),message.text()));
 page.on('pageerror',error=>console.log('browser-error:',error.message));
 const code=`customElements.define('revido-studio',class extends HTMLElement{async mount(options){let prompt=options.prompt||'';return {setMode(){},selectSeed(){},setPrompt(v){prompt=v},async submit(){throw Error('unavailable')},playRecording(){},inspect(){},snapshot(){return {prompt,selectedVersionId:null,phase:'unavailable'}},destroy(){}}}});`;
 const id='b'.repeat(40);let requests=0;
 await page.route('**/api/studio-manifest',r=>r.fulfill({json:{apiVersion:1,kitVersion:'0.3.2',catalogHash:'a'.repeat(64),studioBuildId:id,modulePath:`/studio-assets/releases/${id}/entry.js`,integrity:'sha256-'+createHash('sha256').update(code).digest('base64'),seedIds:['projects'],componentSlugs:['badge']}}));
 await page.route('**/api/health',r=>r.fulfill({json:{generationEnabled:true}}));
 await page.route('**/api/compose',r=>{requests++;return r.abort()});
 await page.route('**/studio-assets/releases/**',r=>r.fulfill({contentType:'application/javascript',body:code}));
 await page.goto('/');await page.locator('revido-studio').waitFor({state:'attached'});await page.locator('#prompt').fill('A project dashboard');
 await expect(page.locator('.prompt-row > button')).toBeDisabled();
 await page.getByRole('button',{name:'Toggle theme'}).click();
 await page.evaluate(()=>{(window as unknown as {studio:Element|null}).studio=document.querySelector('revido-studio')});
 await page.getByRole('link',{name:/Start building/}).click();await expect(page).toHaveURL(/\/build/);await expect(page.locator('#build-prompt')).toHaveValue('A project dashboard');
 expect(await page.evaluate(()=>(window as unknown as {studio:Element|null}).studio===document.querySelector('revido-studio'))).toBe(true);expect(requests).toBe(0);await page.goBack();await expect(page.locator('.site')).toHaveAttribute('data-theme','dark');
});
