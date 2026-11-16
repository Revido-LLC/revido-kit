import { describe, expect, it } from 'vitest';
import { parseStudioManifest } from './contract';
const manifest = {apiVersion:1,kitVersion:'0.4.0',catalogHash:'a'.repeat(64),studioBuildId:'b'.repeat(40),modulePath:`/studio-assets/releases/${'b'.repeat(40)}/entry.js`,integrity:'sha256-'+ 'a'.repeat(43)+'=',seedIds:['projects'],componentSlugs:['badge']};
describe('parseStudioManifest',()=>{
 it('accepts a matching immutable manifest',()=>expect(parseStudioManifest(manifest,'0.4.0').seedIds).toEqual(['projects']));
 it('allows kitVersion drift only with the dev flag, and only valid semver',()=>{
  expect(parseStudioManifest(manifest,'0.6.1',{allowKitVersionDrift:true}).kitVersion).toBe('0.4.0');
  expect(()=>parseStudioManifest(manifest,'0.6.1')).toThrow();
  expect(()=>parseStudioManifest({...manifest,kitVersion:'banana'},'0.6.1',{allowKitVersionDrift:true})).toThrow();
 });
 it('rejects remote and mismatched release paths',()=>{
  expect(()=>parseStudioManifest({...manifest,modulePath:'https://evil.invalid/entry.js'},'0.4.0')).toThrow();
  expect(()=>parseStudioManifest({...manifest,modulePath:'/studio-assets/releases/other/entry.js'},'0.4.0')).toThrow();
  expect(()=>parseStudioManifest(manifest,'0.3.2')).toThrow();
 });
});
