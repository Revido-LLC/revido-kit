"use client";

import { Crosshair, LocateFixed } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "../components/button/button";
import { useIsomorphicLayoutEffect } from "../lib/use-isomorphic-layout-effect";
import { useKitMessages } from "../providers/kit-messages";
import { isInView, offsetByPixels, roundPoint, samePoint } from "./geometry";
import { useGoogleMap } from "./map-context";
import { MarkerPin } from "./map-marker";
import { MapView } from "./map-view";
import type { LatLng } from "./types";

/** Close enough to read street names and tell buildings apart. */
const STREET_ZOOM = 15;
/** How far one arrow key press moves the point, in screen pixels. */
const STEP = 10;
const BIG_STEP = 50;
/** Closer to the edge than this, part of the pin would be out of sight. */
const EDGE = 48;
// direction-exception: arrow keys follow the screen, as a map is never mirrored
const ARROWS: Partial<Record<string, readonly [x: number, y: number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export interface MapPinPickerProps {
  /** What is being placed, for screen readers, e.g. "Entrance of the building". */
  label: string;
  /** The chosen point, or null while there is none. */
  value: LatLng | null;
  /** Called with every new point, rounded to 6 decimals (about 10 cm). */
  onChange: (value: LatLng) => void;
  /** Where the map starts while there is no point. */
  defaultCenter: LatLng;
  /** Zoom to start with while there is no point, from 0 (the world) to 21 (a building). Use 17 or more when the map starts at a known address. */
  defaultZoom?: number;
  /** Adds a "Use my location" button. Resolve with the device's position; reject when it is unavailable. */
  onLocate?: () => Promise<LatLng>;
  /** Shows the point without letting anyone move it. */
  isDisabled?: boolean;
  /** MapArea and MapRoute elements shown for reference, such as delivery zones. Without `onPress`, a press on them sets the point. */
  children?: ReactNode;
}

/** Hands the map to the picker, whose buttons and keys live outside the map. Null while there is no map. */
function MapHandle({ onMap }: { onMap: (map: google.maps.Map | null) => void }) {
  const map = useGoogleMap();
  useIsomorphicLayoutEffect(() => {
    onMap(map);
    return () => onMap(null);
  }, [map, onMap]);
  return null;
}

function showPoint(map: google.maps.Map, center: LatLng) {
  map.moveCamera({ center, zoom: Math.max(map.getZoom() ?? 0, STREET_ZOOM) });
}

/**
 * Lets someone choose one exact point on a map: with a tap, with the arrow keys, from the device's location or from the
 * center of the map. It fills a flex or grid parent; give that parent a height of 30rem or more, so the map keeps its
 * size when the buttons wrap on a phone. Use it where a street address is not exact enough, such as an entrance or a
 * loading dock. To show a place without changing it, use MapView with a MapMarker.
 */
export function MapPinPicker({ label, value, onChange, defaultCenter, defaultZoom = 12, onLocate, isDisabled = false, children }: MapPinPickerProps) {
  const t = useKitMessages();
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  /** The last value seen, and the points given to onChange that have not come back as the value yet. */
  const seenRef = useRef<LatLng | null>(null);
  const sentRef = useRef<LatLng[]>([]);
  /** A value from outside that the map must still go to. It waits here while there is no map. */
  const goToRef = useRef<LatLng | null>(null);
  /** Counts everything that makes an earlier location request out of date. */
  const requestRef = useRef(0);
  const latest = useRef({ map, value, onChange });
  useIsomorphicLayoutEffect(() => {
    latest.current = { map, value, onChange };
  });

  const dropRequest = useCallback(() => {
    requestRef.current += 1;
    setIsLocating(false);
    setHasFailed(false);
  }, []);
  const choose = useCallback((point: LatLng) => {
    dropRequest();
    const next = roundPoint(point);
    sentRef.current.push(next);
    goToRef.current = null;
    latest.current.onChange(next);
  }, [dropRequest]);

  const lat = value?.lat, lng = value?.lng;
  useEffect(() => {
    const point = lat === undefined || lng === undefined ? null : { lat, lng };
    if (samePoint(point, seenRef.current)) return;
    seenRef.current = point;
    const own = sentRef.current.findIndex((sent) => samePoint(sent, point));
    if (own >= 0) {
      sentRef.current.splice(0, own + 1);
      return;
    }
    sentRef.current = [];
    goToRef.current = point;
    dropRequest();
  }, [lat, lng, dropRequest]);
  useEffect(() => {
    if (!map || !goToRef.current) return;
    showPoint(map, goToRef.current);
    goToRef.current = null;
  }, [map, lat, lng]);
  useEffect(() => { if (isDisabled) dropRequest(); }, [isDisabled, dropRequest]);
  useEffect(() => dropRequest, [dropRequest]);

  const movePoint = (event: KeyboardEvent) => {
    const direction = ARROWS[event.key];
    if (!direction || event.altKey || event.ctrlKey || event.metaKey) return;
    // Google would move the map, or the focus to another marker, with the same key.
    event.preventDefault();
    event.stopPropagation();
    const from = latest.current.value, zoom = map?.getZoom();
    if (!from || zoom === undefined) return;
    const step = event.shiftKey ? BIG_STEP : STEP;
    const next = roundPoint(offsetByPixels(from, direction[0] * step, direction[1] * step, zoom));
    choose(next);
    // The pin has the focus, so it must stay in sight. The map moves only when it would not.
    const center = map?.getCenter()?.toJSON(), box = map?.getDiv();
    if (center && box && !isInView(next, { center, zoom }, { width: box.clientWidth, height: box.clientHeight }, EDGE)) map?.moveCamera({ center: next });
  };

  const locate = async () => {
    if (!onLocate) return;
    dropRequest();
    const request = requestRef.current;
    setIsLocating(true);
    let point: LatLng;
    try {
      point = roundPoint(await onLocate());
    } catch {
      if (request !== requestRef.current) return;
      setIsLocating(false);
      setHasFailed(true);
      return;
    }
    if (request !== requestRef.current) return;
    choose(point);
    if (latest.current.map) showPoint(latest.current.map, point);
    else goToRef.current = point;
  };
  const chooseCenter = () => {
    const center = map?.getCenter();
    if (center) choose(center.toJSON());
  };

  const canPick = map !== null && !isDisabled;
  const setHint = t("Tap the map to set the point.");
  const moveHint = t("Tap the map or use the arrow keys to move the point.");
  const failure = t("Couldn't find your location. Tap the map instead.");
  const line = "col-start-1 row-start-1";

  return (
    <div data-slot="map-pin-picker" className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
      <MapView label={label} defaultCenter={value ?? defaultCenter} defaultZoom={value ? STREET_ZOOM : defaultZoom} onPress={isDisabled ? undefined : choose} className="min-h-(--size-step-64) rounded-card">
        <MapHandle onMap={setMap} />
        {children}
        {value ? <MarkerPin position={value} label={label} onPress={isDisabled ? undefined : () => map?.moveCamera({ center: value })} onKeyDown={movePoint} /> : null}
        {isDisabled ? null : (
          <svg data-slot="map-pin-picker-crosshair" aria-hidden viewBox="0 0 24 24" fill="none" strokeLinecap="round" className="pointer-events-none z-raised col-start-1 row-start-1 size-(--size-step-6) place-self-center">
            <path d="M12 2v6M12 16v6M2 12h6M16 12h6" className="stroke-background-raised" strokeWidth={5} />
            <path d="M12 2v6M12 16v6M2 12h6M16 12h6" className="stroke-foreground" strokeWidth={2} />
          </svg>
        )}
      </MapView>
      <div className="grid text-xs text-foreground-secondary">
        {/* Every line this place can hold keeps its room, so a change of text never resizes the map. */}
        {[setHint, moveHint, onLocate ? failure : null].map((text) => text && <span key={text} aria-hidden className={`${line} invisible`}>{text}</span>)}
        <p role="status" data-slot="map-pin-picker-hint" className={`m-0 ${line}`}>{canPick && !hasFailed ? value ? moveHint : setHint : null}</p>
        {hasFailed ? <p role="alert" data-slot="map-pin-picker-error" className={`m-0 ${line} text-destructive`}>{failure}</p> : null}
      </div>
      <div data-slot="map-pin-picker-actions" className="flex flex-wrap gap-2">
        {onLocate ? (
          <Button variant="outline" shape="control" disabled={!canPick} pending={isLocating} onPress={locate} className="h-auto min-h-(--size-step-12) max-w-full grow whitespace-normal sm:grow-0">
            {isLocating ? null : <LocateFixed aria-hidden />}
            {t("Use my location")}
          </Button>
        ) : null}
        <Button variant="outline" shape="control" disabled={!canPick} onPress={chooseCenter} className="h-auto min-h-(--size-step-12) max-w-full grow whitespace-normal sm:grow-0">
          <Crosshair aria-hidden />
          {t("Use the center of the map")}
        </Button>
      </div>
    </div>
  );
}
