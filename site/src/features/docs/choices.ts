'use client';

import {useSyncExternalStore} from 'react';
import {isManager, type Manager} from './commands';

/** A choice that holds for the whole page. With a key, the browser remembers it for the next visit. */
function createChoice<T extends string>(initial: T, saved?: {key: string; isValid: (value: unknown) => value is T}) {
  let value = initial;
  const listeners = new Set<() => void>();
  const change = (next: T) => {
    if (next === value) return;
    value = next;
    listeners.forEach(listener => listener());
  };
  const load = () => {
    if (!saved) return;
    try {
      const found = localStorage.getItem(saved.key);
      if (saved.isValid(found)) change(found);
    } catch { /* The page works without storage. */ }
  };
  const subscribe = (listener: () => void) => {
    if (!listeners.size) addEventListener('storage', load);
    listeners.add(listener);
    load();
    return () => {
      listeners.delete(listener);
      if (!listeners.size) removeEventListener('storage', load);
    };
  };
  const set = (next: T) => {
    try {
      if (saved) localStorage.setItem(saved.key, next);
    } catch { /* The choice then lasts until the page closes. */ }
    change(next);
  };
  return () => [useSyncExternalStore(subscribe, () => value, () => initial), set] as const;
}

export const useManager = createChoice<Manager>('npm', {key: 'revido-kit-package-manager', isValid: isManager});

export const FIRST_BRAND = '#0F766E';
/** The color somebody tries out. Every picture on the page below it follows. */
export const useBrand = createChoice<string>(FIRST_BRAND);
