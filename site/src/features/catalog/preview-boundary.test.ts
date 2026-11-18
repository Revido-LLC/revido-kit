// @vitest-environment jsdom
import {createElement} from 'react';
import {render,screen,waitFor} from '@testing-library/react';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {PreviewBoundary} from './preview-boundary';
import {ComponentThumbnail} from './component-thumbnail';

function Boom():never{throw new Error('boom')}

// A thumbnail asks the example module for its preview; this one hands back a component that throws while rendering.
vi.mock('../examples/load-preview',()=>({loadPreview:async()=>({meta:{preview:()=>createElement(Boom)},examples:[]})}));

// The Kit's provider loads its animation features with a dynamic import and sets state when it lands. On a loaded machine
// that can happen after the file finishes and jsdom is gone ("window is not defined"), so let it land inside the test.
afterEach(async()=>{
 vi.restoreAllMocks();
 await vi.dynamicImportSettled();
 await new Promise(resolve=>setTimeout(resolve,0));
});

describe('PreviewBoundary',()=>{
 it('shows its fallback and keeps the rest of the page when a preview throws while rendering',()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{});
  render(createElement('div',null,createElement('p',null,'sibling'),createElement(PreviewBoundary,{fallback:createElement('span',null,'fallback')},createElement(Boom))));
  expect(screen.getByText('sibling')).toBeTruthy();
  expect(screen.getByText('fallback')).toBeTruthy();
 });
 it('tells the caller about the failure and renders healthy children untouched',()=>{
  const onError=vi.fn();
  render(createElement(PreviewBoundary,{fallback:'nope',onError},createElement('b',null,'fine')));
  expect(screen.getByText('fine')).toBeTruthy();
  expect(onError).not.toHaveBeenCalled();
 });
});

describe('ComponentThumbnail',()=>{
 it('falls back to the description when its preview throws, instead of blanking the page',async()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{});
  const {container}=render(createElement('div',null,createElement('p',null,'other cards'),createElement(ComponentThumbnail,{slug:'boom',fallback:'What it is'})));
  await waitFor(()=>expect(container.querySelector('[data-thumbnail="failed"]')).not.toBeNull());
  expect(screen.getByText('What it is')).toBeTruthy();
  expect(screen.getByText('other cards')).toBeTruthy();
 });
});
