"use client";

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useMediaQuery } from "../../lib/use-media-query";

/** What a page tells the bar: its title, item count and an optional accessory. */
export interface PageRegistration {
  id: string;
  /** Visible title of the page title; provide it when the item needs a named heading. */
  title: string;
  /** Numeric total shown by page title; provide it when users need the size of the associated set. */
  count?: number;
  /** Content beside the title in page title; use it for a status or compact supporting control. */
  accessory?: ReactNode;
  /** Keep title and accessory on one row, including in compact page bars. @default "below" */
  accessoryPlacement?: "below" | "inline";
  /** Replaces the route-derived ancestors in the bar (real names instead of ids or slugs). */
  ancestors?: Array<{ label: string; href?: string }>;
  /** The page's data is still loading: the bar shows a title skeleton instead of the title, count and accessory. */
  isLoading?: boolean;
}

interface PageContextValue {
  registrations: PageRegistration[];
  actionsSlot: HTMLDivElement | null;
  setActionsSlot: (element: HTMLDivElement | null) => void;
  /** Next to the title, below md (no sidebar): the compact primary (+) and the ⋯ menu. */
  titleActionsSlot: HTMLDivElement | null;
  setTitleActionsSlot: (element: HTMLDivElement | null) => void;
  register: (entry: PageRegistration) => void;
  update: (entry: PageRegistration) => void;
  unregister: (id: string) => void;
}

const PageContext = createContext<PageContextValue | null>(null);

const sameTrail = (a: PageRegistration["ancestors"], b: PageRegistration["ancestors"]) =>
  a === b || (!!a && !!b && a.length === b.length && a.every((item, i) => item.label === b[i]!.label && item.href === b[i]!.href));

/** Labelled page actions in the bar from this width (Tailwind `md` — where the sidebar shows). */
const DESKTOP_BAR = "(min-width: 768px)";

const noopSubscribe = () => () => {};

/** True from `md` up (false on the server and before hydration). */
export function useIsDesktopBar() {
  return useMediaQuery(DESKTOP_BAR);
}

/** False on the server and during hydration, true afterwards. */
export function useMounted() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/**
 * Connects `PageHeader`s to the `PageBar`: the innermost (last mounted) page
 * header owns the title, count and actions; unmounting restores the previous
 * one (a layout's header under a page's header). Wrap the app shell once.
 */
export function PageProvider({ children }: {
  /** Content rendered inside the page provider; provide it when composing its body or slots. */
  children: ReactNode }) {
  const [registrations, setRegistrations] = useState<PageRegistration[]>([]);
  const [actionsSlot, setActionsSlot] = useState<HTMLDivElement | null>(null);
  const [titleActionsSlot, setTitleActionsSlot] = useState<HTMLDivElement | null>(null);

  const register = useCallback((entry: PageRegistration) => {
    setRegistrations((current) => [...current.filter(({ id }) => id !== entry.id), entry]);
  }, []);
  const update = useCallback((entry: PageRegistration) => {
    setRegistrations((current) => {
      const existing = current.find(({ id }) => id === entry.id);
      if (
        !existing ||
        (existing.title === entry.title &&
          existing.count === entry.count &&
          existing.accessory === entry.accessory &&
          existing.accessoryPlacement === entry.accessoryPlacement &&
          existing.isLoading === entry.isLoading &&
          sameTrail(existing.ancestors, entry.ancestors))
      ) {
        return current;
      }
      return current.map((item) => (item.id === entry.id ? entry : item));
    });
  }, []);
  const unregister = useCallback((id: string) => {
    setRegistrations((current) => current.filter((entry) => entry.id !== id));
  }, []);

  const value = useMemo(
    () => ({ registrations, actionsSlot, setActionsSlot, titleActionsSlot, setTitleActionsSlot, register, update, unregister }),
    [registrations, actionsSlot, titleActionsSlot, register, update, unregister],
  );
  return <PageContext.Provider value={value}>{children}</PageContext.Provider>;
}

export function usePageContext() {
  return useContext(PageContext);
}

/** Register a page header (title, count, accessory) with the nearest PageProvider. */
export function usePageRegistration(entry: PageRegistration) {
  const context = useContext(PageContext);
  const register = context?.register;
  const update = context?.update;
  const unregister = context?.unregister;
  const { id, title, count, accessory, accessoryPlacement, ancestors, isLoading } = entry;

  useLayoutEffect(() => {
    if (!register || !unregister) return;
    register({ id, title, count, accessory, accessoryPlacement, ancestors, isLoading });
    return () => unregister(id);
    // Registration order is mount order; later changes only update the entry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, register, unregister]);

  useLayoutEffect(() => {
    update?.({ id, title, count, accessory, accessoryPlacement, ancestors, isLoading });
  }, [id, title, count, accessory, accessoryPlacement, ancestors, isLoading, update]);
}

/** The registration that currently owns the bar (innermost page header). */
export function useActivePage(): PageRegistration | null {
  return useContext(PageContext)?.registrations.at(-1) ?? null;
}
