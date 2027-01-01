import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {renderAgentDocs,type AgentDocsSource} from './agent-docs';

const require=createRequire(import.meta.url);
const readKit=(path:string)=>readFileSync(require.resolve(`@revido/kit/${path}`),'utf8');
const slugs=registry.components.map(item=>item.slug);
const real:AgentDocsSource={slugs,readComponent:slug=>readKit(`docs/${slug}.md`),readLlms:()=>readKit('llms.txt')};
const out=renderAgentDocs(real);

describe('renderAgentDocs with the Markdown the Kit ships',()=>{
 it('produces llms.txt and one page per component',()=>{
  expect(out.size).toBe(slugs.length+1);
  expect(out.has('llms.txt')).toBe(true);
  for(const slug of slugs)expect(out.has(`components/${slug}.md`),slug).toBe(true);
 });
 it("leaves none of the Kit's own /design/ paths behind",()=>{
  for(const [path,text] of out)expect(text,path).not.toContain('/design/');
 });
 it('starts every component page with its name as the title',()=>{
  for(const item of registry.components)expect(out.get(`components/${item.slug}.md`)!.split('\n')[0],item.slug).toBe(`# ${item.component}`);
 });
 it('gives the setup command in the form that works without a terminal',()=>{
  expect(out.get('llms.txt')).toContain('npx @revido/kit init --yes');
  for(const [path,text] of out)expect(text,path).not.toMatch(/(@revido\/kit|\brevido) init(?! --yes)/);
 });
 it('only links to component pages that exist, so no agent follows a dead link',()=>{
  const known=new Set(slugs);
  for(const [path,text] of out)
   for(const match of text.matchAll(/https:\/\/kit\.revido\.co\/components\/([a-z0-9-]+)(\.md)?/g))
    expect(known.has(match[1]!),`${path} -> ${match[0]}`).toBe(true);
 });
 it('lists every component in llms.txt and keeps the Kit-wide rules',()=>{
  const llms=out.get('llms.txt')!;
  for(const slug of slugs)expect(llms,slug).toContain(`https://kit.revido.co/components/${slug}.md`);
  expect(llms).toContain('Kit token utilities only');
  expect(llms).not.toContain('Foundations');
 });
});

describe('renderAgentDocs failure modes',()=>{
 it('names the component whose Markdown is missing instead of writing a partial site',()=>{
  const source:AgentDocsSource={slugs:['ghost'],readComponent:()=>{throw new Error('ENOENT')},readLlms:()=>'# x'};
  expect(()=>renderAgentDocs(source)).toThrow(/ghost/);
 });
 it('rejects an empty page so an agent never gets a blank document',()=>{
  const source:AgentDocsSource={slugs:['blank'],readComponent:()=>'  \n',readLlms:()=>'# x'};
  expect(()=>renderAgentDocs(source)).toThrow(/blank/);
 });
});
