import {test, expect} from '@playwright/test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
const kit=JSON.parse(readFileSync(new URL('../../package.json',import.meta.url),'utf8')) as {version:string};
test('recovers when the studio manifest is temporarily unavailable',async({page})=>{
 let manifests=0;
 const code=`customElements.define('revido-studio',class extends HTMLElement{async mount(){return {setMode(){},selectSeed(){},setPrompt(){},async submit(){},playRecording(){},inspect(){},snapshot(){return {phase:'idle'}},destroy(){}}}})`;
 const id='a'.repeat(40);
 await page.route('**/api/studio-manifest',route=>++manifests<=2?route.fulfill({status:503}):route.fulfill({json:{apiVersion:1,kitVersion:kit.version,catalogHash:'a'.repeat(64),studioBuildId:id,modulePath:`/studio-assets/releases/${id}/entry.js`,integrity:'sha256-'+createHash('sha256').update(code).digest('base64'),seedIds:['projects'],componentSlugs:[]}}));
 await page.route('**/api/health',route=>route.fulfill({json:{generationEnabled:true}}));
 await page.route('**/studio-assets/releases/**',route=>route.fulfill({contentType:'application/javascript',body:code}));
 await page.goto('/build');
 await expect(page.getByRole('button',{name:'Generate a page'})).toBeEnabled({timeout:8000});
 expect(manifests).toBeGreaterThan(2);
});
test('explains a persistent connection failure without consuming a generation',async({page})=>{
 let compose=0;
 await page.route('**/api/studio-manifest',route=>route.fulfill({status:503}));
 await page.route('**/api/health',route=>route.fulfill({status:503}));
 await page.route('**/api/compose',route=>{compose++;return route.abort()});
 await page.goto('/build');
 await expect(page.getByRole('alert').filter({hasText:'could not connect'})).toContainText('could not connect',{timeout:8000});
 await expect(page.getByRole('button',{name:'Generate a page'})).toBeDisabled();
 expect(compose).toBe(0);
});
