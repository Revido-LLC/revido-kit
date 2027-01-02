'use client';

import {createElement, lazy, Suspense, useCallback, useEffect, useRef, useState, type ComponentType} from 'react';
import {atRest} from './at-rest';
import {clearNotLoaded, tellNotLoaded} from './load-notice';
import {reloadIfOutdated} from './recover';

export interface LaterPart<Props> {
  /** Runs `then` once the code is there. Without it the page says so, or does `otherwise`. */
  open: (then: () => void, otherwise?: () => void) => void;
  prepare: () => void;
  render: (props: Props) => React.ReactNode;
}

/**
 * A dialog, sheet or panel whose code is not in the page: it arrives when the page is at rest, or at the press when
 * somebody is faster. `open` runs once the code is there, so the part appears complete or not at all.
 *
 * A part that few people open waits for `prepare` instead: call it when the way to the part comes into sight.
 */
export function laterPart<Props extends object>(load: () => Promise<ComponentType<Props>>, {isRare = false}: {isRare?: boolean} = {}) {
  let loading: Promise<{default: ComponentType<Props>}> | undefined;
  // A failed load is forgotten, so the next press tries again.
  const get = () => loading ??= load().then(part => ({default: part}), error => {loading = undefined; throw error;});
  const Part = lazy(get) as unknown as ComponentType<Props>;

  const prepare = () => void get().catch(() => undefined);

  return function useLaterPart(): LaterPart<Props> {
    const [isHere, setHere] = useState(false);
    const isMounted = useRef(true);
    useEffect(() => {
      isMounted.current = true;
      const stop = isRare ? undefined : atRest(prepare);
      return () => {isMounted.current = false; stop?.();};
    }, []);
    const open = useCallback((then: () => void, otherwise?: () => void) => {
      const attempt = () => void get().then(() => {
        // The press it was for is gone with its page, so the message is too.
        if (!isMounted.current) return clearNotLoaded(get);
        clearNotLoaded();
        setHere(true);
        then();
      }, async error => {
        if (!isMounted.current || await reloadIfOutdated(error) || !isMounted.current) return clearNotLoaded(get);
        if (otherwise) otherwise();
        else tellNotLoaded(get, attempt);
      });
      attempt();
    }, []);
    return {open, prepare, render: props => isHere ? <Suspense fallback={null}>{createElement(Part, props)}</Suspense> : null};
  };
}
