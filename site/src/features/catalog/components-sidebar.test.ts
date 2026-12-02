// @vitest-environment jsdom
import {createElement} from 'react';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import registry from '@revido/kit/registry.json';
import {JOBS} from './component-jobs';
import {toIndexComponents} from './index-model';
import {ComponentsShell} from './components-sidebar';

const route=vi.hoisted(()=>({pathname:'/components'}));
vi.mock('next/navigation',()=>({usePathname:()=>route.pathname}));

const all=toIndexComponents(registry.components as never);
const real=all.filter(item=>!item.isPart);
const avatar=all.find(item=>item.slug==='avatar')!;
const shell=()=>render(createElement(ComponentsShell,{components:all,children:createElement('p',null,'page')}));
const rail=()=>document.querySelector<HTMLElement>('aside[aria-label="Components"]')!;
const section=(name:string)=>within(rail()).getByRole('button',{name});
const links=(container:HTMLElement)=>[...container.querySelectorAll<HTMLAnchorElement>('a[href^="/components/"]')];

beforeEach(()=>{
 route.pathname='/components';
 // The Kit's sidebar reads the viewport to choose between its rail and its phone sheet.
 if(!window.matchMedia)Object.defineProperty(window,'matchMedia',{writable:true,value:(query:string)=>({matches:false,media:query,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){},dispatchEvent(){return false},onchange:null})});
});
afterEach(async()=>{
 cleanup();
 await vi.dynamicImportSettled();
 await new Promise(resolve=>setTimeout(resolve,0));
});

describe('ComponentsShell rail',()=>{
 it('has one section per job, named by the long job label, in order, and no search on the index',()=>{
  shell();
  const names=within(rail()).getAllByRole('button').map(button=>button.textContent!.trim()).filter(text=>JOBS.some(job=>job.label===text));
  expect(names).toEqual(JOBS.map(job=>job.label));
  expect(screen.queryByRole('searchbox')).toBeNull();
 });
 it('keeps a search field on every detail page',()=>{
  route.pathname='/components/button';
  shell();
  expect(screen.getByRole('searchbox',{name:'Search components'})).toBeTruthy();
 });
 it('lists only real components at the top level, with a count badge on those that have parts',()=>{
  route.pathname='/components/button';
  const {container}=shell();
  for(const job of JOBS)if(section(job.label).getAttribute('aria-expanded')!=='true')fireEvent.click(section(job.label));
  const hrefs=new Set(links(container).map(link=>link.getAttribute('href')));
  const missing=real.filter(item=>!hrefs.has(`/components/${item.slug}`)).map(item=>item.slug);
  expect(missing).toEqual([]);
  expect(hrefs.has('/components/avatar-fallback')).toBe(false);
  const avatarLink=links(container).find(link=>link.getAttribute('href')==='/components/avatar')!;
  expect(avatarLink.textContent).toContain(String(avatar.parts.length));
 });
 it('opens the section of the current page and leaves the others closed',()=>{
  route.pathname='/components/calendar';
  shell();
  const job=all.find(item=>item.slug==='calendar')!.job;
  for(const entry of JOBS)expect(section(entry.label).getAttribute('aria-expanded'),entry.id).toBe(String(entry.id===job));
 });
 it('nests the parts under a parent when the parent is current',()=>{
  route.pathname='/components/avatar';
  const {container}=shell();
  const group=screen.getByRole('group',{name:'Parts of Avatar'});
  const partHrefs=[...group.querySelectorAll('a')].map(link=>link.getAttribute('href'));
  expect(partHrefs).toEqual(avatar.parts.map(part=>`/components/${part.slug}`));
  expect(links(container).find(link=>link.getAttribute('href')==='/components/avatar')!.getAttribute('aria-current')).toBe('page');
  for(const link of group.querySelectorAll('a'))expect(link.getAttribute('aria-current')).toBeNull();
 });
 it('nests the parent\'s parts and marks the part current when a part is open',()=>{
  route.pathname='/components/avatar-fallback';
  shell();
  const group=screen.getByRole('group',{name:'Parts of Avatar'});
  expect(within(group).getByRole('link',{name:/AvatarFallback/}).getAttribute('aria-current')).toBe('page');
  expect(within(group).getAllByRole('link')).toHaveLength(avatar.parts.length);
 });
 it('discloses parts only for the current parent',()=>{
  route.pathname='/components/button';
  shell();
  expect(screen.queryByRole('group',{name:/^Parts of/})?.getAttribute('aria-label')).toBe('Parts of Button');
  expect(screen.queryByRole('group',{name:'Parts of Avatar'})).toBeNull();
 });
 it('searches all 267 components, parts included, and replaces the sections with the results',()=>{
  route.pathname='/components/button';
  const {container}=shell();
  fireEvent.change(screen.getByRole('searchbox',{name:'Search components'}),{target:{value:'avatar fallback'}});
  expect(links(container).some(link=>link.getAttribute('href')==='/components/avatar-fallback')).toBe(true);
  expect(screen.queryByRole('button',{name:JOBS[0]!.label})).toBeNull();
  fireEvent.change(screen.getByRole('searchbox',{name:'Search components'}),{target:{value:'zzzz nothing'}});
  expect(screen.getByText('No components found.')).toBeTruthy();
 });
 it('survives an unknown route and awkward search text',()=>{
  route.pathname='/components/not-a-real-page';
  shell();
  for(const text of ['x'.repeat(300),'(*[\\','<script>alert(1)</script>'])fireEvent.change(screen.getByRole('searchbox',{name:'Search components'}),{target:{value:text}});
  expect(rail()).toBeTruthy();
 });
 it('announces the number of parts to assistive technology and shows it as a quiet count, not a notification pill',()=>{
  route.pathname='/components/avatar';
  const {container}=shell();
  expect(within(rail()).getByRole('link',{name:`Avatar, ${avatar.parts.length} parts`})).toBeTruthy();
  expect(container.querySelector('[data-slot="count-chip"]')).toBeNull();
  const visible=container.querySelector('.catalog-part-count');
  expect(visible?.textContent).toBe(String(avatar.parts.length));
  expect(visible?.getAttribute('aria-hidden')).toBe('true');
 });
 it('says "1 part" for a component with a single part',()=>{
  route.pathname='/components/button';
  shell();
  const single=real.find(item=>item.parts.length===1)!;
  const job=single.job;
  for(const entry of JOBS)if(entry.id===job&&section(entry.label).getAttribute('aria-expanded')!=='true')fireEvent.click(section(entry.label));
  expect(within(rail()).getByRole('link',{name:`${single.component}, 1 part`})).toBeTruthy();
 });
});
