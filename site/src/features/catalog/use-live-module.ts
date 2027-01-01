'use client';
import {startTransition, useCallback, useEffect, useState, type ReactNode} from 'react';
import {reloadIfOutdated} from '../loading/recover';
import {loadPreview} from '../examples/load-preview';
import type {LiveExample} from './pair-examples';

export type ControlValue = string | number | boolean;
export type ControlValues = Record<string, ControlValue>;

/** The pieces of a compiled examples module that a component page renders. */
export interface LiveModule {
  examples: LiveExample[];
  preview?: () => ReactNode;
  playground?: (values: ControlValues, setValues: (patch: ControlValues) => void) => ReactNode;
  playgroundCode?: (values: ControlValues) => string;
}

interface Loading {
  /** Null while the component's examples load, and when they did not. */
  live: LiveModule | null;
  hasFailed: boolean;
  retry: () => void;
}

/** A part without live examples of its own borrows its parent's. */
export function useLiveModule(slug: string, parentSlug?: string): Loading {
  const [live, setLive] = useState<LiveModule | null>(null);
  const [hasFailed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setLive(null);
    setFailed(false);
    loadPreview(slug)
      .then(module => parentSlug && !module?.examples.length ? loadPreview(parentSlug) : module)
      .then(module => {
        if (!active) return;
        const meta = module?.meta as unknown as Omit<LiveModule, 'examples'> | undefined;
        // In steps, so the page answers while it draws a stage and every example.
        startTransition(() => setLive({examples: [...(module?.examples ?? [])], preview: meta?.preview, playground: meta?.playground, playgroundCode: meta?.playgroundCode}));
      })
      .catch((error: unknown) => {
        if (!active) return;
        setFailed(true);
        void reloadIfOutdated(error);
      });
    return () => { active = false; };
  }, [slug, parentSlug, attempt]);
  const retry = useCallback(() => setAttempt(count => count + 1), []);
  return {live, hasFailed, retry};
}
