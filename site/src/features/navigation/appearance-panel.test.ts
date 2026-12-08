// @vitest-environment jsdom
import {createElement} from 'react';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {brandDirections,guideForDirection} from '../brand/brand-directions';
import {AppearancePanel,appearanceLabel} from './appearance-panel';

// The Kit's provider loads animation features with a dynamic import; let it land before jsdom goes away.
afterEach(async()=>{
 cleanup();
 await vi.dynamicImportSettled();
 await new Promise(resolve=>setTimeout(resolve,0));
});

const direction=(id:string)=>brandDirections.find(option=>option.id===id)!;
const grove=guideForDirection(direction('grove'));

function setup(overrides:Partial<Parameters<typeof AppearancePanel>[0]>={}){
 const props={brand:null,setBrand:vi.fn(),theme:'light' as const,toggleTheme:vi.fn(),onFineTune:vi.fn(),...overrides};
 render(createElement(AppearancePanel,props));
 return props;
}

describe('appearanceLabel',()=>{
 it('says Kit default when no brand is saved',()=>{
  expect(appearanceLabel(null)).toBe('Kit default');
 });
 it('names the matching direction',()=>{
  expect(appearanceLabel(grove)).toBe('Grove');
 });
 it('says Custom style for a guide that matches no direction',()=>{
  expect(appearanceLabel({...grove,brand:'#112233'})).toBe('Custom style');
 });
});

describe('AppearancePanel',()=>{
 it('marks only the matching direction as pressed',()=>{
  setup({brand:grove});
  for(const option of brandDirections){
   expect(screen.getByRole('button',{name:option.title}).getAttribute('aria-pressed'),option.id).toBe(String(option.id==='grove'));
  }
 });
 it('presses nothing when no brand is saved',()=>{
  setup();
  for(const option of brandDirections)expect(screen.getByRole('button',{name:option.title}).getAttribute('aria-pressed')).toBe('false');
 });
 it('applies a direction on top of the current guide and clears its notes',()=>{
  const brand={...grove,notes:'quiet and precise'};
  const props=setup({brand});
  fireEvent.click(screen.getByRole('button',{name:'Ember'}));
  expect(props.setBrand).toHaveBeenCalledTimes(1);
  expect(props.setBrand).toHaveBeenCalledWith({...guideForDirection(direction('ember'),brand),notes:''});
 });
 it('applies a direction when no brand is saved',()=>{
  const props=setup();
  fireEvent.click(screen.getByRole('button',{name:'Orbit'}));
  expect(props.setBrand).toHaveBeenCalledWith({...guideForDirection(direction('orbit'),null),notes:''});
 });
 it('offers the Kit default as a preset, pressed without a brand, that clears a saved brand',()=>{
  const none=setup();
  expect(screen.getByRole('button',{name:'Kit default'}).getAttribute('aria-pressed')).toBe('true');
  cleanup();
  const saved=setup({brand:grove});
  const kit=screen.getByRole('button',{name:'Kit default'});
  expect(kit.getAttribute('aria-pressed')).toBe('false');
  fireEvent.click(kit);
  expect(saved.setBrand).toHaveBeenCalledWith(null);
  expect(none.setBrand).not.toHaveBeenCalled();
 });
 it('shows a pressed Custom choice for a style that matches no preset, and opens Fine-tune from it',()=>{
  const props=setup({brand:{...grove,brand:'#112233'}});
  const custom=screen.getByRole('button',{name:'Custom style'});
  expect(custom.getAttribute('aria-pressed')).toBe('true');
  for(const option of brandDirections)expect(screen.getByRole('button',{name:option.title}).getAttribute('aria-pressed')).toBe('false');
  expect(screen.getByRole('button',{name:'Kit default'}).getAttribute('aria-pressed')).toBe('false');
  fireEvent.click(custom);
  expect(props.onFineTune).toHaveBeenCalledTimes(1);
 });
 it('hides the Custom choice while a preset or the Kit default is showing',()=>{
  setup({brand:grove});
  expect(screen.queryByRole('button',{name:'Custom style'})).toBeNull();
  cleanup();
  setup();
  expect(screen.queryByRole('button',{name:'Custom style'})).toBeNull();
 });
 it('previews each preset in its swatch: accent, stage and neutral colours, drawn at its card radius',()=>{
  const {container}=render(createElement(AppearancePanel,{brand:null,setBrand:vi.fn(),theme:'light',toggleTheme:vi.fn(),onFineTune:vi.fn()}));
  for(const option of brandDirections){
   const swatch=container.querySelector<HTMLElement>(`[data-preset="${option.id}"] .appearance-swatch`)!;
   expect(swatch,option.id).toBeTruthy();
   expect(swatch.style.getPropertyValue('--swatch'),option.id).toBe(option.accent);
   expect(swatch.style.getPropertyValue('--swatch-stage'),option.id).toBe(option.stage);
   expect(swatch.style.getPropertyValue('--swatch-neutral'),option.id).toBe(option.neutral);
   expect(swatch.style.getPropertyValue('--swatch-radius'),option.id).toBe(`${option.radius[1]}px`);
  }
 });
 it('offers the opposite mode and toggles it',()=>{
  const light=setup({theme:'light'});
  fireEvent.click(screen.getByRole('button',{name:'Dark mode'}));
  expect(light.toggleTheme).toHaveBeenCalledTimes(1);
  cleanup();
  setup({theme:'dark'});
  expect(screen.getByRole('button',{name:'Light mode'})).toBeTruthy();
 });
 it('opens the fine-tune dialog',()=>{
  const props=setup();
  fireEvent.click(screen.getByRole('button',{name:'Fine-tune'}));
  expect(props.onFineTune).toHaveBeenCalledTimes(1);
 });
 it('keeps every action reachable by name in compact mode',()=>{
  const props=setup({compact:true,brand:grove});
  const mode=screen.getByRole('button',{name:'Dark mode'});
  expect(mode.textContent?.trim()).toBe('');
  expect(mode.getAttribute('title')).toBe('Dark mode');
  fireEvent.click(mode);
  fireEvent.click(screen.getByRole('button',{name:'Fine-tune'}));
  fireEvent.click(screen.getByRole('button',{name:'Kit default'}));
  expect(props.toggleTheme).toHaveBeenCalledTimes(1);
  expect(props.onFineTune).toHaveBeenCalledTimes(1);
  expect(props.setBrand).toHaveBeenCalledWith(null);
 });
 it('drops the separate reset action now that the Kit default is a preset',()=>{
  setup({brand:grove});
  expect(screen.queryByRole('button',{name:'Reset style'})).toBeNull();
 });
 it('names each preset by its title even when the visible name is hidden',()=>{
  setup();
  for(const option of brandDirections)expect(screen.getByRole('button',{name:option.title}).getAttribute('aria-label'),option.id).toBe(option.title);
 });
});
