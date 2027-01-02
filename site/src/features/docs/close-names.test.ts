import {expect, it} from 'vitest';
import {closeNames} from './close-names';

const entries = ['button', 'button-group', 'badge', 'date-picker', 'docs'].map(slug => ({slug}));
const slugs = (path: string) => closeNames(path, entries).map(({slug}) => slug);

it('finds what a mistyped address meant', () => {
  expect(slugs('/components/buton')).toEqual(['button']);
  expect(slugs('/components/DatePicker.md')).toEqual(['date-picker']);
  expect(slugs('/components/datepiker/')).toEqual(['date-picker']);
});

it('says nothing when no name is close', () => {
  expect(slugs('/pricing')).toEqual([]);
  expect(slugs('/')).toEqual([]);
  expect(slugs('/ab')).toEqual([]);
});
