// @vitest-environment jsdom
import {createElement, Fragment} from 'react';
import {cleanup,render,screen,within} from '@testing-library/react';
import {afterEach,describe,expect,it,vi} from 'vitest';
import registry from '@revido/kit/registry.json';
import {ComponentHeader, ComponentPager} from './component-header';
import {plainLine} from './plain-words';
import {jobNeighbors,toIndexComponents} from './index-model';

const all=toIndexComponents(registry.components as never);
const find=(slug:string)=>all.find(item=>item.slug===slug)!;
const draw=(slug:string)=>{
 const around=jobNeighbors(all,slug)!;
 return render(createElement(Fragment,null,createElement(ComponentHeader,{component:find(slug),line:plainLine(find(slug))}),createElement(ComponentPager,{prev:around.prev,next:around.next})));
};
const crumbs=()=>screen.getByRole('navigation',{name:'Breadcrumbs'});

afterEach(async()=>{
 cleanup();
 await vi.dynamicImportSettled();
 await new Promise(resolve=>setTimeout(resolve,0));
});

describe('ComponentHeader',()=>{
 it('leads the breadcrumb through the job of a component',()=>{
  draw('button');
  const links=within(crumbs()).getAllByRole('link').filter(link=>link.hasAttribute('href'));
  expect(links.map(link=>[link.textContent,link.getAttribute('href')])).toEqual([['Components','/components'],['Take actions','/components?job=take-actions']]);
  expect(within(crumbs()).getByText('Button')).toBeTruthy();
 });
 it('adds the parent to the breadcrumb of a part',()=>{
  draw('avatar-fallback');
  const links=within(crumbs()).getAllByRole('link').filter(link=>link.hasAttribute('href'));
  expect(links.map(link=>[link.textContent,link.getAttribute('href')])).toEqual([['Components','/components'],['Show records','/components?job=show-records'],['Avatar','/components/avatar']]);
  expect(within(crumbs()).getByText('AvatarFallback')).toBeTruthy();
 });
 it('names the job crumb after the job a part inherits from its parent',()=>{
  draw('chat-message-actions');
  expect(within(crumbs()).getByRole('link',{name:'Chat and assistants'}).getAttribute('href')).toBe('/components?job=chat-and-assistants');
 });
 it('links the neighbours in the job order and omits a missing one',()=>{
  draw('avatar');
  const around=jobNeighbors(all,'avatar')!;
  const nav=screen.getByRole('navigation',{name:'Previous and next component'});
  expect(within(nav).getByRole('link',{name:`Next: ${around.next!.component}`}).getAttribute('href')).toBe(`/components/${around.next!.slug}`);
  expect(within(nav).getByRole('link',{name:`Previous: ${around.prev!.component}`}).getAttribute('href')).toBe(`/components/${around.prev!.slug}`);
  cleanup();
  const first=jobNeighbors(all,'bulk-action-bar')!;
  expect(first.prev).toBeNull();
  draw('bulk-action-bar');
  expect(screen.queryByRole('link',{name:/^Previous:/})).toBeNull();
 });
 it('lets a long name break between its words only',()=>{
  const name=(component:string)=>{
   cleanup();
   render(createElement(ComponentPager,{prev:{...find('avatar'),component},next:null}));
   const strong=screen.getByRole('link',{name:`Previous: ${component}`}).querySelector('strong')!;
   expect(strong.textContent).toBe(component);
   return strong.innerHTML.split('<wbr>');
  };
  expect(name('ChatReplyPreview')).toEqual(['Chat','Reply','Preview']);
  expect(name('Avatar')).toEqual(['Avatar']);
 });
 it('shows the status badge and the title',()=>{
  draw('conversation');
  expect(screen.getByRole('heading',{level:1,name:'Conversation'})).toBeTruthy();
  expect(screen.getByText(find('conversation').status, {exact: false})).toBeTruthy();
 });
 it('says one short sentence about a component with a long description',()=>{
  draw('button');
  expect(screen.getByText('The main action, and quieter ones next to it.')).toBeTruthy();
  expect(screen.queryByText(/invisible hit area/)).toBeNull();
 });
});
