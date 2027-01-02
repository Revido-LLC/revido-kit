// @vitest-environment jsdom
import {createElement} from 'react';
import {act, cleanup, render} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import {ComponentThumbnail} from './component-thumbnail';
import type {WaitingTile} from './tile-queue';

const queue = vi.hoisted(() => ({tiles: [] as WaitingTile[]}));
vi.mock('./tile-queue', () => ({waitForTurn: (_: Element, tile: WaitingTile) => {queue.tiles.push(tile); return () => undefined;}}));
afterEach(cleanup);

it('tells the queue about every picture, also when a drawn tile gets another one', async () => {
  const {rerender} = render(createElement(ComponentThumbnail, {slug: 'button'}));
  const draw = async () => {
    let drawn: Promise<void> | undefined;
    await act(async () => {drawn = queue.tiles.at(-1)!.draw(null);});
    await Promise.race([drawn, new Promise((_, fail) => setTimeout(() => fail(new Error('the queue waits for good')), 500))]);
  };
  await draw();
  rerender(createElement(ComponentThumbnail, {slug: 'badge'}));
  expect(queue.tiles).toHaveLength(2);
  await draw();
});
