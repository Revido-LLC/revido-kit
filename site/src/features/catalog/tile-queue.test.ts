// @vitest-environment jsdom
import {afterEach, expect, it, vi} from 'vitest';
import {waitForTurn} from './tile-queue';

const leaves: (() => void)[] = [];
afterEach(() => {
  for (const leave of leaves.splice(0)) leave();
  vi.restoreAllMocks();
});
const wait = (element: Element, draw = vi.fn(async () => undefined)) => {
  leaves.push(waitForTurn(element, {load: async () => null, draw, fail: vi.fn()}));
  return draw;
};

it('stops listening once every tile is drawn, and starts again for a new one', async () => {
  const [add, remove] = [vi.spyOn(window, 'addEventListener'), vi.spyOn(window, 'removeEventListener')];
  const element = document.createElement('div');
  const draw = wait(element);
  await vi.waitFor(() => expect(draw).toHaveBeenCalledOnce());
  const names = () => remove.mock.calls.map(([name]) => name);
  await vi.waitFor(() => expect(names()).toEqual(expect.arrayContaining(['scroll', 'resize', 'pointermove', 'touchstart', 'keydown'])));
  const before = add.mock.calls.length;
  const again = wait(element);
  expect(add.mock.calls.length).toBeGreaterThan(before);
  await vi.waitFor(() => expect(again).toHaveBeenCalledOnce());
});
