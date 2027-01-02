import {createTheme,defineTokens,hexToOklch,revidoTheme,scaleEntries} from '@revido/kit/tokens';
import {describe,expect,it} from 'vitest';
import {MAIN_COLORS,themeFromLook} from '../playground/model';
import {grayLike,hexOf,scalesOf,shadeOf,shortUse,wheelOf,withHue} from './scales';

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

describe('the words and colors on the page',()=>{
 it('names the most telling job of a shade, and nothing for a shade no part needs',()=>{
  const brand=scales[0]!.shades;
  expect(shortUse(shadeOf(scales,'primary','light')!,'light')).toBe('Buttons');
  for(const scale of scales)for(const shade of scale.shades)for(const mode of ['light','dark'] as const){
   // A word on a shade always stands for a job the theme really gives it.
   if(shortUse(shade,mode))expect(shade.uses[mode].length,`${shade.name} ${mode}`).toBeGreaterThan(0);
  }
  expect(brand.some(shade=>!shade.uses.light.length&&shortUse(shade,'light')===undefined)).toBe(true);
 });

 it('turns the wheel without making the color lighter or darker',()=>{
  const start=wheelOf('#0F766E');
  for(let hue=0;hue<360;hue+=30){
   const {l,h}=hexToOklch(withHue(start,hue));
   expect(Math.abs(l-start.l),`${hue}`).toBeLessThan(0.02);
   expect(Math.min(Math.abs(h-hue),360-Math.abs(h-hue)),`${hue}`).toBeLessThan(4);
  }
  // From a gray the wheel still gives a color.
  expect(hexToOklch(withHue(wheelOf('#808080'),150)).c).toBeGreaterThan(0.1);
 });

 it('makes a gray that leans to the color and stays a gray',()=>{
  for(const color of ['#0F766E','#FFC107','#BE2323']){
   const gray=hexToOklch(grayLike(color)),turn=Math.abs(gray.h-hexToOklch(color).h);
   expect(gray.c,color).toBeGreaterThan(0.008);expect(gray.c,color).toBeLessThan(0.02);
   expect(Math.min(turn,360-turn),color).toBeLessThan(12);
  }
  expect(hexToOklch(grayLike('#808080')).c).toBeLessThan(0.003);
 });
});
