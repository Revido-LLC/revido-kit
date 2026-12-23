"use client";

import type { LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button as AriaButton } from "react-aria-components";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/surface-styles";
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

/**
 * A pin on a MapView, optionally numbered. With `onPress` it is a real button with a target of at least 48 px, in the
 * tab order, that answers Enter and Space.
 */
export function MapMarker({ position, label, number, icon: Icon, tone = "primary", isSelected = false, onPress }: MapMarkerProps) {
  const map = useGoogleMap();
  const [host] = useState(() => document.createElement("div"));
  const [marker, setMarker] = useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const { lat, lng } = position;

  useEffect(() => {
    const created = new google.maps.marker.AdvancedMarkerElement({ map, content: host });
    setMarker(created);
    return () => {
      created.map = null;
      setMarker(null);
    };
  }, [map, host]);
  useEffect(() => { if (marker) marker.position = { lat, lng }; }, [marker, lat, lng]);
  useEffect(() => { if (marker) marker.zIndex = isSelected ? SELECTED_LAYER : null; }, [marker, isSelected]);

  const name = number === undefined ? label : `${number}. ${label}`;
  const shape = "flex min-h-(--size-step-12) min-w-(--size-step-12) flex-col items-center justify-end gap-1 font-sans";
  const pin = (
    <>
      {isSelected ? <span aria-hidden className="max-w-(--size-step-56) truncate rounded-control border border-border bg-popover px-2 py-1 text-xs font-medium text-foreground shadow-popover">{label}</span> : null}
      <span aria-hidden className="grid justify-items-center">
        <svg viewBox="0 0 36 44" className={cn("col-start-1 row-start-1 drop-shadow-sm", isSelected ? "h-(--size-step-14) w-(--size-step-12)" : "h-(--size-step-11) w-(--size-step-9)", TONES[tone].pin)}>
          <path d="M18 43C18 43 34 29.5 34 17.5A16 16 0 1 0 2 17.5C2 29.5 18 43 18 43Z" fill="currentColor" className="stroke-background-raised" strokeWidth={2} />
        </svg>
        <span className={cn("col-start-1 row-start-1 flex items-center justify-center text-sm font-semibold tabular-nums [&_svg]:size-(--size-step-4)", isSelected ? "h-(--size-step-11)" : "h-(--size-step-9)", TONES[tone].content)}>
          {number ?? (Icon ? <Icon /> : <span className="size-(--size-step-2) rounded-pill bg-current" />)}
        </span>
      </span>
    </>
  );

  return createPortal(
    onPress ? (
      <AriaButton data-slot="map-marker" data-tone={tone} aria-label={name} aria-pressed={isSelected} onPress={onPress} className={cn(shape, "cursor-pointer rounded-control", focusRing)}>{pin}</AriaButton>
    ) : (
      <div data-slot="map-marker" data-tone={tone} role="img" aria-label={name} className={shape}>{pin}</div>
    ),
    host,
  );
}
