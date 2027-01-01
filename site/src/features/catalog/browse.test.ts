import {describe,expect,it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {categoryLabel,toBrowseComponents} from './browse';

const all=toBrowseComponents(registry.components);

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
