// @vitest-environment jsdom
import {createElement} from 'react';
import {cleanup,render,screen,waitFor} from '@testing-library/react';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {ComponentThumbnail} from './component-thumbnail';

const load=vi.hoisted(()=>vi.fn());
vi.mock('../examples/load-preview',()=>({loadPreview:load}));
vi.mock('./showcase',()=>({loadShowcase:async(_job:string,slug:string)=>slug==='menu'||slug==='editable-title'?()=>createElement('p',null,`gallery ${slug}`):null}));
const state=(container:HTMLElement)=>container.querySelector('[data-thumbnail]')!.getAttribute('data-thumbnail');

afterEach(async()=>{
 cleanup();
 load.mockReset();
 await vi.dynamicImportSettled();
 await new Promise(resolve=>setTimeout(resolve,0));
});

describe('ComponentThumbnail',()=>{
 it('prefers the gallery\'s own picture and then never loads the example',async()=>{
  const {container}=render(createElement(ComponentThumbnail,{slug:'menu',job:'layer-on-top'}));
  expect(state(container)).toBe('pending');
  await waitFor(()=>expect(screen.getByText('gallery menu')).toBeTruthy());
  expect(state(container)).toBe('ready');
  expect(load).not.toHaveBeenCalled();
 });
 it('shows the Kit\'s example when the gallery has no picture of its own',async()=>{
  load.mockResolvedValue({meta:{preview:()=>createElement('p',null,'example')},examples:[]});
  render(createElement(ComponentThumbnail,{slug:'calendar',job:'collect-input'}));
  await waitFor(()=>expect(screen.getByText('example')).toBeTruthy());
 });
 it('does not run an example that acts when it mounts, unless the gallery has a still one',async()=>{
  const {container}=render(createElement(ComponentThumbnail,{slug:'attachment-preview',job:'chat-and-assistants',fallback:'What it is'}));
  await waitFor(()=>expect(state(container)).toBe('static'));
  expect(screen.getByText('What it is')).toBeTruthy();
  expect(load).not.toHaveBeenCalled();
  render(createElement(ComponentThumbnail,{slug:'editable-title',job:'collect-input'}));
  await waitFor(()=>expect(screen.getByText('gallery editable-title')).toBeTruthy());
 });
 it('falls back to the words when loading fails',async()=>{
  load.mockRejectedValue(new Error('offline'));
  const {container}=render(createElement(ComponentThumbnail,{slug:'calendar',job:'collect-input',fallback:'What it is'}));
  await waitFor(()=>expect(state(container)).toBe('failed'));
  expect(screen.getByText('What it is')).toBeTruthy();
 });
 it('is inert and hidden from assistive technology: the tile\'s link has the name',()=>{
  const {container}=render(createElement(ComponentThumbnail,{slug:'menu',job:'layer-on-top'}));
  const box=container.querySelector('[data-thumbnail]')!;
  expect(box.getAttribute('aria-hidden')).toBe('true');
  expect(box.hasAttribute('inert')).toBe(true);
 });
});
