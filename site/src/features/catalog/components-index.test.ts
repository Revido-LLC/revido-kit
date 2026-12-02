// @vitest-environment jsdom
import {createElement} from 'react';
import {act,cleanup,fireEvent,render,screen,waitFor,within} from '@testing-library/react';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import registry from '@revido/kit/registry.json';
import {brandDirections,guideForDirection} from '../brand/brand-directions';
import {START_HERE} from './component-jobs';
import {toIndexComponents} from './index-model';
import {ComponentsIndex} from './components-index';

const studio=vi.hoisted(()=>({brand:null as unknown,setBrand:undefined as unknown as ReturnType<typeof vi.fn>,theme:'light' as 'light'|'dark',toggleTheme:undefined as unknown as ReturnType<typeof vi.fn>}));
vi.mock('./component-thumbnail',async()=>{const {createElement:h}=await import('react');return {ComponentThumbnail:({slug}:{slug:string})=>h('div',{'data-testid':'thumbnail','data-slug':slug})}});
vi.mock('../studio/provider',()=>({useStudio:()=>studio}));
vi.mock('../brand/brand-guide',()=>({BrandGuideDialog:()=>null}));

const all=toIndexComponents(registry.components as never);
const real=all.filter(item=>!item.isPart);

const render_=()=>render(createElement(ComponentsIndex,{components:all}));
const jobLinks=(container:HTMLElement)=>container.querySelectorAll('section[data-job] a[href^="/components/"]');
const rank=(name:RegExp)=>screen.getByRole('radio',{name});
const searchbox=()=>screen.getByRole('searchbox') as HTMLInputElement;
const status=()=>screen.getByRole('status',{name:'Results'});

beforeEach(()=>{
 studio.brand=null;studio.theme='light';studio.setBrand=vi.fn();studio.toggleTheme=vi.fn();
 window.history.replaceState(null,'','/components');
});
afterEach(async()=>{
 cleanup();
 vi.restoreAllMocks();
 await vi.dynamicImportSettled();
 await new Promise(resolve=>setTimeout(resolve,0));
});

describe('ComponentsIndex',()=>{
 it('lists every real component in its job section and no parts by default',()=>{
  const {container}=render_();
  expect(jobLinks(container)).toHaveLength(real.length);
  expect(container.querySelector('a[href="/components/avatar-fallback"]')).toBeNull();
  expect(container.querySelectorAll('section[data-job]')).toHaveLength(9);
 });
 it('shows the twelve Start here components first, larger, in the default view',()=>{
  const {container}=render_();
  const start=screen.getByRole('region',{name:'Start here'});
  expect(within(start).getAllByRole('link')).toHaveLength(12);
  expect(within(start).getAllByRole('link').map(link=>link.getAttribute('href'))).toEqual(START_HERE.map(slug=>`/components/${slug}`));
  expect(start.querySelectorAll('[data-size="large"]')).toHaveLength(12);
  expect(container.querySelectorAll('section[data-job] [data-size="large"]')).toHaveLength(0);
 });
 it('finds a part by name while parts are hidden, names its parent and drops Start here',()=>{
  const {container}=render_();
  fireEvent.change(searchbox(),{target:{value:'avatar fallback'}});
  expect(screen.getByRole('link',{name:/AvatarFallback/})).toBeTruthy();
  expect(screen.getByText('Part of Avatar')).toBeTruthy();
  expect(screen.queryByRole('region',{name:'Start here'})).toBeNull();
  expect(container.querySelectorAll('section[data-job]')).toHaveLength(0);
 });
 it('narrows to one job from the chips and announces the count',()=>{
  const {container}=render_();
  fireEvent.click(rank(/^Input \d+/));
  const sections=container.querySelectorAll('section[data-job]');
  expect(sections).toHaveLength(1);
  expect(sections[0]!.getAttribute('data-job')).toBe('collect-input');
  const expected=real.filter(item=>item.job==='collect-input').length;
  expect(status().textContent).toBe(`${expected} components`);
  expect(screen.queryByRole('region',{name:'Start here'})).toBeNull();
 });
 it('shows all 267 entries when parts are switched on',()=>{
  const {container}=render_();
  fireEvent.click(screen.getByRole('switch',{name:'Show parts'}));
  expect(jobLinks(container)).toHaveLength(registry.components.length);
 });
 it('names the query in an empty state and restores the list from Clear filters',()=>{
  const {container}=render_();
  fireEvent.change(searchbox(),{target:{value:'zzzz'}});
  expect(screen.getAllByText(/No components match/).length).toBeGreaterThan(0);
  expect(status().textContent).toBe('No components match "zzzz"');
  fireEvent.click(screen.getByRole('button',{name:'Clear filters'}));
  expect(searchbox().value).toBe('');
  expect(jobLinks(container)).toHaveLength(real.length);
 });
 it('applies a filter from the URL after mount',async()=>{
  window.history.replaceState(null,'','/components?job=collect-input&q=date');
  const {container}=render_();
  await waitFor(()=>expect(searchbox().value).toBe('date'));
  expect(rank(/^Input \d+/).getAttribute('aria-checked')).toBe('true');
  expect(container.querySelectorAll('a[href^="/components/"]').length).toBeGreaterThan(0);
  for(const link of container.querySelectorAll('a[href^="/components/"]'))expect(real.concat(all).find(item=>`/components/${item.slug}`===link.getAttribute('href'))!.job).toBe('collect-input');
 });
 it('writes filters to the URL with replaceState and never pushState',async()=>{
  const replace=vi.spyOn(window.history,'replaceState');
  const push=vi.spyOn(window.history,'pushState');
  render_();
  await act(async()=>{});
  replace.mockClear();
  fireEvent.change(searchbox(),{target:{value:'date'}});
  fireEvent.click(rank(/^Input \d+/));
  await waitFor(()=>expect(replace).toHaveBeenLastCalledWith(null,'','/components?q=date&job=collect-input'));
  expect(push).not.toHaveBeenCalled();
  fireEvent.click(rank(/^All \d+/));
  await waitFor(()=>expect(replace).toHaveBeenLastCalledWith(null,'','/components?q=date'));
 });
 it('leaves the query and job alone when a theme preset is chosen',()=>{
  const {container}=render_();
  fireEvent.change(searchbox(),{target:{value:'date'}});
  fireEvent.click(rank(/^Input \d+/));
  const before=container.querySelectorAll('a[href^="/components/"]').length;
  fireEvent.click(screen.getByRole('button',{name:'Grove'}));
  expect(studio.setBrand).toHaveBeenCalledWith({...guideForDirection(brandDirections.find(option=>option.id==='grove')!,null),notes:''});
  expect(searchbox().value).toBe('date');
  expect(rank(/^Input \d+/).getAttribute('aria-checked')).toBe('true');
  expect(container.querySelectorAll('a[href^="/components/"]').length).toBe(before);
 });
 it('says what the site is shown in',()=>{
  studio.brand=guideForDirection(brandDirections.find(option=>option.id==='grove')!,null);
  render_();
  expect(screen.getByText('Showing in Grove')).toBeTruthy();
 });
 it('keeps working when the browser refuses a history write (Safari rate-limits replaceState)',async()=>{
  vi.spyOn(window.history,'replaceState').mockImplementation(()=>{throw new DOMException('Too many calls','SecurityError')});
  render_();
  await act(async()=>{});
  expect(()=>fireEvent.change(searchbox(),{target:{value:'date'}})).not.toThrow();
  await act(async()=>{await new Promise(resolve=>setTimeout(resolve,400))});
  expect(searchbox().value).toBe('date');
  expect(screen.getAllByRole('link').length).toBeGreaterThan(0);
 });
 it('writes the URL once after typing settles, not on every keystroke',async()=>{
  const replace=vi.spyOn(window.history,'replaceState');
  render_();
  await act(async()=>{});
  replace.mockClear();
  for(const value of ['d','da','dat','date'])fireEvent.change(searchbox(),{target:{value}});
  await waitFor(()=>expect(replace).toHaveBeenCalled());
  await act(async()=>{await new Promise(resolve=>setTimeout(resolve,500))});
  expect(replace).toHaveBeenCalledTimes(1);
  expect(replace).toHaveBeenLastCalledWith(null,'','/components?q=date');
 });
 it('keeps the hash when it writes the URL',async()=>{
  window.history.replaceState(null,'','/components#start-here');
  const replace=vi.spyOn(window.history,'replaceState');
  render_();
  await act(async()=>{});
  fireEvent.change(searchbox(),{target:{value:'date'}});
  await waitFor(()=>expect(replace).toHaveBeenLastCalledWith(null,'','/components?q=date#start-here'));
 });
});
