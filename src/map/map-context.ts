"use client";

import { createContext, useContext } from "react";

export const GoogleMapContext = createContext<google.maps.Map | null>(null);

/** The Google map a marker or line belongs to. MapView renders its children only once the map exists. */
export function useGoogleMap(): google.maps.Map {
  const map = useContext(GoogleMapContext);
  if (!map) throw new Error("Markers and routes must be rendered inside <MapView>.");
  return map;
}
