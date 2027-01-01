// @vitest-environment jsdom
import {createElement, useEffect, useState, type ChangeEvent, type ComponentType} from 'react';
import {act, cleanup, fireEvent, waitFor} from '@testing-library/react';
import {hydrateRoot, type Root} from 'react-dom/client';
import {renderToString} from 'react-dom/server';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {clearNotLoaded, LoadNotice} from './load-notice';
import {nearPart, Turn} from './near-part';

function Counter() {
  const [count, setCount] = useState(0);
  const [name, setName] = useState('');
  const [isOn, setOn] = useState(false);
  return createElement('div', null,
    createElement('button', {type: 'button', onClick: () => setCount(now => now + 1)}, `Pressed ${count}`),
    createElement('input', {'aria-label': 'Name', value: name, onChange: (event: ChangeEvent<HTMLInputElement>) => setName(event.target.value)}),
    createElement('output', null, name),
    createElement('label', null, createElement('input', {type: 'checkbox', checked: isOn, onChange: () => setOn(now => !now)}), 'On'));
}

vi.mock('next/navigation', () => ({usePathname: () => '/'}));

let root: Root | undefined;
beforeEach(() => {
  // Nothing is near and the page is never at rest, so only a person can ask for the code.
  vi.stubGlobal('IntersectionObserver', class {observe() {} disconnect() {}});
  vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading');
});
afterEach(() => {
  act(() => {root?.unmount(); clearNotLoaded();});
  vi.useRealTimers();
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

it('does every press, also when there were more than one', async () => {
  const {box, arrive} = await serverDrawn();
  for (let press = 0; press < 3; press += 1) fireEvent.click(box.querySelector('button')!);
  await arrive();
  await waitFor(() => expect(box.querySelector('button')!.textContent).toBe('Pressed 3'));
});

it('keeps what somebody typed before the code', async () => {
  const {box, arrive} = await serverDrawn();
  const drawn = box.querySelector('input')!;
  for (const value of ['N', 'No', 'Nora']) fireEvent.input(drawn, {target: {value}});
  await arrive();
  await waitFor(() => expect(box.querySelector('output')!.textContent).toBe('Nora'));
  expect(box.querySelector('input')!.value).toBe('Nora');
});

it('turns a box with a label on once', async () => {
  const {box, arrive} = await serverDrawn();
  act(() => box.querySelector('label')!.click());
  await arrive();
  await waitFor(() => expect(box.querySelector<HTMLInputElement>('[type=checkbox]')!.checked).toBe(true));
  await act(() => new Promise(resolve => setTimeout(resolve, 20)));
  expect(box.querySelector<HTMLInputElement>('[type=checkbox]')!.checked).toBe(true);
});

it('finishes a press that began on what the server drew', async () => {
  const {box, arrive} = await serverDrawn();
  fireEvent.pointerDown(box.querySelector('button')!);
  act(() => box.querySelector('input')!.focus());
  await arrive();
  document.elementFromPoint = () => box.querySelector('button');
  fireEvent.pointerUp(window);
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

it('moves the focus in the same moment, so no key press falls in between', async () => {
  const {box, arrive} = await serverDrawn();
  act(() => box.querySelector('input')!.focus());
  const lost: Element[] = [];
  const observer = new MutationObserver(() => {if (document.activeElement === document.body) lost.push(document.body);});
  observer.observe(box, {childList: true, subtree: true});
  await arrive();
  await waitFor(() => expect(document.activeElement).toBe(box.querySelector('input')));
  observer.disconnect();
  expect(lost).toEqual([]);
});

/** As a table that measures its room first: in the browser its controls come a moment later than the part. */
function Late() {
  const [isHere, setHere] = useState(typeof document === 'undefined' || isDrawing);
  useEffect(() => {const timer = setTimeout(() => setHere(true), 60); return () => clearTimeout(timer);}, []);
  return createElement('div', null, createElement('button', {type: 'button'}, 'Another'), isHere ? createElement(Counter) : null);
}
let isDrawing = false;

it('waits for a control that the live part draws a moment later', async () => {
  isDrawing = true;
  const drawn = serverDrawn(Late);
  isDrawing = false;
  const {box, arrive} = await drawn;
  const button = box.querySelectorAll('button')[1]!;
  act(() => button.focus());
  fireEvent.click(button);
  await arrive();
  await waitFor(() => expect(box.querySelectorAll('button')[1]?.textContent).toBe('Pressed 1'));
  expect(document.activeElement).toBe(box.querySelectorAll('button')[1]);
});

it('does not call somebody back who went on meanwhile', async () => {
  isDrawing = true;
  const drawn = serverDrawn(Late);
  isDrawing = false;
  const {box, arrive} = await drawn;
  const elsewhere = document.body.appendChild(document.createElement('button'));
  act(() => box.querySelectorAll('button')[1]!.focus());
  await arrive();
  elsewhere.focus();
  await waitFor(() => expect(box.querySelectorAll('button')[1]).toBeDefined());
  await act(() => new Promise(resolve => setTimeout(resolve, 60)));
  expect(document.activeElement).toBe(elsewhere);
});

/** A list as in the gallery of files: every row has a button with the same words. */
function Files() {
  const [files, setFiles] = useState(['a', 'b', 'c']);
  return createElement('ul', null, files.map(file => createElement('li', {key: file, 'data-file': file}, createElement('button', {type: 'button', onClick: () => setFiles(now => now.filter(each => each !== file))}, 'Remove'))));
}
const filesIn = (box: Element) => [...box.querySelectorAll<HTMLElement>('[data-file]')].map(element => element.dataset.file);
const settle = () => act(() => new Promise(resolve => setTimeout(resolve, 60)));

it.each([['alone', Files], ['in a piece with its own turn', () => createElement(Turn, {name: 'files', children: createElement(Files)})]])('removes one file after two impatient presses on its button, %s', async (_, Part) => {
  const {box, arrive} = await serverDrawn(Part);
  const remove = box.querySelector('button')!;
  fireEvent.click(remove);
  fireEvent.click(remove);
  await arrive();
  await waitFor(() => expect(filesIn(box)).not.toContain('a'));
  await settle();
  expect(filesIn(box)).toEqual(['b', 'c']);
});

it('does every press in a piece with its own turn', async () => {
  const {box, arrive} = await serverDrawn(InTurns);
  for (let press = 0; press < 3; press += 1) fireEvent.click(box.querySelector('button')!);
  await arrive();
  await waitFor(() => expect(box.querySelector('button')!.textContent).toBe('Pressed 3'));
});

it('leaves a press out when the live part has other controls with that name', async () => {
  const {box, arrive} = await serverDrawn(Files);
  box.querySelector('li')!.remove();
  fireEvent.click(box.querySelector('button')!);
  await arrive();
  await waitFor(() => expect(filesIn(box)).toHaveLength(3));
  await settle();
  expect(filesIn(box)).toEqual(['a', 'b', 'c']);
});

it('forgets a press that is too old, and presses beyond a few', async () => {
  const clock = vi.spyOn(performance, 'now').mockReturnValue(1000);
  const {box, arrive} = await serverDrawn();
  fireEvent.click(box.querySelector('button')!);
  clock.mockReturnValue(12_000);
  for (let press = 0; press < 20; press += 1) fireEvent.click(box.querySelector('button')!);
  await arrive();
  await waitFor(() => expect(box.querySelector('button')!.textContent).toBe('Pressed 9'));
  await settle();
  expect(box.querySelector('button')!.textContent).toBe('Pressed 9');
});

it('says when the code does not come, and works after another try', async () => {
  let isBroken = true;
  const load = vi.fn(() => isBroken ? Promise.reject(new Error('Failed to load')) : Promise.resolve(Counter as ComponentType));
  const Drawn = nearPart(load, () => Counter);
  const InBrowser = nearPart(load, () => null);
  const box = document.createElement('div');
  document.body.append(box);
  const page = (Part: ComponentType) => createElement('div', null, createElement(Part), createElement(LoadNotice));
  box.innerHTML = renderToString(page(Drawn));
  await act(async () => {root = hydrateRoot(box, page(InBrowser));});
  await act(async () => {fireEvent.click(box.querySelector('button')!);});
  await waitFor(() => expect(box.querySelector('.load-notice')!.textContent).toContain('could not be loaded'));
  isBroken = false;
  const again = [...box.querySelectorAll('button')].find(button => button.textContent === 'Try again')!;
  await act(async () => {fireEvent.click(again);});
  await waitFor(() => expect(box.querySelector('button')!.textContent).toBe('Pressed 1'));
  expect(box.querySelector('.load-notice')!.textContent).toBe('');
});
