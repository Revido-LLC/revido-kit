// @vitest-environment jsdom
import {createElement} from 'react';
import {SidebarProvider} from '@revido/kit';
import {act,cleanup,fireEvent,render,screen,waitFor,within} from '@testing-library/react';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import registry from '@revido/kit/registry.json';
import {JOBS,START_HERE} from './component-jobs';
import {toIndexComponents} from './index-model';
import {ComponentsIndex} from './components-index';

vi.mock('./component-thumbnail',async()=>{const {createElement:h}=await import('react');return {ComponentThumbnail:({slug}:{slug:string})=>h('div',{'data-testid':'thumbnail','data-slug':slug})}});

const all=toIndexComponents(registry.components as never);
const real=all.filter(item=>!item.isPart);

const render_=()=>render(createElement(SidebarProvider,null,createElement(ComponentsIndex,{components:all})));
const tiles=(container:HTMLElement)=>[...container.querySelectorAll<HTMLAnchorElement>('.gallery-tile a[href^="/components/"]')];
const hrefs=(container:HTMLElement)=>tiles(container).map(link=>link.getAttribute('href'));
const searchbox=()=>screen.getByRole('searchbox') as HTMLInputElement;
const status=()=>screen.getByRole('status',{name:'Results'});
const choose=async(role:'menuitemradio'|'menuitemcheckbox',name:string)=>{
 fireEvent.click(screen.getByRole('button',{name:/^Filter/}));
 fireEvent.click(await screen.findByRole(role,{name}));
 fireEvent.keyDown(screen.getByRole('menu'),{key:'Escape'});
 await waitFor(()=>expect(screen.queryByRole('menu')).toBeNull());
};
const scrolled=vi.fn();

beforeEach(()=>{
 window.history.replaceState(null,'','/components');
 if(!window.matchMedia)Object.defineProperty(window,'matchMedia',{writable:true,value:(query:string)=>({matches:false,media:query,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){},dispatchEvent(){return false},onchange:null})});
 // jsdom has no CSS.escape, which the open menu uses.
 if(!globalThis.CSS?.escape)vi.stubGlobal('CSS',{escape:(text:string)=>text});
 scrolled.mockReset();
 Element.prototype.scrollIntoView=function(){scrolled((this as Element).id)};
 window.scrollTo=vi.fn() as never;
});
afterEach(async()=>{
 cleanup();
 vi.restoreAllMocks();
 await vi.dynamicImportSettled();
 await new Promise(resolve=>setTimeout(resolve,0));
});

describe('ComponentsIndex',()=>{
 it('shows every real component once, in its group, and no parts by default',()=>{
  const {container}=render_();
  expect(hrefs(container).sort()).toEqual(real.map(item=>`/components/${item.slug}`).sort());
  for(const job of JOBS){
   const section=screen.getByRole('region',{name:job.label});
   expect(section.id).toBe(`job-${job.id}`);
   expect(within(section).getByText(job.blurb)).toBeTruthy();
   expect(section.querySelectorAll('.gallery-tile')).toHaveLength(real.filter(item=>item.job===job.id).length);
  }
 });
 it('links the twelve components to start with',()=>{
  render_();
  const start=screen.getByRole('navigation',{name:'Start here'});
  expect(within(start).getAllByRole('link').map(link=>link.getAttribute('href'))).toEqual(START_HERE.map(slug=>`/components/${slug}`));
 });
 it('has a jump link to every group',()=>{
  const {container}=render_();
  for(const nav of screen.getAllByRole('navigation',{name:'Groups'})){
   expect(within(nav).getAllByRole('link').map(link=>link.textContent)).toEqual(JOBS.map(job=>job.short));
   for(const link of within(nav).getAllByRole('link'))expect(container.querySelector(link.getAttribute('href')!)?.tagName).toBe('SECTION');
  }
 });
 it('finds a part by name while parts are hidden, names its parent, and puts the results in place of the groups',()=>{
  const {container}=render_();
  fireEvent.change(searchbox(),{target:{value:'avatar fallback'}});
  expect(hrefs(container)[0]).toBe('/components/avatar-fallback');
  expect(screen.getAllByText('Part of Avatar').length).toBeGreaterThan(0);
  expect(container.querySelectorAll('section[data-job]')).toHaveLength(0);
  expect(screen.getByRole('region',{name:'Matching components'})).toBeTruthy();
  expect(tiles(container)).toHaveLength(1);
  expect(status().textContent).toBe('1 component');
  fireEvent.change(searchbox(),{target:{value:'date'}});
  expect(tiles(container).length).toBeGreaterThan(1);
  expect(status().textContent).toBe(`${tiles(container).length} components`);
 });
 it('adds every part from the filter menu and says that a filter is on',async()=>{
  const {container}=render_();
  await choose('menuitemcheckbox','Show parts of components');
  expect(tiles(container)).toHaveLength(registry.components.length);
  expect(screen.getByRole('button',{name:'Filter, 1 on'})).toBeTruthy();
  await waitFor(()=>expect(window.location.search).toBe('?parts=1'));
 },15000);
 it('narrows to one status from the filter menu',async()=>{
  const {container}=render_();
  await choose('menuitemradio','Beta only');
  expect(tiles(container)).toHaveLength(real.filter(item=>item.status==='beta').length);
  await waitFor(()=>expect(window.location.search).toBe('?status=beta'));
 },15000);
 it('names the query in an empty state and restores the gallery from Clear filters',()=>{
  const {container}=render_();
  fireEvent.change(searchbox(),{target:{value:'zzzz'}});
  expect(screen.getByText('Nothing found for “zzzz”')).toBeTruthy();
  expect(status().textContent).toBe('No components found');
  fireEvent.click(screen.getByRole('button',{name:'Clear filters'}));
  expect(searchbox().value).toBe('');
  expect(tiles(container)).toHaveLength(real.length);
 });
 it('applies the search and filters of a shared link after mount',async()=>{
  window.history.replaceState(null,'','/components?q=date&status=stable');
  const {container}=render_();
  await waitFor(()=>expect(searchbox().value).toBe('date'));
  expect(tiles(container).length).toBeGreaterThan(0);
  for(const href of hrefs(container))expect(all.find(item=>`/components/${item.slug}`===href)!.status).toBe('stable');
 });
 it('goes to the group a breadcrumb asks for, and shows all the others too',async()=>{
  window.history.replaceState(null,'','/components?job=navigate');
  const {container}=render_();
  await waitFor(()=>expect(scrolled).toHaveBeenCalledWith('job-navigate'));
  expect(tiles(container)).toHaveLength(real.length);
 });
 it('writes the URL once after typing settles, with replaceState and never pushState',async()=>{
  const replace=vi.spyOn(window.history,'replaceState');
  const push=vi.spyOn(window.history,'pushState');
  render_();
  await act(async()=>{});
  replace.mockClear();
  for(const value of ['d','da','dat','date'])fireEvent.change(searchbox(),{target:{value}});
  await waitFor(()=>expect(replace).toHaveBeenCalled());
  await act(async()=>{await new Promise(resolve=>setTimeout(resolve,500))});
  expect(replace).toHaveBeenCalledTimes(1);
  expect(replace).toHaveBeenLastCalledWith(null,'','/components?q=date');
  expect(push).not.toHaveBeenCalled();
 });
 it('writes the URL before a link is followed, and never while: that would call the navigation off',async()=>{
  const {container}=render_();
  await act(async()=>{});
  const replace=vi.spyOn(window.history,'replaceState');
  fireEvent.change(searchbox(),{target:{value:'date'}});
  const seen:number[]=[];
  const link=tiles(container)[0]!;
  link.addEventListener('click',event=>{event.preventDefault();seen.push(replace.mock.calls.length)});
  fireEvent.click(link);
  await act(async()=>{await new Promise(resolve=>setTimeout(resolve,400))});
  expect(seen).toEqual([1]);
  expect(replace).toHaveBeenCalledTimes(1);
 });
 it('keeps the hash when it writes the URL',async()=>{
  window.history.replaceState(null,'','/components#start-here');
  const replace=vi.spyOn(window.history,'replaceState');
  render_();
  await act(async()=>{});
  fireEvent.change(searchbox(),{target:{value:'date'}});
  await waitFor(()=>expect(replace).toHaveBeenLastCalledWith(null,'','/components?q=date#start-here'));
 });
 it('keeps working when the browser refuses a history write (Safari rate-limits replaceState)',async()=>{
  vi.spyOn(window.history,'replaceState').mockImplementation(()=>{throw new DOMException('Too many calls','SecurityError')});
  const {container}=render_();
  await act(async()=>{});
  fireEvent.change(searchbox(),{target:{value:'date'}});
  await act(async()=>{await new Promise(resolve=>setTimeout(resolve,400))});
  expect(searchbox().value).toBe('date');
  expect(tiles(container).length).toBeGreaterThan(0);
 });
 it('goes back to where someone was when they clear the search',async()=>{
  render_();
  await act(async()=>{});
  Object.defineProperty(window,'scrollY',{configurable:true,value:4200});
  fireEvent.change(searchbox(),{target:{value:'date'}});
  fireEvent.change(searchbox(),{target:{value:''}});
  expect(window.scrollTo).toHaveBeenCalledWith(0,4200);
  Object.defineProperty(window,'scrollY',{configurable:true,value:0});
 });
 it('"/" focuses the search, except while someone types elsewhere',()=>{
  render_();
  fireEvent.keyDown(document.body,{key:'/'});
  expect(document.activeElement).toBe(searchbox());
  searchbox().blur();
  const other=document.body.appendChild(document.createElement('textarea'));
  other.focus();
  fireEvent.keyDown(other,{key:'/'});
  expect(document.activeElement).toBe(other);
  other.remove();
 });
});
