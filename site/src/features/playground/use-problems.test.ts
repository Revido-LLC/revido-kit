// @vitest-environment jsdom
import {cleanup, renderHook, waitFor} from '@testing-library/react';
import {afterEach, expect, it} from 'vitest';
import type {Look} from './model';
import {useProblems} from './use-problems';

afterEach(cleanup);
const NONE = [] as const;
const PALE: Look = {'colors.error': '#FFE1E1'};

it('does not call a theme readable before it has looked at it', async () => {
  const {result, rerender} = renderHook(({look}: {look: Look}) => useProblems(look, NONE), {initialProps: {look: {}}});
  expect(result.current).toEqual([]);
  rerender({look: PALE});
  expect(result.current).toBeNull();
  await waitFor(() => expect(result.current?.length).toBeGreaterThan(0), {timeout: 4000});
  // Somebody who repairs it keeps the list until the new answer is there.
  rerender({look: {...PALE, 'radius.card': 4}});
  expect(result.current!.length).toBeGreaterThan(0);
});
