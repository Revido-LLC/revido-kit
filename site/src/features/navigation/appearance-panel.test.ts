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
 it('disables Reset style without a brand and clears the brand with one',()=>{
  const none=setup();
  expect((screen.getByRole('button',{name:'Reset style'}) as HTMLButtonElement).disabled).toBe(true);
  expect(none.setBrand).not.toHaveBeenCalled();
  cleanup();
  const saved=setup({brand:grove});
  fireEvent.click(screen.getByRole('button',{name:'Reset style'}));
  expect(saved.setBrand).toHaveBeenCalledWith(null);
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
 it('keeps every action reachable by name in compact mode, as icon-only buttons',()=>{
  const props=setup({compact:true,brand:grove});
  for(const name of ['Dark mode','Fine-tune','Reset style']){
   const button=screen.getByRole('button',{name});
   expect(button.textContent?.trim(),name).toBe('');
   expect(button.getAttribute('title'),name).toBe(name);
  }
  fireEvent.click(screen.getByRole('button',{name:'Dark mode'}));
  fireEvent.click(screen.getByRole('button',{name:'Fine-tune'}));
  fireEvent.click(screen.getByRole('button',{name:'Reset style'}));
  expect(props.toggleTheme).toHaveBeenCalledTimes(1);
  expect(props.onFineTune).toHaveBeenCalledTimes(1);
  expect(props.setBrand).toHaveBeenCalledWith(null);
 });
 it('disables the icon-only reset without a brand',()=>{
  setup({compact:true});
  expect((screen.getByRole('button',{name:'Reset style'}) as HTMLButtonElement).disabled).toBe(true);
 });
 it('names each preset by its title even when the visible name is hidden',()=>{
  setup();
  for(const option of brandDirections)expect(screen.getByRole('button',{name:option.title}).getAttribute('aria-label'),option.id).toBe(option.title);
 });
});
