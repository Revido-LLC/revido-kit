"use client";

import { MapPinOff, Maximize, Minus, Plus, WifiOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "../components/button/button";
import { EmptyState } from "../components/empty-state/empty-state";
import { Spinner } from "../components/spinner/spinner";
import { cn } from "../lib/cn";
import { surfaceTier } from "../lib/surface-styles";
import { useIsomorphicLayoutEffect } from "../lib/use-isomorphic-layout-effect";
import { useKitMessages } from "../providers/kit-messages";
import { cameraFor, roundPoint, samePoint, type Camera } from "./geometry";
import { GoogleMapContext } from "./map-context";
import { releaseMap, takeMap } from "./map-pool";
import { useMapConfig, useMapStatus } from "./map-provider";
import { tokenColor, useColorScheme, type ColorScheme } from "./theme";
import type { LatLng } from "./types";

/** Room around fitted points: a selected pin with its name stands above its point, the zoom buttons take the side. */
const FIT_PADDING = { top: 96, bottom: 32, side: 64 };

/**
 * The same room for the reader's own text size, as pins, names and buttons grow with it. On a phone the sides would then
 * take the whole map, so what is added there stops at a quarter of the width.
 */
function fitPadding(width: number) {
  const scale = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
  return { top: FIT_PADDING.top * scale, bottom: FIT_PADDING.bottom * scale, side: Math.max(FIT_PADDING.side, Math.min(FIT_PADDING.side * scale, width / 4)) };
}

export interface MapViewProps {
  /** What the map shows, for screen readers, e.g. "Today's deliveries". */
  label: string;
  /**
   * Points to bring into view: one shows its street, several show them all. The map moves again only when the points
   * change, or its size does before anyone moved it, so it never jumps while someone looks around. A "Fit to view" button brings them back.
   */
  fitTo?: readonly LatLng[];
  /** Where the map starts when there is nothing to fit. */
  defaultCenter: LatLng;
  /** Zoom to start with when there is nothing to fit, from 0 (the world) to 21 (a building). */
  defaultZoom?: number;
  /**
   * `cooperative` lets one finger scroll the page and two move the map; choose `greedy` (one finger moves the map) only
   * where the map fills the screen and there is no page to scroll.
   */
  gestures?: "cooperative" | "greedy";
  /** Draw live traffic on the roads. */
  showTraffic?: boolean;
  /** Called with the place someone pressed on the map itself, not on a marker. */
  onPress?: (at: LatLng) => void;
  /** MapMarker and MapRoute elements. They appear once the map does. */
  children?: ReactNode;
  /** Extra classes for the frame, such as a corner radius. Size it through its parent. */
  className?: string;
}

/**
 * A Google map that fills a flex or grid parent; give that parent a height (elsewhere it is 16rem high). It follows the
 * Kit's light or dark mode and language, and shows its own loading, offline, failed and not-set-up states in the same
 * space, so the page never moves.
 *
 * The map is created the first time it is actually visible, and closed maps are reused, because Google charges for
 * every map created. Google's logo and terms stay visible, as its terms require.
 */
export function MapView({
  label,
  fitTo,
  defaultCenter,
  defaultZoom = 12,
  gestures = "cooperative",
  showTraffic = false,
  onPress,
  children,
  className,
}: MapViewProps) {
  const t = useKitMessages();
  const { mapId } = useMapConfig();
  const { status, retry } = useMapStatus();
  const rootRef = useRef<HTMLElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const scheme = useColorScheme(hostRef);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const isReady = status === "ready";
  // Google charges for each map, so a new one, also for another colour scheme, waits until someone can see it.
  const [drawnScheme, setDrawnScheme] = useState<ColorScheme | null>(null);
  if (isReady && isVisible && scheme && drawnScheme !== scheme) setDrawnScheme(scheme);

  const cameraRef = useRef<Camera | null>(null);
  const fittedRef = useRef<string | null>(null);
  /** The map on the page now. State still holds the map before it while effects of the same render run. */
  const liveRef = useRef<google.maps.Map | null>(null);
  /** What the last fit chose and for which size, to tell whether someone moved the map since. */
  const lastFitRef = useRef<{ camera: Camera; width: number; height: number } | null>(null);
  const latest = useRef({ defaultCenter, defaultZoom, fitTo, gestures, onPress });
  useIsomorphicLayoutEffect(() => {
    latest.current = { defaultCenter, defaultZoom, fitTo, gestures, onPress };
  });

  // A map in a closed tab or a hidden pane has no size: it can neither be drawn nor fitted yet.
  useIsomorphicLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const update = () => setIsVisible(host.clientWidth > 0 && host.clientHeight > 0);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!isReady || !drawnScheme || !host) return;
    const start = cameraRef.current ?? { center: latest.current.defaultCenter, zoom: latest.current.defaultZoom };
    const entry = takeMap(mapId, drawnScheme, {
      ...start,
      backgroundColor: tokenColor(host, "--background-sunken"),
      clickableIcons: false,
      disableDefaultUI: true,
      gestureHandling: latest.current.gestures,
      keyboardShortcuts: true,
    });
    host.append(entry.element);
    // A map that was off the page keeps its old drawing until it is told to move.
    entry.map.moveCamera(start);
    liveRef.current = entry.map;
    setMap(entry.map);
    return () => {
      liveRef.current = null;
      const center = entry.map.getCenter(), zoom = entry.map.getZoom();
      if (center && zoom !== undefined) cameraRef.current = { center: center.toJSON(), zoom };
      setMap(null);
      releaseMap(entry);
    };
  }, [isReady, drawnScheme, mapId]);

  useEffect(() => { map?.setOptions({ gestureHandling: gestures }); }, [map, gestures]);

  const isPressable = Boolean(onPress);
  useEffect(() => {
    if (!map || !isPressable) return;
    map.setOptions({ draggableCursor: "crosshair" });
    const listener = map.addListener("click", (event: google.maps.MapMouseEvent) => {
      if (event.latLng) latest.current.onPress?.(roundPoint(event.latLng.toJSON()));
    });
    return () => {
      listener.remove();
      map.setOptions({ draggableCursor: null });
    };
  }, [map, isPressable]);

  useEffect(() => {
    if (!map || !showTraffic) return;
    const layer = new google.maps.TrafficLayer({ map });
    return () => layer.setMap(null);
  }, [map, showTraffic]);

  const fit = useCallback(() => {
    const host = hostRef.current;
    const width = host?.clientWidth ?? 0, height = host?.clientHeight ?? 0;
    if (!map || map !== liveRef.current || !width || !height) return false;
    const camera = cameraFor(latest.current.fitTo ?? [], { width, height }, fitPadding(width));
    lastFitRef.current = camera && { camera, width, height };
    if (camera) map.moveCamera(camera);
    return true;
  }, [map]);
  const fitKey = fitTo?.length ? JSON.stringify(fitTo.map(roundPoint)) : null;
  useEffect(() => {
    if (!map || !isVisible || !fitKey || fittedRef.current === fitKey) return;
    // Points can change in the moment that hides the map, before `isVisible` knows. They are fitted once it is back.
    if (fit()) fittedRef.current = fitKey;
  }, [map, isVisible, fitKey, fit]);
  // A panel that opens with an animation, or a phone that turns, changes the room after the points were fitted.
  useEffect(() => {
    const host = hostRef.current;
    if (!map || !host) return;
    const observer = new ResizeObserver(() => {
      const last = lastFitRef.current, center = map.getCenter();
      if (!last || !center || (last.width === host.clientWidth && last.height === host.clientHeight)) return;
      if (map.getZoom() === last.camera.zoom && samePoint(center.toJSON(), last.camera.center)) fit();
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, [map, fit]);

  const zoomBy = (steps: number) => map?.setZoom((map.getZoom() ?? defaultZoom) + steps);
  const trouble = {
    "missing-key": { icon: MapPinOff, title: t("The map isn't set up yet"), description: undefined },
    "refused-key": { icon: MapPinOff, title: t("The map isn't available"), description: t("You can keep working without it.") },
    failed: { icon: MapPinOff, title: t("Couldn't load the map"), description: t("Check your connection and try again.") },
    offline: { icon: WifiOff, title: t("No connection"), description: t("The map comes back by itself when you're online.") },
  };
  const problem = status === "loading" || status === "ready" ? null : trouble[status];

  return (
    <section ref={rootRef} tabIndex={-1} data-slot="map-view" data-status={status} aria-label={label} className={cn("grid min-h-0 min-w-0 flex-1 overflow-hidden outline-none", surfaceTier.inset, className)}>
      <div ref={hostRef} inert={problem ? true : undefined} className="col-start-1 row-start-1 h-full min-h-(--size-step-64) min-w-0" />
      {map && !problem ? (
        <>
          <div data-slot="map-controls" className="pointer-events-none z-raised col-start-1 row-start-1 flex items-start justify-end self-start p-3">
            <div className="pointer-events-auto flex flex-col divide-y divide-border-subtle overflow-hidden rounded-control border border-border bg-background-control shadow-card">
              <Button variant="ghost" shape="control" aria-label={t("Zoom in")} onPress={() => zoomBy(1)} className="size-(--size-step-12) rounded-none focus-visible:ring-inset"><Plus aria-hidden /></Button>
              <Button variant="ghost" shape="control" aria-label={t("Zoom out")} onPress={() => zoomBy(-1)} className="size-(--size-step-12) rounded-none focus-visible:ring-inset"><Minus aria-hidden /></Button>
              {fitKey ? <Button variant="ghost" shape="control" aria-label={t("Fit to view")} onPress={fit} className="size-(--size-step-12) rounded-none focus-visible:ring-inset"><Maximize aria-hidden /></Button> : null}
            </div>
          </div>
          <GoogleMapContext.Provider value={map}>{children}</GoogleMapContext.Provider>
        </>
      ) : (
        <div role="status" className={cn("z-raised col-start-1 row-start-1 flex min-w-0 items-center-safe justify-center overflow-auto", surfaceTier.inset)}>
          {problem ? (
            <EmptyState
              density="compact"
              icon={problem.icon}
              title={problem.title}
              description={problem.description}
              actionLabel={status === "failed" ? t("Retry") : undefined}
              actionVariant="secondary"
              onAction={() => {
                // The button goes away; without this a keyboard would start again at the top of the page.
                rootRef.current?.focus({ preventScroll: true });
                retry();
              }}
              className="[&_button]:min-h-(--size-step-12)"
            />
          ) : <Spinner label={t("Loading the map…")} />}
        </div>
      )}
    </section>
  );
}
