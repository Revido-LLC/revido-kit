"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "../lib/cn";
import { useIsomorphicLayoutEffect } from "../lib/use-isomorphic-layout-effect";
import { useGoogleMap } from "./map-context";
import type { LatLng } from "./types";

export type DragPhase = "start" | "move" | "end";

export interface AreaMarkerProps {
  /** `data-slot` of the marker element, which is what gets the focus. */
  slot: string;
  /** The place under the middle of the marker. */
  position: LatLng;
  /** What screen readers say. */
  name: string;
  /** Higher ones lie on top. Null leaves the order to Google. */
  layer: number | null;
  /** For a marker that can be chosen: whether it is. */
  isPressed?: boolean;
  /** Set to manage the Tab order yourself: only one of a group should be a stop. */
  isTabStop?: boolean;
  /** Id of an element that explains the keys. */
  describedBy?: string;
  /** Makes the marker a button. */
  onPress?: () => void;
  onKeyDown?: (event: KeyboardEvent) => void;
  onFocusChange?: (isFocused: boolean) => void;
  /** Makes the marker draggable. */
  onDrag?: (phase: DragPhase, at: LatLng) => void;
  /** Hands over the marker element once it exists, and null when it is gone. A marker that goes does not report a blur. */
  onElement?: (element: HTMLElement | null) => void;
  children: ReactNode;
}

/** A marker centered on its place, for the names and handles of areas. Google's own element is the button, as in MapMarker. */
export function AreaMarker({ slot, position, name, layer, isPressed, isTabStop, describedBy, children, ...events }: AreaMarkerProps) {
  const map = useGoogleMap();
  const [host] = useState(() => document.createElement("div"));
  const [marker, setMarker] = useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [drags, setDrags] = useState(0);
  const { lat, lng } = position;
  const isButton = Boolean(events.onPress), isDraggable = Boolean(events.onDrag);
  const latest = useRef(events);
  useIsomorphicLayoutEffect(() => { latest.current = events; });

  useEffect(() => {
    const created = new google.maps.marker.AdvancedMarkerElement({ map, content: host, gmpClickable: isButton, gmpDraggable: isDraggable, anchorTop: "-50%" });
    created.dataset.slot = slot;
    // The focus ring is drawn around the visible part instead of around the whole touch area.
    created.style.outline = "none";
    const drag = (phase: DragPhase) => () => {
      const at = created.position;
      if (at) latest.current.onDrag?.(phase, { lat: at.lat, lng: at.lng });
      // The marker stays where it was dropped. When the drop is not accepted, it has to go back.
      if (phase === "end") setDrags((count) => count + 1);
    };
    const listeners: [string, (event: Event) => void, boolean?][] = [];
    if (isButton) {
      listeners.push(
        ["gmp-click", () => latest.current.onPress?.()],
        // First in line: Google also listens for keys on its markers.
        ["keydown", (event) => latest.current.onKeyDown?.(event as KeyboardEvent), true],
        ["focus", () => latest.current.onFocusChange?.(true)],
        ["blur", () => latest.current.onFocusChange?.(false)],
      );
    }
    if (isDraggable) listeners.push(["gmp-dragstart", drag("start")], ["gmp-drag", drag("move")], ["gmp-dragend", drag("end")]);
    for (const [type, run, isFirst] of listeners) created.addEventListener(type, run, isFirst);
    setMarker(created);
    return () => {
      for (const [type, run, isFirst] of listeners) created.removeEventListener(type, run, isFirst);
      created.map = null;
      setMarker(null);
    };
  }, [map, host, slot, isButton, isDraggable]);
  useEffect(() => { if (marker) marker.position = { lat, lng }; }, [marker, lat, lng, drags]);
  useEffect(() => { if (marker) marker.zIndex = layer; }, [marker, layer]);
  useEffect(() => {
    if (!marker) return;
    marker.title = name;
    if (isPressed !== undefined) marker.setAttribute("aria-pressed", String(isPressed));
    // Also replaces Google's own explanation of dragging with the keyboard, which the Kit does differently.
    if (describedBy) marker.setAttribute("aria-describedby", describedBy);
  }, [marker, name, isPressed, describedBy]);
  useEffect(() => { if (marker && isTabStop !== undefined) marker.tabIndex = isTabStop ? 0 : -1; }, [marker, isTabStop]);
  useEffect(() => {
    if (!marker) return;
    latest.current.onElement?.(marker);
    return () => latest.current.onElement?.(null);
  }, [marker]);

  return createPortal(<div className={cn("font-sans", !isButton && "pointer-events-none")}>{children}</div>, host);
}
