// @vitest-environment jsdom
import {createElement} from 'react';
import {cleanup,render,screen} from '@testing-library/react';
import {afterEach,describe,expect,it,vi} from 'vitest';
import type {IndexComponent} from './index-model';
import {IndexCard} from './index-card';

// The thumbnail loads real preview modules; the card's own markup is what these tests are about.
vi.mock('./component-thumbnail',()=>({ComponentThumbnail:({slug,maxScale}:{slug:string;maxScale?:number})=>createElement('div',{'data-testid':'thumbnail','data-slug':slug,'data-max-scale':String(maxScale??'')})}));

afterEach(async()=>{
 cleanup();
 await vi.dynamicImportSettled();
 await new Promise(resolve=>setTimeout(resolve,0));
});

const make=(patch:Partial<IndexComponent>={}):IndexComponent=>({slug:'badge',component:'Badge',category:'data-display',description:'A status label.',status:'stable',exampleCount:3,job:'show-records',useWhen:'Show a short status next to a record.',isPart:false,parts:[],...patch});

describe('IndexCard',()=>{
 it('is one link to the component page named after the component',()=>{
  render(createElement(IndexCard,{component:make()}));
  const link=screen.getByRole('link',{name:/Badge/});
  expect(link.getAttribute('href')).toBe('/components/badge');
  expect(screen.getAllByRole('link')).toHaveLength(1);
 });
 it('shows the use-when line and the example count',()=>{
  render(createElement(IndexCard,{component:make()}));
  expect(screen.getByText('Show a short status next to a record.')).toBeTruthy();
  expect(screen.getByText('3 examples')).toBeTruthy();
 });
 it('shows a live preview stage for a component',()=>{
  render(createElement(IndexCard,{component:make()}));
  expect(screen.getByTestId('thumbnail').getAttribute('data-slug')).toBe('badge');
 });
 it('counts parts only when there are some, with the singular for one',()=>{
  render(createElement(IndexCard,{component:make()}));
  expect(screen.queryByText(/part/i)).toBeNull();
  cleanup();
  render(createElement(IndexCard,{component:make({parts:[{slug:'badge-group',name:'BadgeGroup'}]})}));
  expect(screen.getByText('+1 part')).toBeTruthy();
  cleanup();
  render(createElement(IndexCard,{component:make({parts:[{slug:'a',name:'A'},{slug:'b',name:'B'},{slug:'c',name:'C'}]})}));
  expect(screen.getByText('+3 parts')).toBeTruthy();
 });
 it('shows a Beta badge only for beta components',()=>{
  render(createElement(IndexCard,{component:make()}));
  expect(screen.queryByText('Beta')).toBeNull();
  cleanup();
  render(createElement(IndexCard,{component:make({status:'beta'})}));
  expect(screen.getByText('Beta')).toBeTruthy();
 });
 it('names the parent of a part, links to the part itself, and skips the preview stage',()=>{
  render(createElement(IndexCard,{component:make({slug:'avatar-fallback',component:'AvatarFallback',isPart:true,parent:{slug:'avatar',name:'Avatar'}})}));
  expect(screen.getByText('Part of Avatar')).toBeTruthy();
  expect(screen.getByRole('link',{name:/AvatarFallback/}).getAttribute('href')).toBe('/components/avatar-fallback');
  expect(screen.queryByTestId('thumbnail')).toBeNull();
 });
 it('marks the large size and gives its preview more room',()=>{
  const {container}=render(createElement(IndexCard,{component:make(),size:'large'}));
  expect(container.querySelector('[data-size="large"]')).not.toBeNull();
  render(createElement(IndexCard,{component:make({slug:'x',component:'X'})}));
  expect(container.querySelectorAll('.components-card[data-size]').length).toBe(1);
 });
});
