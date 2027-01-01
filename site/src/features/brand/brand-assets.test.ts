import {existsSync,readFileSync} from 'node:fs';
import {inflateSync} from 'node:zlib';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import manifest from '../../app/manifest';
import {REVIDO_BLUE,RevidoMark} from './revido-mark';

/** Decodes an 8-bit RGB or RGBA, non-interlaced PNG (what Chromium screenshots produce). */
function decodePng(path:string){
 const b=readFileSync(path);const width=b.readUInt32BE(16),height=b.readUInt32BE(20),depth=b[24],type=b[25];
 if(depth!==8||(type!==2&&type!==6)||b[28]!==0)throw Error(`unsupported PNG ${path}`);
 const channels=type===6?4:3;const idat:Buffer[]=[];
 for(let o=8;o<b.length;){const len=b.readUInt32BE(o),kind=b.toString('ascii',o+4,o+8);if(kind==='IDAT')idat.push(b.subarray(o+8,o+8+len));o+=12+len;}
 const raw=inflateSync(Buffer.concat(idat)),stride=width*channels,px=Buffer.alloc(stride*height);
 for(let y=0;y<height;y++){const f=raw[y*(stride+1)]!,row=raw.subarray(y*(stride+1)+1,(y+1)*(stride+1));
  for(let x=0;x<stride;x++){const a=x>=channels?px[y*stride+x-channels]!:0,up=y>0?px[(y-1)*stride+x]!:0,c=x>=channels&&y>0?px[(y-1)*stride+x-channels]!:0;
   const p=a+up-c,pa=Math.abs(p-a),pb=Math.abs(p-up),pc=Math.abs(p-c);
   const pred=[0,a,up,(a+up)>>1,pa<=pb&&pa<=pc?a:pb<=pc?up:c][f]!;px[y*stride+x]=(row[x]!+pred)&255;}}
 return {width,height,pixel:(x:number,y:number)=>{const i=(y*width+x)*channels;return [px[i]!,px[i+1]!,px[i+2]!,channels===4?px[i+3]!:255];}};
}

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
  for(const file of ['site-shell.tsx','site-footer.tsx'])expect(readFileSync(`src/features/navigation/${file}`,'utf8').match(/<RevidoMark[^>]*tone="brand"/g)).toHaveLength(1);
  expect(/\.brand-mark\{[^}]*\}/.exec(readFileSync('src/styles/navigation.css','utf8'))?.[0]).not.toMatch(/--primary/);
 });
 it('ships home-screen icons, with full-bleed Apple and maskable icons',()=>{
  for(const [file,px] of [['public/icon-192.png',192],['public/icon-512.png',512],['public/icon-maskable-512.png',512]] as const)expect(size(file)).toMatchObject({width:px,height:px});
  const blue=(p:number[])=>Math.abs(p[0]!-0x34)<4&&Math.abs(p[1]!-0x47)<4&&Math.abs(p[2]!-0xcf)<4&&p[3]===255;
  const apple=decodePng('src/app/apple-icon.png');
  expect(blue(apple.pixel(0,0))).toBe(true);
  expect(blue(apple.pixel(179,179))).toBe(true);
  const any=decodePng('public/icon-512.png');
  expect(any.pixel(0,0)[3]).toBe(0);
  const maskable=decodePng('public/icon-maskable-512.png');
  // Android may crop to the central circle of radius 40% of the canvas: nothing but blue outside it.
  for(let y=0;y<512;y+=4)for(let x=0;x<512;x+=4){if(Math.hypot(x+.5-256,y+.5-256)>0.4*512)expect(blue(maskable.pixel(x,y)),`${x},${y}`).toBe(true);}
  let white=0;for(let y=0;y<512;y+=4)for(let x=0;x<512;x+=4){const p=maskable.pixel(x,y);if(p[0]!>240&&p[1]!>240&&p[2]!>240)white++;}
  expect(white).toBeGreaterThan(400);
 });
 it('serves a web app manifest that points at real icons',()=>{
  const m=manifest();
  expect(m).toMatchObject({name:'Revido Kit',start_url:'/',display:'standalone',theme_color:REVIDO_BLUE});
  expect(m.icons?.map((i:{purpose?:string})=>i.purpose??'any').sort()).toEqual(['any','any','maskable']);
  for(const icon of m.icons??[])expect(existsSync(`public${icon.src}`),icon.src).toBe(true);
 });
 it('never falls back to a text glyph for the brand mark',()=>{
  for(const file of ['src/features/navigation/site-shell.tsx','src/features/navigation/site-footer.tsx','src/app/page.tsx'])expect(readFileSync(file,'utf8')).not.toContain('✳');
 });
});
