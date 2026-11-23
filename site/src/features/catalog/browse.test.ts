import {describe,expect,it} from 'vitest';
import registry from '@revido-llc/kit/registry.json';
import {CATEGORY_ORDER,categoryLabel,exampleLabel,groupByCategory,neighbors,toBrowseComponents,type BrowseComponent} from './browse';

const all=toBrowseComponents(registry.components);
const make=(slug:string,category:string,component=slug):BrowseComponent=>({slug,component,category,description:'',status:'stable',exampleCount:1});

describe('categoryLabel',()=>{
 it('turns registry categories into sentence-case labels',()=>{
  expect(categoryLabel('data-display')).toBe('Data display');
  expect(categoryLabel('actions')).toBe('Actions');
  expect(categoryLabel('foo-bar')).toBe('Foo bar');
 });
});

describe('toBrowseComponents',()=>{
 it('keeps the registry order-independent fields and counts examples',()=>{
  const button=all.find(item=>item.slug==='button')!;
  expect(button).toMatchObject({component:'Button',category:'actions'});
  expect(button.exampleCount).toBe(registry.components.find(item=>item.slug==='button')!.examples.length);
  expect(all).toHaveLength(registry.components.length);
 });
});

describe('groupByCategory',()=>{
 it('orders the seven registry categories and counts their components',()=>{
  const groups=groupByCategory(all);
  expect(groups.map(group=>group.category)).toEqual([...CATEGORY_ORDER]);
  expect(groups.map(group=>group.label)).toEqual(['Actions','Forms','Data display','Navigation','Layout','Feedback','Overlays']);
  expect(Object.fromEntries(groups.map(group=>[group.category,group.components.length]))).toEqual({actions:8,forms:44,'data-display':80,navigation:35,layout:41,feedback:15,overlays:43});
 });
 it('sorts the components of each group by name, ignoring case',()=>{
  for(const group of groupByCategory(all)){
   const names=group.components.map(item=>item.component);
   expect(names).toEqual([...names].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'})));
  }
 });
 it('appends unknown categories alphabetically after the known ones',()=>{
  const groups=groupByCategory([make('z1','zzz'),make('b1','forms'),make('m1','mmm')]);
  expect(groups.map(group=>group.category)).toEqual(['forms','mmm','zzz']);
 });
 it('returns nothing for no components and omits empty categories',()=>{
  expect(groupByCategory([])).toEqual([]);
  expect(groupByCategory([make('b1','forms')]).map(group=>group.category)).toEqual(['forms']);
 });
});

describe('neighbors',()=>{
 const list=[make('b','forms','Bravo'),make('a','forms','alpha'),make('c','forms','Charlie'),make('x','layout','X')];
 it('returns the adjacent components in the sorted order of the category',()=>{
  expect(neighbors(list,'b')).toMatchObject({category:'forms',prev:{slug:'a'},next:{slug:'c'}});
 });
 it('has no previous for the first and no next for the last, and never crosses a category',()=>{
  expect(neighbors(list,'a')!.prev).toBeNull();
  expect(neighbors(list,'c')!.next).toBeNull();
  expect(neighbors(list,'x')).toMatchObject({prev:null,next:null,category:'layout'});
 });
 it('returns null for an unknown slug',()=>{
  expect(neighbors(list,'nope')).toBeNull();
 });
});

describe('exampleLabel',()=>{
 it('pluralises the example count',()=>{
  expect(exampleLabel(0)).toBe('No examples');
  expect(exampleLabel(1)).toBe('1 example');
  expect(exampleLabel(3)).toBe('3 examples');
 });
});
