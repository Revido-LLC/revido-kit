import {test, expect} from '@playwright/test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
const kit=JSON.parse(readFileSync(new URL('../../package.json',import.meta.url),'utf8')) as {version:string};
test('recovers when the studio manifest is temporarily unavailable',async({page})=>{
 let manifests=0;
 const code=`customElements.define('revido-studio',class extends HTMLElement{async mount(){return {setMode(){},selectSeed(){},setPrompt(){},async submit(){},playRecording(){},inspect(){},snapshot(){return {phase:'idle',selectedVersionId:null}},destroy(){}}}})`;
 const id='a'.repeat(40);
 await page.route('**/api/studio-manifest',route=>++manifests<=2?route.fulfill({status:503}):route.fulfill({json:{apiVersion:1,kitVersion:kit.version,catalogHash:'a'.repeat(64),studioBuildId:id,modulePath:`/studio-assets/releases/${id}/entry.js`,integrity:'sha256-'+createHash('sha256').update(code).digest('base64'),seedIds:['projects'],componentSlugs:[]}}));
 await page.route('**/api/health',route=>route.fulfill({json:{generationEnabled:true}}));
 await page.route('**/studio-assets/releases/**',route=>route.fulfill({contentType:'application/javascript',body:code}));
 await page.goto('/build');
 await page.getByRole('textbox',{name:'What page do you want to build?'}).fill('A project dashboard');
 await expect(page.getByRole('button',{name:'Send'})).toBeEnabled({timeout:8000});
 expect(manifests).toBeGreaterThan(2);
});
test('explains a persistent connection failure quietly, and the prompt still works',async({page})=>{
 let compose=0;
 await page.route('**/api/studio-manifest',route=>route.fulfill({status:503}));
 await page.route('**/api/health',route=>route.fulfill({status:503}));
 await page.route('**/api/compose',route=>{compose++;return route.abort()});
 await page.goto('/build');
 await page.getByRole('textbox',{name:'What page do you want to build?'}).fill('A project dashboard');
 // Said without interrupting: the prompt does not need the builder.
 await expect(page.getByRole('status').filter({hasText:'The builder could not connect.'})).toBeVisible({timeout:8000});
 await expect(page.getByRole('button',{name:'Copy the prompt'})).toBeEnabled();
 expect(compose).toBe(0);
});
test('retries when the studio health check fails after the site health check',async({page})=>{
 let mounts=0;
 const code=`let count=0;customElements.define('revido-studio',class extends HTMLElement{async mount(){const phase=++count===1?'unavailable':'idle';window.__studioMounts=count;return {setMode(){},selectSeed(){},setPrompt(){},async submit(){},playRecording(){},inspect(){},snapshot(){return {phase,selectedVersionId:null}},destroy(){}}}})`;
 const id='b'.repeat(40);
 await page.route('**/api/studio-manifest',route=>route.fulfill({json:{apiVersion:1,kitVersion:kit.version,catalogHash:'a'.repeat(64),studioBuildId:id,modulePath:`/studio-assets/releases/${id}/entry.js`,integrity:'sha256-'+createHash('sha256').update(code).digest('base64'),seedIds:['projects'],componentSlugs:[]}}));
 await page.route('**/api/health',route=>route.fulfill({json:{generationEnabled:true}}));
 await page.route('**/studio-assets/releases/**',route=>route.fulfill({contentType:'application/javascript',body:code}));
 await page.goto('/build');
 await page.getByRole('textbox',{name:'What page do you want to build?'}).fill('A project dashboard');
 await expect(page.getByRole('button',{name:'Send'})).toBeEnabled({timeout:8000});
 mounts=await page.evaluate(()=>(window as unknown as {__studioMounts:number}).__studioMounts);
 expect(mounts).toBe(2);
});
