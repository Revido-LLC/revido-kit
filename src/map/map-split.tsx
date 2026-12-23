"use client";

import type { ReactNode } from "react";

export interface MapSplitProps {
  /** The list side, usually a ListView of the same places the map shows. It scrolls on its own. */
  list: ReactNode;
  /** The map side, usually one MapView. */
  map: ReactNode;
  /** Name of the list, for the switch and for screen readers. */
  listLabel: string;
  /** Name of the map, for the switch and for screen readers. */
  mapLabel: string;
  /** Which side small screens show. Leave it out to let the component remember it. */
  view?: "list" | "map";
  /** Called when someone switches sides. */
  onViewChange?: (view: "list" | "map") => void;
}

export function MapSplit(_props: MapSplitProps) {
  return null;
}
