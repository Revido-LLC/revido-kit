import {expect, it} from 'vitest';
import {levelsUnder} from './use-heading-levels';

it('puts the headings of an example below its own heading, without a gap', () => {
  expect(levelsUnder(3, [2, 2, 2])).toEqual([4, 4, 4]);
  expect(levelsUnder(3, [1, 2, 4, 2])).toEqual([4, 5, 6, 5]);
  expect(levelsUnder(2, [3, 2, 3])).toEqual([3, 3, 4]);
});

it('knows no level after six', () => {
  expect(levelsUnder(3, [1, 2, 3, 4, 5])).toEqual([4, 5, 6, 6, 6]);
});
