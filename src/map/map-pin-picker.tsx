"use client";

import type { LatLng } from "./types";

export interface MapPinPickerProps {
  /** What is being placed, for screen readers, e.g. "Entrance of the building". */
  label: string;
  /** The chosen point, or null while there is none. */
  value: LatLng | null;
  /** Called with every new point, rounded to 6 decimals (about 10 cm). */
  onChange: (value: LatLng) => void;
  /** Where the map starts while there is no point. */
  defaultCenter: LatLng;
  /** Adds a "Use my location" button. Resolve with the device's position; reject when it is unavailable. */
  onLocate?: () => Promise<LatLng>;
  /** Shows the point without letting anyone move it. */
  isDisabled?: boolean;
}

export function MapPinPicker(_props: MapPinPickerProps) {
  return null;
}
