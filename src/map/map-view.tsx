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
import { cameraFor, roundPoint, type Camera } from "./geometry";
import { GoogleMapContext } from "./map-context";
import { releaseMap, takeMap } from "./map-pool";
import { useMapConfig, useMapStatus } from "./map-provider";
import { tokenColor, useColorScheme } from "./theme";
import type { LatLng } from "./types";

/** Room around fitted points: a selected pin with its name stands above its point, the zoom buttons take the side. */
const FIT_PADDING = { top: 96, bottom: 32, side: 64 };

export interface MapViewProps {
  /** What the map shows, for screen readers, e.g. "Today's deliveries". */
  label: string;
  /**
   * Points to bring into view: one shows its street, several show them all. The map moves again only when the points
   * change, so it never jumps while someone looks around. A "Fit to view" button brings them back.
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
  className?: string;
}

/**
 * A Google map that fills a flex or grid parent; give that parent a height (elsewhere it is 16rem high). It follows the Kit's light or dark mode and language,
 * and shows its own loading, offline, failed and not-set-up states in the same space, so the page never moves.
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
  const hostRef = useRef<HTMLDivElement>(null);
  const scheme = useColorScheme(hostRef);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [wasVisible, setWasVisible] = useState(false);
  if (isVisible && !wasVisible) setWasVisible(true);

  const cameraRef = useRef<Camera | null>(null);
  const fittedRef = useRef<string | null>(null);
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

  const isReady = status === "ready";
  useEffect(() => {
    const host = hostRef.current;
    if (!isReady || !wasVisible || !scheme || !host) return;
    const start = cameraRef.current ?? { center: latest.current.defaultCenter, zoom: latest.current.defaultZoom };
    const entry = takeMap(mapId, scheme, {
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
    setMap(entry.map);
    return () => {
      const center = entry.map.getCenter(), zoom = entry.map.getZoom();
      if (center && zoom !== undefined) cameraRef.current = { center: center.toJSON(), zoom };
      setMap(null);
      releaseMap(entry);
    };
  }, [isReady, wasVisible, scheme, mapId]);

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
    const camera = host && cameraFor(latest.current.fitTo ?? [], { width: host.clientWidth, height: host.clientHeight }, FIT_PADDING);
    if (camera) map?.moveCamera(camera);
  }, [map]);
  const fitKey = fitTo?.length ? JSON.stringify(fitTo.map(roundPoint)) : null;
  useEffect(() => {
    if (!map || !isVisible || !fitKey || fittedRef.current === fitKey) return;
    fittedRef.current = fitKey;
    fit();
  }, [map, isVisible, fitKey, fit]);

  const zoomBy = (steps: number) => map?.setZoom((map.getZoom() ?? defaultZoom) + steps);
  const trouble = {
    "missing-key": { icon: MapPinOff, title: t("The map isn't set up yet"), description: undefined },
    "refused-key": { icon: MapPinOff, title: t("The map isn't available"), description: t("You can keep working without it.") },
    failed: { icon: MapPinOff, title: t("Couldn't load the map"), description: t("Check your connection and try again.") },
    offline: { icon: WifiOff, title: t("No connection"), description: t("The map comes back by itself when you're online.") },
  };
  const problem = status === "loading" || status === "ready" ? null : trouble[status];

  return (
    <section data-slot="map-view" data-status={status} aria-label={label} className={cn("grid min-h-0 min-w-0 flex-1 overflow-hidden", surfaceTier.inset, className)}>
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
        <div role="status" className={cn("z-raised col-start-1 row-start-1 flex min-w-0 items-center justify-center overflow-auto", surfaceTier.inset)}>
          {problem ? (
            <EmptyState
              density="compact"
              icon={problem.icon}
              title={problem.title}
              description={problem.description}
              actionLabel={status === "failed" ? t("Retry") : undefined}
              actionVariant="secondary"
              onAction={retry}
            />
          ) : <Spinner label={t("Loading the map…")} />}
        </div>
      )}
    </section>
  );
}
