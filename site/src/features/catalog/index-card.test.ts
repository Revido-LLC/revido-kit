// @vitest-environment jsdom
import {createElement} from 'react';
import {cleanup,render,screen} from '@testing-library/react';
import {afterEach,describe,expect,it,vi} from 'vitest';
import type {IndexComponent} from './index-model';
import {IndexCard} from './index-card';

// The thumbnail loads real preview modules; the tile's own markup is what these tests are about.
vi.mock('./component-thumbnail',()=>({ComponentThumbnail:({slug,job,poster}:{slug:string;job:string;poster?:string})=>createElement('div',{'data-testid':'thumbnail','data-slug':slug,'data-job-of':job,'data-poster':poster})}));

afterEach(async()=>{
 cleanup();
 await vi.dynamicImportSettled();
 await new Promise(resolve=>setTimeout(resolve,0));
});

const make=(patch:Partial<IndexComponent>={}):IndexComponent=>({slug:'badge',component:'Badge',category:'data-display',description:'A status label.',status:'stable',exampleCount:3,job:'show-records',useWhen:'Show a short status next to a record.',isPart:false,parts:[],...patch});

describe('IndexCard',()=>{
 it('is one link to the component page, named after the component',()=>{
  render(createElement(IndexCard,{component:make()}));
  expect(screen.getAllByRole('link')).toHaveLength(1);
  expect(screen.getByRole('link',{name:/^Badge/}).getAttribute('href')).toBe('/components/badge');
 });
 it('shows the gallery\'s own line, and the registry\'s for a component it does not know yet',()=>{
  render(createElement(IndexCard,{component:make()}));
  expect(screen.getByText('What kind it is, or what state')).toBeTruthy();
  cleanup();
  render(createElement(IndexCard,{component:make({slug:'brand-new',component:'BrandNew'})}));
  expect(screen.getByText('Show a short status next to a record.')).toBeTruthy();
 });
 it('shows the live component of its group, outside the link',()=>{
  render(createElement(IndexCard,{component:make()}));
  const thumbnail=screen.getByTestId('thumbnail');
  expect(thumbnail.getAttribute('data-slug')).toBe('badge');
  expect(thumbnail.getAttribute('data-job-of')).toBe('show-records');
  expect(thumbnail.closest('a')).toBeNull();
 });
 it('is as wide as the layout says, or as it is told',()=>{
  const {container}=render(createElement(IndexCard,{component:make({slug:'data-table',component:'DataTable'})}));
  const span=()=>container.querySelector<HTMLElement>('.gallery-tile')!.style.getPropertyValue('--span');
  expect(span()).toBe('12');
  expect(screen.getByTestId('thumbnail').getAttribute('data-poster')).toBe('mint');
  cleanup();
  const again=render(createElement(IndexCard,{component:make({slug:'data-table',component:'DataTable'}),tile:{span:4}}));
  expect(again.container.querySelector<HTMLElement>('.gallery-tile')!.style.getPropertyValue('--span')).toBe('4');
  expect(screen.getByTestId('thumbnail').getAttribute('data-poster')).toBeNull();
 });
 it('says Beta only for beta components',()=>{
  render(createElement(IndexCard,{component:make()}));
  expect(screen.queryByText('Beta')).toBeNull();
  cleanup();
  render(createElement(IndexCard,{component:make({status:'beta'})}));
  expect(screen.getByText('Beta')).toBeTruthy();
 });
 it('names the parent of a part, links to the part itself, and shows no stage',()=>{
  render(createElement(IndexCard,{component:make({slug:'avatar-fallback',component:'AvatarFallback',isPart:true,parent:{slug:'avatar',name:'Avatar'}})}));
  expect(screen.getByText('Part of Avatar')).toBeTruthy();
  expect(screen.getByRole('link',{name:/AvatarFallback/}).getAttribute('href')).toBe('/components/avatar-fallback');
  expect(screen.queryByTestId('thumbnail')).toBeNull();
 });
});
