import {describe,expect,it} from 'vitest';
import {categoryLabel} from './browse';

describe('categoryLabel',()=>{
 it('turns registry categories into sentence-case labels',()=>{
  expect(categoryLabel('data-display')).toBe('Data display');
  expect(categoryLabel('actions')).toBe('Actions');
  expect(categoryLabel('foo-bar')).toBe('Foo bar');
 });
});
