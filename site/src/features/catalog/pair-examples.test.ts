import {describe,expect,it} from 'vitest';
import {pairExamples,type LiveExample,type RegistryExample} from './pair-examples';

const entry=(name:string,code=`<${name}/>`):RegistryExample=>({name,code});
const live=(name:string):LiveExample=>({name,render:()=>name});
const preview=()=>'preview';

describe('pairExamples',()=>{
 it('pairs each registry example with the live example of the same name, in registry order',()=>{
  const paired=pairExamples([entry('Sizes'),entry('Variants')],[live('Variants'),live('Sizes')],null);
  expect(paired.map(item=>item.name)).toEqual(['Sizes','Variants']);
  expect(paired[0]!.render?.()).toBe('Sizes');
  expect(paired[1]!.render?.()).toBe('Variants');
  expect(paired[0]!.code).toBe('<Sizes/>');
 });
 it('leaves an unmatched example without a live render',()=>{
  const paired=pairExamples([entry('A'),entry('B')],[live('A')],preview);
  expect(paired[0]!.render?.()).toBe('A');
  expect(paired[1]!.render).toBeNull();
 });
 it('uses the single component preview for the first example only when nothing else matches',()=>{
  const paired=pairExamples([entry('A'),entry('B')],[live('Other')],preview);
  expect(paired[0]!.render?.()).toBe('preview');
  expect(paired[1]!.render).toBeNull();
 });
 it('has no live render when there is neither a match nor a preview',()=>{
  expect(pairExamples([entry('A')],[],null).map(item=>item.render)).toEqual([null]);
 });
 it('returns nothing for a component without registry examples',()=>{
  expect(pairExamples([],[live('A')],preview)).toEqual([]);
 });
 it('lets the first live example win when names repeat',()=>{
  const paired=pairExamples([entry('A')],[{name:'A',render:()=>'first'},{name:'A',render:()=>'second'}],null);
  expect(paired[0]!.render?.()).toBe('first');
 });
 it('keeps descriptions',()=>{
  expect(pairExamples([{name:'A',code:'x',description:'About A'}],[],null)[0]!.description).toBe('About A');
 });
});
