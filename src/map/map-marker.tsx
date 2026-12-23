"use client";

import type { LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "../lib/cn";
import { useIsomorphicLayoutEffect } from "../lib/use-isomorphic-layout-effect";
import { useGoogleMap } from "./map-context";
import type { LatLng } from "./types";

export type MapMarkerTone = "neutral" | "primary" | "success" | "warning" | "danger";

const TONES: Record<MapMarkerTone, { pin: string; content: string }> = {
  neutral: { pin: "text-foreground-secondary", content: "text-background" },
  primary: { pin: "text-primary", content: "text-primary-foreground" },
  success: { pin: "text-success", content: "text-success-foreground" },
  warning: { pin: "text-warning", content: "text-warning-foreground" },
  danger: { pin: "text-destructive", content: "text-destructive-foreground" },
};

/** Above every other marker, whose order Google derives from their latitude. */
const SELECTED_LAYER = 1_000;

export interface MapMarkerProps {
  /** Where the tip of the pin stands. */
  position: LatLng;
  /** Name of the place. Announced to screen readers, and shown above the pin while it is selected. */
  label: string;
  /** Number inside the pin, such as the order of a stop. It is announced before the label. */
  number?: number;
  /** Icon inside the pin when there is no number. */
  icon?: LucideIcon;
  /** Colour of the pin. Say the meaning in `label` too: colour alone is not enough. */
  tone?: MapMarkerTone;
  /** Shows the label, enlarges the pin and brings it to the front. */
  isSelected?: boolean;
  /** Makes the marker a button. Without it the marker is only a picture. */
  onPress?: () => void;
}

/** What MapPinPicker needs beyond the public props. Without `isSelected`, a button is not announced as a toggle. */
export interface MarkerPinProps extends MapMarkerProps {
  onKeyDown?: (event: KeyboardEvent) => void;
}

/** MapMarker with keyboard events, for the Kit's own map parts. */
export function MarkerPin({ position, label, number, icon: Icon, tone = "primary", isSelected, onPress, onKeyDown }: MarkerPinProps) {
  const map = useGoogleMap();
  const [host] = useState(() => document.createElement("div"));
  const [marker, setMarker] = useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const { lat, lng } = position;
  const name = number === undefined ? label : `${number}. ${label}`;
  const isButton = Boolean(onPress);
  const latest = useRef({ onPress, onKeyDown });
  useIsomorphicLayoutEffect(() => { latest.current = { onPress, onKeyDown }; });

  useEffect(() => {
    // Google moves focus between markers itself and reports a tap on foreign buttons as a tap on the map. Its own
    // clickable marker is the only one that works with touch, mouse and keyboard, so that element is the button.
    const created = new google.maps.marker.AdvancedMarkerElement({ map, content: host, gmpClickable: isButton });
    created.dataset.slot = "map-marker";
    // The focus ring is drawn around the pin instead of around the pin and its label.
    created.style.outline = "none";
    const press = () => latest.current.onPress?.();
    const keyDown = (event: KeyboardEvent) => latest.current.onKeyDown?.(event);
    if (isButton) {
      created.addEventListener("gmp-click", press);
      created.addEventListener("keydown", keyDown);
    }
    setMarker(created);
    return () => {
      created.removeEventListener("gmp-click", press);
      created.removeEventListener("keydown", keyDown);
      created.map = null;
      setMarker(null);
    };
  }, [map, host, isButton]);
  useEffect(() => { if (marker) marker.position = { lat, lng }; }, [marker, lat, lng]);
  useEffect(() => { if (marker) marker.zIndex = isSelected ? SELECTED_LAYER : null; }, [marker, isSelected]);
  useEffect(() => {
    if (!marker) return;
    marker.title = name;
    if (isButton && isSelected !== undefined) marker.setAttribute("aria-pressed", String(isSelected));
  }, [marker, name, isButton, isSelected]);

  return createPortal(
    <div data-tone={tone} className="flex min-h-(--size-step-12) min-w-(--size-step-12) flex-col items-center justify-end gap-1 font-sans">
      {isSelected ? <span aria-hidden className="max-w-(--size-step-56) truncate rounded-control border border-border bg-popover px-2 py-1 text-xs font-medium text-foreground shadow-popover">{label}</span> : null}
      {/* Forced colours would put a black number on a dark pin and drop the focus ring; the pin's own pair stays readable. */}
      <span aria-hidden data-slot="map-marker-pin" className="grid forced-color-adjust-none justify-items-center rounded-control [[data-slot=map-marker]:focus-visible_&]:ring-2 [[data-slot=map-marker]:focus-visible_&]:ring-ring">
        <svg viewBox="0 0 36 44" className={cn("col-start-1 row-start-1 drop-shadow-sm", isSelected ? "h-(--size-step-14) w-(--size-step-12)" : "h-(--size-step-11) w-(--size-step-9)", TONES[tone].pin)}>
          <path d="M18 43C18 43 34 29.5 34 17.5A16 16 0 1 0 2 17.5C2 29.5 18 43 18 43Z" fill="currentColor" className="stroke-background-raised" strokeWidth={2} />
        </svg>
        <span className={cn("relative col-start-1 row-start-1 flex items-center justify-center text-sm font-semibold tabular-nums [&_svg]:size-(--size-step-4)", isSelected ? "h-(--size-step-11)" : "h-(--size-step-9)", TONES[tone].content)}>
          {number ?? (Icon ? <Icon /> : <span className="size-(--size-step-2) rounded-pill bg-current" />)}
        </span>
      </span>
    </div>,
    host,
  );
}

/**
 * A pin on a MapView, optionally numbered. With `onPress` it is a button with a target of at least 48 px that answers
 * Enter and Space; Tab reaches the markers and arrow keys move between them, the way Google Maps works everywhere.
 */
export function MapMarker({ tone = "primary", isSelected = false, ...props }: MapMarkerProps) {
  return <MarkerPin {...props} tone={tone} isSelected={isSelected} />;
}
