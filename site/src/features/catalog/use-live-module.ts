'use client';
import {startTransition, useEffect, useState, type ReactNode} from 'react';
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

/** Null while the component's examples load. A part without live examples of its own borrows its parent's. */
export function useLiveModule(slug: string, parentSlug?: string): LiveModule | null {
  const [live, setLive] = useState<LiveModule | null>(null);
  useEffect(() => {
    let active = true;
    setLive(null);
    loadPreview(slug)
      .then(module => parentSlug && !module?.examples.length ? loadPreview(parentSlug) : module)
      .then(module => {
        if (!active) return;
        const meta = module?.meta as unknown as Omit<LiveModule, 'examples'> | undefined;
        // In steps, so the page answers while it draws a stage and every example.
        startTransition(() => setLive({examples: [...(module?.examples ?? [])], preview: meta?.preview, playground: meta?.playground, playgroundCode: meta?.playgroundCode}));
      })
      .catch(() => { if (active) setLive({examples: []}); });
    return () => { active = false; };
  }, [slug, parentSlug]);
  return live;
}
