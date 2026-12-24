"use client";

import { useEffect, useMemo, useRef } from "react";
import { cn } from "../lib/cn";
import { useIsomorphicLayoutEffect } from "../lib/use-isomorphic-layout-effect";
import { labelPoint } from "./area-geometry";
import { AreaMarker } from "./area-marker";
import { useGoogleMap } from "./map-context";
import { tokenColor } from "./theme";
import type { LatLng } from "./types";

/** One of the Kit's eight category colours, `--chart-cat-1` to `--chart-cat-8`. */
export type MapAreaTone = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/** The tone as text colour, so a border or dot can follow it. */
export const AREA_TONES: Record<MapAreaTone, string> = {
  1: "text-chart-cat-1",
  2: "text-chart-cat-2",
  3: "text-chart-cat-3",
  4: "text-chart-cat-4",
  5: "text-chart-cat-5",
  6: "text-chart-cat-6",
  7: "text-chart-cat-7",
  8: "text-chart-cat-8",
};

/** Above the names of other areas and just below a selected MapMarker. */
const SELECTED_LAYER = 999;

export interface MapAreaProps {
  /** The corners in order. The shape closes itself, so the first corner does not have to be repeated. */
  points: readonly LatLng[];
  /** Name of the area, drawn inside it and announced to screen readers. */
  label: string;
  /** Colour from 1 to 8. Say the meaning in `label` too: colour alone is not enough. */
  tone?: MapAreaTone;
  /** Draws a heavier outline and fill, and brings the name to the front. */
  isSelected?: boolean;
  /** Draw the name inside the area. With `onPress`, a hidden name still shows while it has keyboard focus. */
  showLabel?: boolean;
  /** Makes the area a button: its shape can be pressed, and its name is the button for keyboards and screen readers. */
  onPress?: () => void;
}

/**
 * A filled shape with an outline and a name on a MapView, such as a delivery zone. Areas without `onPress` let every
 * press through to the map. To let people draw or change an area, use MapAreaEditor.
 */
export function MapArea({ points, label, tone = 1, isSelected = false, showLabel = true, onPress }: MapAreaProps) {
  const map = useGoogleMap();
  // An array written inline is new on every render; only different points should redraw the shape.
  const key = JSON.stringify(points.map(({ lat, lng }) => ({ lat, lng })));
  const corners = useMemo(() => JSON.parse(key) as LatLng[], [key]);
  const middle = useMemo(() => labelPoint(corners), [corners]);
  const isButton = Boolean(onPress);
  const drawn = useRef<{ edge: google.maps.Polygon; shape: google.maps.Polygon } | null>(null);
  const latest = useRef(onPress);
  useIsomorphicLayoutEffect(() => { latest.current = onPress; });

  useEffect(() => {
    // Like MapRoute: an edge in the surface colour keeps the outline readable on any part of the map.
    const edge = new google.maps.Polygon({ map, paths: [], clickable: false, fillOpacity: 0 });
    const shape = new google.maps.Polygon({ map, paths: [], clickable: false });
    const listener = shape.addListener("click", () => latest.current?.());
    drawn.current = { edge, shape };
    return () => {
      listener.remove();
      edge.setMap(null);
      shape.setMap(null);
      drawn.current = null;
    };
  }, [map]);
  useEffect(() => {
    const element = map.getDiv(), color = tokenColor(element, `--chart-cat-${tone}`);
    drawn.current?.edge.setOptions({ strokeColor: tokenColor(element, "--background-raised") });
    drawn.current?.shape.setOptions({ strokeColor: color, fillColor: color });
  }, [map, tone]);
  useEffect(() => {
    const weight = isSelected ? 5 : 3, order = isSelected ? 2 : 0;
    drawn.current?.edge.setOptions({ strokeWeight: weight + 4, zIndex: order });
    drawn.current?.shape.setOptions({ strokeWeight: weight, zIndex: order + 1, fillOpacity: isSelected ? 0.3 : 0.2, clickable: isButton });
  }, [map, isSelected, isButton]);
  useEffect(() => {
    drawn.current?.edge.setPaths(corners);
    drawn.current?.shape.setPaths(corners);
  }, [map, corners]);

  if (!middle || (!showLabel && !isButton)) return null;
  return (
    <AreaMarker slot="map-area" position={middle} name={label} layer={isSelected ? SELECTED_LAYER : null} isPressed={isButton ? isSelected : undefined} onPress={onPress}>
      <div data-tone={tone} className={cn("grid place-items-center", isButton && "min-h-(--size-step-12) min-w-(--size-step-12)")}>
        <span
          aria-hidden
          data-slot="map-area-label"
          className={cn(
            "flex max-w-(--size-step-40) items-center gap-1.5 rounded-control border bg-popover px-2 py-1 text-xs font-medium text-foreground",
            isSelected ? "border-foreground" : "border-border",
            "[[data-slot=map-area]:focus-visible_&]:ring-2 [[data-slot=map-area]:focus-visible_&]:ring-ring",
            // Forced colours take the ring away.
            "forced-colors:[[data-slot=map-area]:focus-visible_&]:outline-2",
            !showLabel && "opacity-0 [[data-slot=map-area]:focus-visible_&]:opacity-100",
          )}
        >
          <span className={cn("size-(--size-step-2) shrink-0 rounded-pill bg-current", AREA_TONES[tone])} />
          <span className="truncate">{label}</span>
        </span>
      </div>
    </AreaMarker>
  );
}
