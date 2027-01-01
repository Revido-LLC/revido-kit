// @vitest-environment jsdom
import {createElement, useState, type ComponentType} from 'react';
import {act, cleanup, fireEvent, waitFor} from '@testing-library/react';
import {hydrateRoot, type Root} from 'react-dom/client';
import {renderToString} from 'react-dom/server';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {nearPart, Turn} from './near-part';

function Counter() {
  const [count, setCount] = useState(0);
  return createElement('div', null,
    createElement('button', {type: 'button', onClick: () => setCount(now => now + 1)}, `Pressed ${count}`),
    createElement('input', {'aria-label': 'Name'}));
}

let root: Root | undefined;
beforeEach(() => {
  // Nothing is near and the page is never at rest, so only a person can ask for the code.
  vi.stubGlobal('IntersectionObserver', class {observe() {} disconnect() {}});
  vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading');
});
afterEach(() => {
  act(() => root?.unmount());
  document.body.replaceChildren();
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** As on the home page: many pieces, each with a turn of its own. */
const InTurns = () => createElement('section', null, createElement(Turn, {name: 'counter', children: createElement(Counter)}));

async function serverDrawn(Part: ComponentType = Counter) {
  let arrive: (part: ComponentType) => void = () => undefined;
  const load = vi.fn(() => new Promise<ComponentType>(resolve => {arrive = resolve;}));
  const Drawn = nearPart(load, () => Part);
  const InBrowser = nearPart(load, () => null);
  const box = document.createElement('div');
  document.body.append(box);
  box.innerHTML = renderToString(createElement(Drawn));
  await act(async () => {root = hydrateRoot(box, createElement(InBrowser));});
  return {box, load, arrive: () => act(async () => arrive(Part))};
}

it('keeps what the server drew and asks for no code while nobody is near', async () => {
  const {box, load} = await serverDrawn();
  expect(box.querySelector('button')!.textContent).toBe('Pressed 0');
  expect(load).not.toHaveBeenCalled();
});

it('does a press that came before the code', async () => {
  const {box, load, arrive} = await serverDrawn();
  fireEvent.click(box.querySelector('button')!);
  expect(load).toHaveBeenCalledOnce();
  expect(box.querySelector('button')!.textContent).toBe('Pressed 0');
  await arrive();
  await waitFor(() => expect(box.querySelector('button')!.textContent).toBe('Pressed 1'));
});

it('does it also in a piece that waits for its turn', async () => {
  // The browser is too busy to give anybody a turn.
  vi.stubGlobal('requestIdleCallback', () => 1);
  vi.stubGlobal('cancelIdleCallback', () => undefined);
  const {box, arrive} = await serverDrawn(InTurns);
  fireEvent.click(box.querySelector('button')!);
  await arrive();
  await waitFor(() => expect(box.querySelector('button')!.textContent).toBe('Pressed 1'));
});

it('leaves the focus where it was when the live part takes over', async () => {
  const {box, arrive} = await serverDrawn();
  const drawn = box.querySelector('input')!;
  act(() => drawn.focus());
  await arrive();
  await waitFor(() => expect(box.querySelector('input')).not.toBe(drawn));
  expect(document.activeElement).toBe(box.querySelector('input'));
});
