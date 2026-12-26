"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { MediaSrcResolver, ReferenceSource } from "./types";
import { MediaSessionProvider, useMediaSession } from "./media-session";

const emptySources: ReferenceSource[] = [];
const ReferenceContext = createContext<ReferenceSource[]>(emptySources);

/** Configure reference search, chip rendering and navigation once for an app or project. */
export function EditorProvider({ sources = emptySources, resolveMediaSrc, children }: {
  /** Sources that find and resolve mentions and linked records. */
  sources?: ReferenceSource[];
  /** Turns a stored media path into a URL the browser can load, such as a signed one. */
  resolveMediaSrc?: MediaSrcResolver;
  /** The editors that share these sources. */
  children: ReactNode }) {
  const resolved = useReferenceSources(sources);
  const media = useMediaSession(resolveMediaSrc);
  return <ReferenceContext.Provider value={resolved}><MediaSessionProvider value={media}>{children}</MediaSessionProvider></ReferenceContext.Provider>;
}

/** Resolve project defaults and per-editor overrides without changing the editor schema. */
export function useReferenceSources(sources?: ReferenceSource[]): ReferenceSource[] {
  const inherited = useContext(ReferenceContext);
  return useMemo(() => {
    if (!sources?.length) return inherited;
    const merged = new Map(inherited.map((source) => [source.id, source]));
    for (const source of sources) merged.set(source.id, source);
    return [...merged.values()];
  }, [inherited, sources]);
}
