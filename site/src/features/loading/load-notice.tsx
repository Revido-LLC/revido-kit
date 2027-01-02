'use client';

import {useEffect, useRef, useSyncExternalStore, type RefObject} from 'react';
import {Button} from '@revido/kit';
import {usePathname} from 'next/navigation';
import {useGivesFocusTo} from './keep-place';

interface Problem {/** What did not load. */ of: object; retry: () => void; isTrying: boolean}
let problem: Problem | null = null;
const listeners = new Set<() => void>();
function set(next: Problem | null) {
  problem = next;
  for (const listener of listeners) listener();
}
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** For a press that could not do anything, because the code behind it did not load. */
export const tellNotLoaded = (of: object, retry: () => void) => set({of, retry, isTrying: false});
/** With `of`, only the message about that one goes. */
export const clearNotLoaded = (of?: object) => {if (problem && (!of || problem.of === of)) set(null);};

/** One place for the whole site, always in the page, so that screen readers hear a new message. */
export function LoadNotice() {
  const shown = useSyncExternalStore(subscribe, () => problem, () => null);
  const pathname = usePathname();
  useEffect(() => () => clearNotLoaded(), [pathname]);
  const box = useRef<HTMLDivElement>(null);
  /** Where somebody was before they came here to press a button. */
  const from = useRef<Element | null>(null);
  return <div ref={box} role="status" className="load-notice" data-open={shown ? '' : undefined} onFocus={({currentTarget, relatedTarget}) => {if (!currentTarget.contains(relatedTarget)) from.current = relatedTarget;}}>
    {shown && <Message {...shown} box={box} from={from} />}
  </div>;
}

function Message({of, retry, isTrying, box, from}: Problem & {box: RefObject<HTMLElement | null>; from: RefObject<Element | null>}) {
  useGivesFocusTo(box, () => [from.current, document.getElementById('main-content')]);
  return <>
    <p>{isTrying ? 'Loading again…' : 'This could not be loaded. Check your connection and try again.'}</p>
    <Button variant="outline" pending={isTrying} onPress={() => {set({of, retry, isTrying: true}); retry();}}>Try again</Button>
    <Button variant="ghost" onPress={() => clearNotLoaded()}>Close</Button>
  </>;
}
