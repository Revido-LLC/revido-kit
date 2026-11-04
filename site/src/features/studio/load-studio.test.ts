// @vitest-environment jsdom
import {describe,it,expect,vi} from 'vitest';
import {loadStudio} from './load-studio';
const manifest={apiVersion:1 as const,kitVersion:'0.3.2',catalogHash:'a'.repeat(64),studioBuildId:'b'.repeat(40),modulePath:`/studio-assets/releases/${'b'.repeat(40)}/entry.js`,integrity:'sha256-'+ 'a'.repeat(43)+'=',seedIds:['projects'],componentSlugs:['badge']};
describe('loadStudio',()=>{
 it('mounts the defined studio only once per host',async()=>{
  const mount=vi.fn(async()=>({setMode(){},selectSeed(){},setPrompt(){},async submit(){},playRecording(){},inspect(){},snapshot(){return {prompt:'',selectedVersionId:null,phase:'idle'}},destroy(){}}));
  if(!customElements.get('revido-studio'))customElements.define('revido-studio',class extends HTMLElement { mount=mount });
  const host=document.createElement('div');
  const first=await loadStudio(host,manifest,{mode:'embedded'});
  const second=await loadStudio(host,manifest,{mode:'embedded'});
  expect(first).toBe(second);expect(mount).toHaveBeenCalledTimes(1);
 });
});
