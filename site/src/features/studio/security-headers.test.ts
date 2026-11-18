import {existsSync,readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';

/** Parse Cloudflare `_headers`: unindented lines are path rules, indented lines are `Name: value`. */
function parseHeaders(text:string){
 const rules=new Map<string,Map<string,string>>();let current:Map<string,string>|undefined;
 for(const raw of text.split('\n')){
  if(!raw.trim()||raw.trimStart().startsWith('#'))continue;
  if(!/^\s/.test(raw)){current=new Map();rules.set(raw.trim(),current);continue}
  const [name,...rest]=raw.trim().split(':');current?.set(name.trim().toLowerCase(),rest.join(':').trim());
 }
 return rules;
}

describe('Kit site security headers',()=>{
 const text=readFileSync('public/_headers','utf8');
 const rules=parseHeaders(text);
 const all=rules.get('/*');

 it('sets the baseline security headers on every path',()=>{
  expect(all?.get('x-content-type-options')).toBe('nosniff');
  expect(all?.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
  expect(all?.get('strict-transport-security')).toMatch(/^max-age=\d{8,}/);
  expect(all?.get('permissions-policy')).toContain('camera=()');
  expect(all?.get('cross-origin-opener-policy')).toBe('same-origin');
 });

 it('forbids plugins, foreign framing and base-tag hijacking without constraining scripts',()=>{
  const csp=all?.get('content-security-policy')??'';
  expect(csp).toContain("object-src 'none'");
  expect(csp).toContain("base-uri 'self'");
  expect(csp).toContain("frame-ancestors 'self'");
  // The inline theme bootstrap and Next's inline data scripts need script-src to stay open.
  expect(csp).not.toMatch(/script-src|default-src/);
 });

 it('only caches fingerprinted or versioned-by-path assets as immutable',()=>{
  expect([...rules.keys()].sort()).toEqual(['/*','/_next/static/*','/components/*.md','/fonts/*','/llms.txt']);
  expect(rules.get('/_next/static/*')?.get('cache-control')).toContain('immutable');
  expect(all?.has('cache-control')).toBe(false);
 });

 it('has no more rules than Cloudflare allows',()=>{
  expect(rules.size).toBeLessThanOrEqual(100);
  expect(text.split('\n').every(line=>line.length<=2000)).toBe(true);
  expect(existsSync('wrangler.production.jsonc')).toBe(true);
 });

 it('serves the agent Markdown as readable plain text and keeps duplicate pages out of search',()=>{
  for(const path of ['/components/*.md','/llms.txt'])expect(rules.get(path)?.get('content-type'),path).toBe('text/plain; charset=utf-8');
  expect(rules.get('/components/*.md')?.get('x-robots-tag')).toBe('noindex');
  expect(rules.get('/llms.txt')?.has('x-robots-tag')).toBe(false);
 });
});
