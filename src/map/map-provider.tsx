"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { useLocale } from "react-aria-components";
import { getLoadState, loadGoogleMaps, subscribeLoadState } from "./google-loader";
import type { MapStatus } from "./types";

export interface MapProviderProps {
  /**
   * Browser key for the Google Maps JavaScript API. Every visitor can read it, so restrict it to that one API and to
   * your own addresses. Without a key, maps show a designed "not set up" state and request nothing.
   */
  apiKey: string | undefined;
  /** Map ID from the Google Cloud console. Markers need one; its style may follow light and dark mode. */
  mapId: string;
  /** The part of the app that shows maps. Wrapping the whole app costs nothing: Google's code loads with the first map. */
  children: ReactNode;
}

export interface MapStatusResult {
  /** Whether a map can be shown, and if not, why. */
  status: MapStatus;
  /** Loads Google's code again after `failed`. Does nothing in any other status. */
  retry: () => void;
}

const MapConfigContext = createContext<{ apiKey: string | undefined; mapId: string } | null>(null);

/** Google Maps settings of the nearest MapProvider. */
export function useMapConfig(): { apiKey: string | undefined; mapId: string } {
  const config = useContext(MapConfigContext);
  if (!config) throw new Error("Maps must be rendered inside <MapProvider>.");
  return config;
}

/**
 * Gives every map below it one Google Maps key and map ID. Google's code is loaded once, when the first map appears,
 * in the language of the Kit locale; pages without a map download nothing.
 */
export function MapProvider({ apiKey, mapId, children }: MapProviderProps) {
  const config = useMemo(() => ({ apiKey: apiKey || undefined, mapId }), [apiKey, mapId]);
  return <MapConfigContext.Provider value={config}>{children}</MapConfigContext.Provider>;
}

function subscribeOnline(listener: () => void) {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

/**
 * Whether maps can be shown right now. MapView already draws each state; use this to offer something else instead,
 * such as a plain list or a link to the Google Maps app. Using it starts loading Google Maps.
 */
export function useMapStatus(): MapStatusResult {
  const { apiKey } = useMapConfig();
  const { locale } = useLocale();
  const loadState = useSyncExternalStore(subscribeLoadState, getLoadState, () => "idle" as const);
  const isOnline = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);

  const retry = useCallback(() => {
    if (apiKey) loadGoogleMaps(apiKey, locale);
  }, [apiKey, locale]);
  // Runs on mount and again when the connection returns; the loader ignores it once Google Maps is there.
  useEffect(() => {
    if (isOnline) retry();
  }, [isOnline, retry]);

  const status: MapStatus = !apiKey ? "missing-key"
    : loadState === "ready" || loadState === "refused-key" ? loadState
    : !isOnline ? "offline"
    : loadState === "failed" ? "failed" : "loading";
  return { status, retry };
}
