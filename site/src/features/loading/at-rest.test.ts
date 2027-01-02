import {expect, it} from 'vitest';
import {canLoadAhead} from './at-rest';

it('loads ahead on a good line, and on one it knows nothing about', () => {
  expect(canLoadAhead({effectiveType: '4g'})).toBe(true);
  expect(canLoadAhead({})).toBe(true);
  expect(canLoadAhead(undefined)).toBe(true);
});

it('loads only what people ask for when they save data or wait long for it', () => {
  expect(canLoadAhead({effectiveType: '4g', saveData: true})).toBe(false);
  for (const effectiveType of ['slow-2g', '2g', '3g']) expect(canLoadAhead({effectiveType})).toBe(false);
});
