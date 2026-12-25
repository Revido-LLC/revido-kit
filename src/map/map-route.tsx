"use client";

import { useEffect } from "react";
import { decodePath } from "./geometry";
import { useGoogleMap } from "./map-context";
import { tokenColor } from "./theme";
import type { LatLng } from "./types";

export interface MapRouteProps {
  /** The line to draw: points in order, or the encoded polyline that Google's routing services return. */
  path: string | readonly LatLng[];
  /** `primary` for the route in use, `neutral` for one that is done or only offered. */
  tone?: "primary" | "neutral";
}

/**
 * A driven route on a MapView: a solid line with a light edge, so it stays readable on roads and on live traffic.
 * It says nothing to screen readers; give the distance, time and stops as text next to the map.
 */
export function MapRoute({ path, tone = "primary" }: MapRouteProps) {
  const map = useGoogleMap();
  // An array written inline is new on every render; only different points should redraw the line.
  const key = typeof path === "string" ? path : JSON.stringify(path);
  const isEncoded = typeof path === "string";

  useEffect(() => {
    const points = isEncoded ? decodePath(key) : (JSON.parse(key) as LatLng[]);
    const element = map.getDiv();
    const line = (token: `--${string}`, strokeWeight: number, zIndex: number) =>
      new google.maps.Polyline({ map, path: points, clickable: false, strokeColor: tokenColor(element, token), strokeOpacity: 1, strokeWeight, zIndex });
    const lines = [line("--background-raised", 9, 1), line(tone === "primary" ? "--primary" : "--foreground-tertiary", 5, 2)];
    return () => { for (const drawn of lines) drawn.setMap(null); };
  }, [map, key, isEncoded, tone]);
  return null;
}
