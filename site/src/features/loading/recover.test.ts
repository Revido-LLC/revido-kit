// @vitest-environment jsdom
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {reloadIfOutdated} from './recover';

const missing = new Error('Failed to load chunk /_next/static/chunks/0a1b.js from module 12');
const reload = vi.fn();
const answer = (reply: () => Promise<Response>) => {
  const fetch = vi.fn(reply);
  vi.stubGlobal('fetch', fetch);
  return fetch;
};
beforeEach(() => {
  sessionStorage.clear();
  reload.mockClear();
  vi.stubGlobal('location', {reload});
});
afterEach(() => vi.unstubAllGlobals());

it('loads the page again when its code is gone, and only once', async () => {
  const fetch = answer(async () => new Response(null, {status: 404}));
  expect(await reloadIfOutdated(missing)).toBe(true);
  expect(fetch).toHaveBeenCalledWith('/_next/static/chunks/0a1b.js', expect.anything());
  expect(await reloadIfOutdated(missing)).toBe(false);
  expect(reload).toHaveBeenCalledOnce();
});

it('keeps the page without a connection, when the code is there, and after any other error', async () => {
  answer(() => Promise.reject(new TypeError('Failed to fetch')));
  expect(await reloadIfOutdated(missing)).toBe(false);
  answer(async () => new Response(null, {status: 200}));
  expect(await reloadIfOutdated(missing)).toBe(false);
  expect(await reloadIfOutdated(new Error('Cannot read properties of undefined'))).toBe(false);
  expect(reload).not.toHaveBeenCalled();
});
