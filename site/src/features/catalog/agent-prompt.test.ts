import {describe,expect,it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {agentLinks,buildAgentPrompt,kitLlmsTxt,rewriteKitLinks,textForAgents,type AgentPromptInput} from './agent-prompt';

const button:AgentPromptInput={name:'Button',slug:'button',description:'Action or styled navigation.',version:'0.10.2',importLine:'import { Button } from "@revido/kit";',exampleName:'Variants',exampleCode:'<Button variant="primary">Save</Button>'};

describe('buildAgentPrompt',()=>{
 const prompt=buildAgentPrompt(button);
 it('sets the Kit up in the exact version, with a command that does not wait for an answer',()=>{
  expect(prompt).toContain('npx @revido/kit@0.10.2 init --yes');
  expect(prompt).not.toContain('npm install');
  expect(prompt).toContain('@revido/kit/css');
  expect(prompt).toMatch(/provider/);
  expect(prompt).toContain('Tailwind CSS v4');
 });
 it('names no version when none is released',()=>{
  const preview=buildAgentPrompt({...button,version:undefined});
  expect(preview).toContain('development preview');
  expect(preview).not.toMatch(/@revido\/kit@| init/);
 });
 it('includes the import line and the example as a fenced block',()=>{
  expect(prompt).toContain(button.importLine);
  expect(prompt).toContain('```tsx\n<Button variant="primary">Save</Button>\n```');
  expect(prompt).toContain('Variants');
 });
 it("quotes the Kit's own styling rules and links the full docs",()=>{
  expect(prompt).toContain('Kit token utilities only');
  expect(prompt).toContain('no hex');
  expect(prompt).toContain('https://kit.revido.co/components/button.md');
  expect(prompt).toContain('https://kit.revido.co/llms.txt');
 });
 it('still makes a valid prompt for a component with no example',()=>{
  const bare=buildAgentPrompt({...button,exampleName:undefined,exampleCode:undefined});
  expect(bare).not.toContain('```');
  expect(bare).toContain(button.importLine);
 });
 it('keeps a very long example from blowing up the prompt and points at the full page',()=>{
  const long=buildAgentPrompt({...button,exampleCode:'<Row />\n'.repeat(5000)});
  expect(long.length).toBeLessThan(8000);
  expect(long).toContain('The full runnable example is on the Markdown page');
 });
 it('uses the given base URL and survives awkward characters in names',()=>{
  const odd=buildAgentPrompt({...button,name:'A "quoted" <Name> & more ünïcode',baseUrl:'https://example.test'});
  expect(odd).toContain('A "quoted" <Name> & more ünïcode');
  expect(odd).toContain('https://example.test/components/button.md');
  expect(odd).not.toContain('https://kit.revido.co');
 });
});

describe('agentLinks',()=>{
 const links=agentLinks({slug:'button',name:'Button'});
 it('points the Markdown URL at the generated component page',()=>{
  expect(links.markdownUrl).toBe('https://kit.revido.co/components/button.md');
 });
 it('builds the documented deep-link formats with a short prompt that cites the Markdown page',()=>{
  const text=(url:string,prefix:string)=>{expect(url.startsWith(prefix)).toBe(true);return decodeURIComponent(url.slice(prefix.length))};
  for(const decoded of [text(links.cursor,'https://cursor.com/link/prompt?text='),text(links.claude,'https://claude.ai/new?q='),text(links.chatgpt,'https://chatgpt.com/?q=')]){
   expect(decoded).toContain('https://kit.revido.co/components/button.md');
   expect(decoded).toContain('https://kit.revido.co/llms.txt');
   expect(decoded).toContain('Button');
  }
 });
 it('never contains a raw space, newline or quote, so the links survive copy and paste',()=>{
  const awkward=agentLinks({slug:'x',name:'A "quoted" & <odd>\nname'});
  for(const url of [awkward.claude,awkward.chatgpt,awkward.cursor])expect(url).not.toMatch(/[\s"<>]/);
 });
 it('stays well under every documented length limit for every component in the registry',()=>{
  for(const entry of registry.components){
   const {claude,chatgpt,cursor}=agentLinks({slug:entry.slug,name:entry.component});
   expect(Math.max(claude.length,chatgpt.length,cursor.length),entry.slug).toBeLessThan(2000);
  }
 });
});

describe('rewriteKitLinks',()=>{
 it('points component links and the live-docs line at this site',()=>{
  const out=rewriteKitLinks('- Live docs: /design/components/button\nSee [Dialog](/design/components/dialog.md) and [Sheet](/design/components/sheet.md).');
  expect(out).toContain('- Live docs: https://kit.revido.co/components/button');
  expect(out).toContain('[Dialog](https://kit.revido.co/components/dialog.md)');
  expect(out).not.toContain('/design/');
 });
 it('leaves other text alone, including a path that merely contains "design"',()=>{
  expect(rewriteKitLinks('A design system, /designer/x and /design-tokens stay.')).toBe('A design system, /designer/x and /design-tokens stay.');
 });
});

describe('textForAgents',()=>{
 it('adds --yes to every setup command, once',()=>{
  expect(textForAgents('Run `npx @revido/kit init` or `npx @revido/kit@0.44.0 init`, `pnpm exec revido init`.')).toBe('Run `npx @revido/kit init --yes` or `npx @revido/kit@0.44.0 init --yes`, `pnpm exec revido init --yes`.');
  expect(textForAgents('`npx @revido/kit init --yes`')).toBe('`npx @revido/kit init --yes`');
  expect(textForAgents('`npx @revido/kit initial`')).toBe('`npx @revido/kit initial`');
 });
});

describe('kitLlmsTxt',()=>{
 const source='# Revido Kit\n\nRules.\n\n## Foundations\n\n- [Colors](/design/foundations/colors): x\n- [Tokens (DTCG JSON)](/design/tokens.json): y\n\n## Components\n\n### Actions\n\n- [Button](/design/components/button.md): z\n';
 it('drops the Foundations section this site does not serve and rewrites component links',()=>{
  const out=kitLlmsTxt(source);
  expect(out).not.toContain('Foundations');
  expect(out).not.toContain('/design/');
  expect(out).toContain('## Components');
  expect(out).toContain('- [Button](https://kit.revido.co/components/button.md): z');
  expect(out).toContain('Rules.');
 });
});
