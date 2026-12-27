import {createTheme,defineTokens,revidoTheme,scaleEntries} from '@revido/kit/tokens';
import {describe,expect,it} from 'vitest';
import {MAIN_COLORS,themeFromLook} from '../playground/model';
import {hexOf,scalesOf,shadeOf} from './scales';

const scales=scalesOf(revidoTheme);

describe('the scales of a theme',()=>{
 it('makes 80 shades from six colors, from light to dark',()=>{
  expect(scales.map(({path,shades})=>[path,shades.length])).toEqual(MAIN_COLORS.map(({path})=>[path,path==='colors.gray'?20:12]));
  for(const {shades} of scales)for(const {hex} of shades)expect(hex).toMatch(/^#[\dA-F]{6}$/);
  expect(scales.some(({chosen})=>chosen)).toBe(false);
  expect(scales[1]!.shades[0]).toMatchObject({name:'gray-0',hex:'#FFFFFF'});
 });

 it('shows the Kit colors the pickers start from, and a chosen color exactly',()=>{
  for(const {path,base} of MAIN_COLORS.filter(color=>color.path!=='colors.gray'))expect(scales.find(scale=>scale.path===path)!.shades.find(shade=>shade.yours)!.hex,path).toBe(base);
  for(const color of ['#0F766E','#FFC107','#1C1A18','#00FF00']){
   const [brand]=scalesOf(themeFromLook({'colors.brand':color}));
   expect(brand!.shades.filter(shade=>shade.yours).map(({name,hex})=>[name,hex])).toEqual([['brand-500',color]]);
   expect(brand!.chosen).toBe(true);
   // The variable an app gets is that color too, not only its label here. Its rounding is at most one of 255 steps.
   const written=hexOf(scaleEntries(themeFromLook({'colors.brand':color})).find(({name})=>name==='brand-500')!.value);
   for(const at of [1,3,5])expect(Math.abs(parseInt(written.slice(at,at+2),16)-parseInt(color.slice(at,at+2),16)),`${color} ${written}`).toBeLessThanOrEqual(1);
  }
 });

 it('says where a shade is used, per mode, and follows the theme',()=>{
  const role=(name:string)=>(['light','dark'] as const).map(mode=>shadeOf(scales,name,mode)?.name);
  expect(role('primary')).toEqual(['brand-500','brand-500']);
  expect(role('primary-text')).toEqual(['brand-600','brand-300']);
  expect(role('background')).toEqual(['gray-25','gray-950']);
  // A role that follows another one.
  expect(role('chat-outgoing')).toEqual(['brand-500','brand-500']);
  expect(shadeOf(scalesOf(createTheme({name:'white',surface:{page:0}})),'background','light')?.name).toBe('gray-0');
 });

 it('has words for every role that takes a shade as it is, or it is an old or shadcn name for one that has',()=>{
  const said=new Set(scales.flatMap(({shades})=>shades.flatMap(({uses})=>[...uses.light,...uses.dark].map(use=>use.role))));
  const twins=/^(card|popover-foreground|secondary-foreground|accent-foreground|muted-foreground|foreground-on-accent|sidebar-(accent.*|ring)|chat|chat-(outgoing|success)-.+)$|^card-/;
  const silent=defineTokens(revidoTheme).filter(token=>token.type==='color'&&!token.deprecated&&(token.ref?.light||token.ref?.dark)&&!said.has(token.name)&&!twins.test(token.name));
  expect(silent.map(token=>token.name)).toEqual([]);
 });
});
