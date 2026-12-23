"use client";

import { List, Map as MapIcon } from "lucide-react";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { SegmentedControl } from "../components/segmented-control/segmented-control";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { useIsomorphicLayoutEffect } from "../lib/use-isomorphic-layout-effect";
import { useKitMessages } from "../providers/kit-messages";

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

/**
 * A list and a map of the same places. From 1024 px they stand side by side; below that a switch shows one at a time,
 * and the other keeps its state. It fills a flex or grid parent; give that parent a height, so the list scrolls inside
 * it. A map is created only once its side is shown, so Google does not charge for a map nobody opened.
 *
 * Use it for the stops of a day or the addresses of a team. For a map alone, use MapView.
 */
export function MapSplit({ list, map, listLabel, mapLabel, view: controlledView, onViewChange }: MapSplitProps) {
  const t = useKitMessages();
  const [view, setView] = useControllableState<"list" | "map">({ value: controlledView, defaultValue: "list", onChange: onViewChange });
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLElement>(null);

  // A hidden list has no box, and not every browser remembers how far it was scrolled. Watching the box, not only
  // `view`, also covers a list that comes back because the window became wider.
  const scrollRef = useRef({ isShown: true, top: 0 });
  const restoreScroll = useCallback(() => {
    const side = listRef.current, scroll = scrollRef.current;
    if (!side) return;
    const wasShown = scroll.isShown;
    scroll.isShown = side.clientHeight > 0;
    if (scroll.isShown && !wasShown && side.scrollTop === 0) side.scrollTop = scroll.top;
  }, []);
  useEffect(() => {
    const side = listRef.current;
    if (!side) return;
    const save = () => { if (scrollRef.current.isShown && side.clientHeight > 0) scrollRef.current.top = side.scrollTop; };
    const observer = new ResizeObserver(restoreScroll);
    side.addEventListener("scroll", save, { passive: true });
    observer.observe(side);
    return () => {
      side.removeEventListener("scroll", save);
      observer.disconnect();
    };
  }, [restoreScroll]);
  // Before the effects of the app, which may scroll to a row of the list it just opened.
  useIsomorphicLayoutEffect(restoreScroll, [view, restoreScroll]);

  // A row can open the map (and a marker the list), which hides the very element that has focus. The switch is the
  // closest place that stays, and it says which side is shown now.
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const hidden = root?.querySelector(`[data-slot="map-split-${view === "list" ? "map" : "list"}"]`);
    if (!hidden?.contains(document.activeElement) || getComputedStyle(hidden).display !== "none") return;
    root?.querySelector<HTMLElement>('[data-slot="map-split-switch"] [aria-checked="true"]')?.focus();
  }, [view]);

  return (
    <div ref={rootRef} data-slot="map-split" data-view={view} className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 lg:flex-row">
      <div data-slot="map-split-switch" className="@container/map-split-switch flex justify-center lg:hidden">
        {/* With very large text on a phone there is no room for icons as well: the words matter more. */}
        <SegmentedControl
          aria-label={t("List or map")}
          value={view}
          onChange={setView}
          options={[
            { value: "list", label: listLabel, leading: { kind: "icon", icon: <List aria-hidden /> } },
            { value: "map", label: mapLabel, leading: { kind: "icon", icon: <MapIcon aria-hidden /> } },
          ]}
          className="w-full max-w-(--size-step-96) [&_[data-slot=segmented-control-option]]:min-h-(--size-step-12) [&_[data-slot=segmented-control-option]]:min-w-0 [&_[data-slot=segmented-control-option]]:flex-1 [&_[data-slot=option-item-content]]:flex-initial @max-3xs/map-split-switch:[&_[data-slot=option-leading]]:hidden @max-3xs/map-split-switch:[&_[data-slot=segmented-control-option]]:px-2"
        />
      </div>
      {/* The padding keeps the focus ring of a row inside the scrolling box. */}
      <section ref={listRef} data-slot="map-split-list" aria-label={listLabel} className={cn("min-h-0 min-w-0 flex-1 overflow-y-auto p-1 lg:flex-2", view !== "list" && "max-lg:hidden")}>
        {list}
      </section>
      <section data-slot="map-split-map" aria-label={mapLabel} className={cn("flex min-h-0 min-w-0 flex-1 lg:flex-3", view !== "map" && "max-lg:hidden")}>
        {map}
      </section>
    </div>
  );
}
