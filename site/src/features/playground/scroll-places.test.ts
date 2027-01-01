import {expect, it} from 'vitest';
import {scroll, settle, startPlaces} from './scroll-places';
import type {ScrollMessage} from './stage-protocol';

const [first, second] = [{}, {}];
const to = (top: number, more: Partial<ScrollMessage> = {}): ScrollMessage => ({kit: 'scroll', place: 'log', left: 0, top, ...more});

it('lets a frame find its own place in several steps', () => {
  const places = startPlaces();
  settle(places, 'inbox');
  expect(scroll(places, first, to(100, {initial: true}))).toBeUndefined();
  expect(scroll(places, first, to(400, {initial: true}))).toBeUndefined();
  expect(settle(places, 'inbox')).toEqual([to(400, {initial: true})]);
});

it('sends a side that comes later to where the other one is', () => {
  const places = startPlaces();
  settle(places, 'inbox');
  scroll(places, first, to(250));
  expect(scroll(places, second, to(900, {initial: true}))).toEqual(to(250));
  expect(scroll(places, second, to(300))).toBeUndefined();
  expect(scroll(places, first, to(900, {initial: true}))).toEqual(to(300));
});

it('forgets the places of other content', () => {
  const places = startPlaces();
  settle(places, 'inbox');
  scroll(places, first, to(250));
  expect(settle(places, 'finance')).toEqual([]);
  expect(scroll(places, second, to(10, {initial: true}))).toBeUndefined();
});
