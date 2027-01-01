'use client';

import {useEffect, useSyncExternalStore} from 'react';
import {Button} from '@revido/kit';
import {usePathname} from 'next/navigation';

let again: (() => void) | null = null;
const listeners = new Set<() => void>();
function set(next: (() => void) | null) {
  again = next;
  for (const listener of listeners) listener();
}
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** For a press that could not do anything, because the code behind it did not load. */
export const tellNotLoaded = (retry: () => void) => set(retry);
export const clearNotLoaded = () => set(null);

/** One place for the whole site, always in the page, so that screen readers hear a new message. */
export function LoadNotice() {
  const retry = useSyncExternalStore(subscribe, () => again, () => null);
  const pathname = usePathname();
  useEffect(() => clearNotLoaded, [pathname]);
  return <div role="status" className="load-notice" data-open={retry ? '' : undefined}>{retry && <>
    <p>This could not be loaded. Check your connection and try again.</p>
    <Button variant="outline" onPress={() => {clearNotLoaded(); retry();}}>Try again</Button>
    <Button variant="ghost" onPress={clearNotLoaded}>Close</Button>
  </>}</div>;
}
