// @vitest-environment jsdom
import {createElement, startTransition, type ComponentType} from 'react';
import {act, cleanup, fireEvent, render} from '@testing-library/react';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {LiveExample} from '../catalog/live-example';
import {lazyPart} from './lazy-part';
import {LoadBoundary} from './load-boundary';
import {nearPart} from './near-part';

vi.mock('next/navigation', () => ({usePathname: () => '/'}));
beforeEach(() => {vi.stubGlobal('IntersectionObserver', class {observe() {} disconnect() {}});});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const Part = () => createElement('p', null, 'The part');
function loads() {
  const all: {arrive: () => void; fail: () => void}[] = [];
  const load = () => new Promise<ComponentType>((resolve, reject) => {all.push({arrive: () => resolve(Part), fail: () => reject(new Error('Failed to load'))});});
  return {load, last: (what: 'arrive' | 'fail') => act(async () => all.at(-1)![what]())};
}
const again = (box: Element) => [...box.querySelectorAll('button')].find(button => button.textContent === 'Try again')!;

/** The same for every message that stands in place of a part. `place` keeps the focus when the button is gone. */
async function failsTwiceThenComes(box: Element, place: () => Element | null, last: (what: 'arrive' | 'fail') => Promise<void>) {
  const status = box.querySelector('[role=status]')!;
  expect(status, 'stands there before there is something to say').not.toBeNull();
  await last('fail');
  expect(box.querySelector('[role=status]')).toBe(status);
  expect(status.textContent).toContain('could not be loaded');
  const button = again(box);
  act(() => button.focus());
  await act(async () => {fireEvent.click(button);});
  expect(document.activeElement).toBe(button);
  expect(status.textContent).toContain('Loading again');
  await last('fail');
  expect(document.activeElement).toBe(button);
  expect(status.textContent).toContain('could not be loaded');
  await act(async () => {fireEvent.click(button);});
  await last('arrive');
  expect(box.textContent).toContain('The part');
  expect(box.textContent).not.toContain('Try again');
  expect(document.activeElement).toBe(place());
}

it('a part in a boundary keeps the focus at its place', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const {load, last} = loads();
  const Lazy = lazyPart(load);
  const page = (isShown: boolean) => createElement('div', {id: 'place'}, createElement(LoadBoundary, null, isShown ? createElement(Lazy) : null));
  const {container, rerender} = render(page(false));
  await act(async () => startTransition(() => rerender(page(true))));
  await failsTwiceThenComes(container, () => container.querySelector('#place'), last);
});

it('a part after a click on a link keeps the focus at its place, and says it in one place', async () => {
  const {load, last} = loads();
  const Near = nearPart(load, () => null);
  const {container} = render(createElement(Near, {className: 'room'}));
  await failsTwiceThenComes(container, () => container.querySelector('.room'), last);
});

it('a live example keeps the focus on its stage', async () => {
  const page = (state: 'loading' | 'failed' | 'here') => createElement(LiveExample, {label: 'Badge preview', under: 3, loading: state === 'loading', onRetry: state === 'failed' ? () => rerender(page('loading')) : undefined, render: state === 'here' ? () => createElement(Part) : undefined});
  const {container, rerender} = render(page('loading'));
  const last = async (what: 'arrive' | 'fail') => act(async () => rerender(page(what === 'fail' ? 'failed' : 'here')));
  await failsTwiceThenComes(container, () => container.querySelector('.example-canvas'), last);
});
