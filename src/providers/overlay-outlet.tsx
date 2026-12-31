"use client";

import { createContext, Fragment, useCallback, useContext, useState, type ReactNode } from "react";

/** Shows an overlay a hook opened, until it is taken away again. */
export interface OverlayOutlet {
  show: (key: string, overlay: ReactNode) => void;
  hide: (key: string) => void;
}

const OverlayOutletContext = createContext<OverlayOutlet | null>(null);

/** The place for overlays that are opened from code, such as `useConfirm`. KitProvider has one. @internal */
export function OverlayOutletProvider({ children }: { children: ReactNode }) {
  const [overlays, setOverlays] = useState<ReadonlyMap<string, ReactNode>>(new Map());
  const show = useCallback((key: string, overlay: ReactNode) => setOverlays((current) => new Map(current).set(key, overlay)), []);
  const hide = useCallback((key: string) => setOverlays((current) => {
    const rest = new Map(current);
    rest.delete(key);
    return rest;
  }), []);
  const [outlet] = useState<OverlayOutlet>(() => ({ show, hide }));
  return (
    <OverlayOutletContext.Provider value={outlet}>
      {children}
      {[...overlays].map(([key, overlay]) => <Fragment key={key}>{overlay}</Fragment>)}
    </OverlayOutletContext.Provider>
  );
}

/** @internal */
export function useOverlayOutlet(consumer: string): OverlayOutlet {
  const outlet = useContext(OverlayOutletContext);
  if (!outlet) throw new Error(`${consumer} needs a KitProvider around the app`);
  return outlet;
}
