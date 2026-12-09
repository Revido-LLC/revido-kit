import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {REVIDO_BLUE,RevidoMark} from './revido-mark';

const read=(path:string)=>readFileSync(path);
const markPath=/'(M848[^']+)'/.exec(readFileSync('src/features/brand/revido-mark.tsx','utf8'))?.[1];
/** PNG width and height live in the IHDR chunk at bytes 16..23. */
const size=(path:string)=>{const b=read(path);return {signature:b.subarray(0,8).toString('hex'),width:b.readUInt32BE(16),height:b.readUInt32BE(20)}};

describe('Revido brand assets',()=>{
 it('uses the official mark in the component and the favicon',()=>{
  expect(markPath).toBeTruthy();
  expect(readFileSync('src/app/icon.svg','utf8')).toContain(markPath!);
 });
 it('ships correctly sized PNG icons and share cards',()=>{
  expect(size('src/app/apple-icon.png')).toMatchObject({signature:'89504e470d0a1a0a',width:180,height:180});
  for(const file of ['opengraph-image.png','twitter-image.png'])expect(size(`src/app/${file}`)).toMatchObject({signature:'89504e470d0a1a0a',width:1200,height:630});
 });
 it('describes the share card for assistive technology',()=>{
  for(const file of ['opengraph-image.alt.txt','twitter-image.alt.txt'])expect(readFileSync(`src/app/${file}`,'utf8').trim()).toMatch(/Revido Kit/);
 });
 it('draws the site chrome mark in Revido blue with a white R in every theme',()=>{
  const brand=renderToStaticMarkup(createElement(RevidoMark,{tone:'brand'}));
  expect(brand).toContain(`fill="${REVIDO_BLUE}"`);
  expect(REVIDO_BLUE).toBe('#3447cf');
  expect(brand).toContain('fill="#ffffff"');
  expect(brand).not.toContain('var(--background)');
  expect(renderToStaticMarkup(createElement(RevidoMark))).toContain('currentColor');
  expect(readFileSync('src/features/navigation/site-shell.tsx','utf8').match(/<RevidoMark[^>]*tone="brand"/g)).toHaveLength(2);
  expect(/\.brand-mark\{[^}]*\}/.exec(readFileSync('src/app/globals.css','utf8'))?.[0]).not.toMatch(/--primary/);
 });
 it('never falls back to a text glyph for the brand mark',()=>{
  for(const file of ['src/features/navigation/site-shell.tsx','src/app/page.tsx'])expect(readFileSync(file,'utf8')).not.toContain('✳');
 });
});
