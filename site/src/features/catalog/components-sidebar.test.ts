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
const groups=()=>[...rail().querySelectorAll('[role="group"][aria-labelledby]')].map(group=>document.getElementById(group.getAttribute('aria-labelledby')!)!.textContent!.trim());
const search=()=>screen.getByRole('searchbox',{name:'Search components'}) as HTMLInputElement;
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
 it('has one named group per job, in order, and no heading before the one of the page, nothing to open, and no second search next to the gallery\'s',()=>{
  shell();
  expect(groups()).toEqual(JOBS.map(job=>job.label));
  expect(within(rail()).queryAllByRole('heading')).toEqual([]);
  expect(rail().querySelector('[aria-expanded]')).toBeNull();
  expect(screen.queryByRole('searchbox')).toBeNull();
 });
 it('keeps a search field on every detail page',()=>{
  route.pathname='/components/button';
  shell();
  expect(screen.getByRole('searchbox',{name:'Search components'})).toBeTruthy();
 });
 it('shows the name of every real component at once, on every page, and folds the parts away',()=>{
  for(const pathname of ['/components','/components/button']){
   route.pathname=pathname;
   const {container}=shell();
   const hrefs=new Set(links(container).map(link=>link.getAttribute('href')));
   expect(real.filter(item=>!hrefs.has(`/components/${item.slug}`)).map(item=>item.slug)).toEqual([]);
   expect(hrefs.has('/components/avatar-fallback')).toBe(false);
   cleanup();
  }
 });
 it('stands each name in the group of its job',()=>{
  const {container}=shell();
  for(const job of JOBS){
   const group=within(container).getByRole('group',{name:job.label});
   expect(group.querySelectorAll('a')).toHaveLength(real.filter(item=>item.job===job.id).length);
  }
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
 it('filters the names where they stand as someone types, parts included, and brings them back',()=>{
  route.pathname='/components/button';
  const {container}=shell();
  const before=links(container).length;
  fireEvent.change(search(),{target:{value:'avatar'}});
  expect(links(container).map(link=>link.getAttribute('href'))).toContain('/components/avatar-fallback');
  for(const link of links(container))expect(link.textContent!.toLowerCase()).toContain('avatar');
  expect(groups()).toEqual([JOBS.find(job=>job.id===avatar.job)!.label]);
  fireEvent.change(search(),{target:{value:'zzzz nothing'}});
  expect(screen.getByText('No components found.')).toBeTruthy();
  expect(groups()).toEqual([]);
  fireEvent.change(search(),{target:{value:''}});
  expect(links(container)).toHaveLength(before);
 });
 it('keeps the typed text and the same list from one page to the next',()=>{
  route.pathname='/components/button';
  const view=shell();
  fireEvent.change(search(),{target:{value:'date'}});
  const list=rail();
  route.pathname='/components/date-picker';
  view.rerender(createElement(ComponentsShell,{components:all,children:createElement('p',null,'page')}));
  expect(rail()).toBe(list);
  expect(search().value).toBe('date');
  expect(rail().querySelector('[aria-current="page"]')!.getAttribute('href')).toBe('/components/date-picker');
 });
 it('survives an unknown route and awkward search text',()=>{
  route.pathname='/components/not-a-real-page';
  shell();
  for(const text of ['x'.repeat(300),'(*[\\','<script>alert(1)</script>'])fireEvent.change(screen.getByRole('searchbox',{name:'Search components'}),{target:{value:text}});
  expect(rail()).toBeTruthy();
 });
 it('tells assistive technology how many parts a component has, with the right plural',()=>{
  route.pathname='/components/avatar';
  shell();
  const single=real.find(item=>item.parts.length===1)!;
  expect(within(rail()).getByRole('link',{name:`Avatar, ${avatar.parts.length} parts`})).toBeTruthy();
  expect(within(rail()).getByRole('link',{name:`${single.component}, 1 part`})).toBeTruthy();
 });
 it('has the menu button on a detail page, where the gallery\'s toolbar does not offer it',()=>{
  route.pathname='/components/avatar';
  shell();
  expect(within(screen.getByRole('navigation',{name:'Browse components'})).getByRole('button',{name:'All components'})).toBeTruthy();
  cleanup();
  route.pathname='/components';
  shell();
  expect(screen.queryByRole('navigation',{name:'Browse components'})).toBeNull();
 });
});
