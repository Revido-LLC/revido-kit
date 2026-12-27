"use client";

import { Eraser, Square, Trash2, Undo2 } from "lucide-react";
import { memo, useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Button } from "../components/button/button";
import { cn } from "../lib/cn";
import { useIsomorphicLayoutEffect } from "../lib/use-isomorphic-layout-effect";
import { observeResize } from "../lib/use-resize-observer";
import { useKitMessages } from "../providers/kit-messages";
import { areaProblem, cleanCorners, HANDLE_TARGET, insertIndex, isTooFew, maxAreaCorners, roomyMiddles, sameShape, sideMiddle, withCorner } from "./area-geometry";
import { AreaMarker, type DragPhase } from "./area-marker";
import { cameraFor, offsetByPixels, roundPoint } from "./geometry";
import { AREA_TONES, MapArea, type MapAreaTone } from "./map-area";
import { useGoogleMap } from "./map-context";
import { MapView, type MapViewProps } from "./map-view";
import type { LatLng } from "./types";

/** How far one arrow key press moves a corner, in screen pixels: the same as in MapPinPicker. */
const STEP = 10;
const BIG_STEP = 50;
// direction-exception: arrow keys follow the screen, as a map is never mirrored
const ARROWS: Partial<Record<string, readonly [x: number, y: number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
const UNDO_STEPS = 200;
/** Points given to onChange that are remembered while they have not come back as the value. */
const SENT_LIMIT = 50;
/** Degrees (about 10 meters) a value may differ from what onChange gave and still count as the person's own edit. */
const PARENT_ROUNDING = 1e-4;
/** Half a handle and some air; the zoom buttons take the side. */
const FIT_PADDING = { top: 48, bottom: 48, side: 72 };
/** One corner shows its street; a whole area may be as small as one building. */
const STREET_ZOOM = 15;
const BUILDING_ZOOM = 19;
/** Above every other marker, also a selected one. */
const LAYERS = { middle: 1_001, corner: 1_002, selected: 1_003 };

export interface MapAreaEditorProps {
  /** The corners in order, or an empty array to start a new area. The shape closes itself. */
  value: readonly LatLng[];
  /**
   * Called once for every finished change, with corners rounded to 6 decimals (about 10 cm). An unfinished or crossing
   * outline is passed on too: check it with `areaProblem` before you save.
   */
  onChange: (points: LatLng[]) => void;
  /** What is being drawn, for screen readers, e.g. "Delivery zone North". */
  label: string;
  /** Colour of the area, from 1 to 8. */
  tone?: MapAreaTone;
  /** Areas shown for reference, such as the neighbouring zones. They cannot be changed here. */
  others?: readonly {
    /** Unique among the others. */
    id: string;
    /** Name drawn inside the area. */
    label: string;
    /** The corners in order. */
    points: readonly LatLng[];
    /** Colour from 1 to 8. */
    tone?: MapAreaTone;
  }[];
  /** Where the map starts while there are no corners. Without it, the map starts at `others`. */
  defaultCenter?: LatLng;
  /** Shows the area without letting anyone change it. */
  isDisabled?: boolean;
  /**
   * `cooperative` lets one finger scroll the page and two move the map; choose `greedy` (one finger moves the map) only
   * where the map fills the screen and there is no page to scroll.
   */
  gestures?: MapViewProps["gestures"];
}

/** A corner, or the middle of the side that starts at the corner with the same index. */
interface HandleId { kind: "corner" | "middle"; index: number }
interface Drag extends HandleId { at: LatLng }
interface Sent { points: LatLng[]; undoTo?: number; isRepeat?: boolean }

const idOf = ({ kind, index }: HandleId) => `${kind}-${index}`;

/** Hands the map to the editor, whose bar lives outside the map. Null while there is no map. */
function EditorMap({ onMap }: { onMap: (map: google.maps.Map | null) => void }) {
  const map = useGoogleMap();
  useIsomorphicLayoutEffect(() => {
    onMap(map);
    return () => onMap(null);
  }, [map, onMap]);
  return null;
}

function useZoom(map: google.maps.Map | null): number | undefined {
  const subscribe = useCallback((changed: () => void) => {
    const listener = map?.addListener("zoom_changed", changed);
    return () => listener?.remove();
  }, [map]);
  return useSyncExternalStore(subscribe, () => map?.getZoom(), () => undefined);
}

interface HandleEvents {
  press: (handle: HandleId) => void;
  key: (handle: HandleId, event: KeyboardEvent) => void;
  focus: (handle: HandleId, isFocused: boolean) => void;
  drag: (handle: HandleId, phase: DragPhase, at: LatLng) => void;
  element: (handle: HandleId, element: HTMLElement | null) => void;
}

interface HandleProps extends HandleId {
  lat: number;
  lng: number;
  name: string;
  tone: MapAreaTone;
  isSelected: boolean;
  isTabStop: boolean;
  describedBy: string;
  events: HandleEvents;
}

/** One round handle: small enough to see the map around it, inside a touch area of 48 px. */
const Handle = memo(function Handle({ kind, index, lat, lng, name, tone, isSelected, isTabStop, describedBy, events }: HandleProps) {
  const id = { kind, index };
  const isCorner = kind === "corner";
  return (
    <AreaMarker
      slot="map-area-handle"
      position={{ lat, lng }}
      name={name}
      layer={isSelected ? LAYERS.selected : LAYERS[kind]}
      isPressed={isCorner ? isSelected : undefined}
      isTabStop={isTabStop}
      describedBy={describedBy}
      onPress={() => events.press(id)}
      onKeyDown={(event) => events.key(id, event)}
      onFocusChange={(isFocused) => events.focus(id, isFocused)}
      onDrag={(phase, at) => events.drag(id, phase, at)}
      onElement={(element) => events.element(id, element)}
    >
      <div data-kind={kind} className="grid size-(--size-step-12) place-items-center">
        <span
          aria-hidden
          data-slot="map-area-handle-dot"
          className={cn(
            "rounded-pill border-current bg-background-raised",
            AREA_TONES[tone],
            !isCorner ? "size-(--size-step-3) border-2" : isSelected ? "size-(--size-step-7) border-8" : "size-(--size-step-5) border-4",
            "[[data-slot=map-area-handle]:focus-visible_&]:ring-2 [[data-slot=map-area-handle]:focus-visible_&]:ring-ring [[data-slot=map-area-handle]:focus-visible_&]:ring-offset-2 [[data-slot=map-area-handle]:focus-visible_&]:ring-offset-background-raised",
            // Forced colours take the ring away.
            "forced-colors:[[data-slot=map-area-handle]:focus-visible_&]:outline-2 forced-colors:[[data-slot=map-area-handle]:focus-visible_&]:outline-offset-2",
          )}
        />
      </div>
    </AreaMarker>
  );
});

/** Whether the focus is on nothing at all, as after the focused element was taken off the page. */
const isFocusNowhere = () => !document.activeElement || document.activeElement === document.body;

/** Shows every point. False while the map has no size, as in a closed tab. */
function showPoints(map: google.maps.Map, points: readonly LatLng[]): boolean {
  const { clientWidth: width, clientHeight: height } = map.getDiv();
  if (!width || !height) return false;
  const camera = cameraFor(points, { width, height }, FIT_PADDING, points.length > 1 ? BUILDING_ZOOM : STREET_ZOOM);
  if (camera) map.moveCamera(camera);
  return true;
}

/**
 * Lets someone draw an area on a map and change it, with a finger, a mouse or the keyboard: tap to add corners, drag
 * them, and tap the small handle in the middle of a side to add a corner there. It has its own MapView and undo. It
 * fills a flex or grid parent; give that parent a height of 32rem or more, so the map keeps its size when the buttons
 * wrap on a phone. Use it for delivery zones and service areas; to only show areas, use MapView with MapArea.
 */
export function MapAreaEditor({ value, onChange, label, tone = 1, others = [], defaultCenter, isDisabled = false, gestures }: MapAreaEditorProps) {
  const t = useKitMessages();
  const cornerKeys = useId(), middleKeys = useId();
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const zoom = useZoom(map);
  // An array written inline is new on every render; only different corners should do anything.
  const key = JSON.stringify(cleanCorners(value).map(({ lat, lng }) => ({ lat, lng })));
  const corners = useMemo(() => JSON.parse(key) as LatLng[], [key]);
  const [history, setHistory] = useState<LatLng[][]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [lastFocused, setLastFocused] = useState<HandleId>({ kind: "corner", index: 0 });

  const canEdit = map !== null && !isDisabled;
  const selected = canEdit && chosen !== null && chosen < corners.length ? chosen : null;
  const shown = useMemo(() => {
    if (!drag) return corners;
    return drag.kind === "middle" ? withCorner(corners, drag.index + 1, drag.at) : corners.map((corner, index) => index === drag.index ? drag.at : corner);
  }, [corners, drag]);
  const problem = useMemo(() => areaProblem(shown), [shown]);

  // While a middle handle is dragged the others stay: the sides they stand on do not change.
  const draggedMiddle = drag?.kind === "middle" ? drag.index : null;
  const base = draggedMiddle === null ? shown : corners;
  const middles = useMemo(() => {
    if (zoom === undefined || corners.length >= maxAreaCorners || isTooFew(corners)) return [];
    const hasRoom = roomyMiddles(base, zoom);
    // Taking the dragged one away would end the drag without a word from Google.
    return base.flatMap((from, index) => hasRoom[index] || index === draggedMiddle ? [{ index, at: sideMiddle(from, base[(index + 1) % base.length]!) }] : []);
  }, [base, corners, zoom, draggedMiddle]);
  /** Every handle on the map, in the order in which Tab visits them. */
  const order = useMemo<HandleId[]>(() => {
    if (!canEdit) return [];
    const withMiddle = new Set(middles.map(({ index }) => index));
    return corners.flatMap((_, index) => [{ kind: "corner" as const, index }, ...(withMiddle.has(index) ? [{ kind: "middle" as const, index }] : [])]);
  }, [canEdit, corners, middles]);
  const isThere = (handle: HandleId) => order.some((other) => idOf(other) === idOf(handle));
  const tabStop = idOf(isThere(lastFocused) ? lastFocused : { kind: "corner", index: selected ?? 0 });

  /** The last corners seen, and the points given to onChange that have not come back as the value yet. */
  const seenRef = useRef<LatLng[] | null>(null);
  const sentRef = useRef<Sent[]>([]);
  /** Points the map must still go to. They wait here while there is no map. */
  const goToRef = useRef<readonly LatLng[] | null>(null);
  const isPlacedRef = useRef(Boolean(defaultCenter));
  const dragRef = useRef<Drag | null>(null);
  const elements = useRef(new Map<string, HTMLElement>());
  const focusedRef = useRef<HandleId | null>(null);
  /** A handle that must get the focus as soon as it is there. */
  const wantedRef = useRef<string | null>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const removeRef = useRef<HTMLButtonElement>(null);

  /** Every other change ends a drag; what Google still reports about it no longer counts. */
  const dropDrag = useCallback(() => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setDrag(null);
  }, []);

  const focusHandle = useCallback((handle: HandleId | null) => {
    if (!handle) {
      wantedRef.current = null;
      undoRef.current?.focus({ preventScroll: true });
      return;
    }
    const wanted = idOf(handle);
    wantedRef.current = wanted;
    // Google puts a new marker on the page a moment after it is made.
    const attempt = (left: number) => {
      if (wantedRef.current !== wanted) return;
      const element = elements.current.get(wanted);
      element?.focus({ preventScroll: true });
      if (element?.matches(":focus")) wantedRef.current = null;
      else if (left) requestAnimationFrame(() => attempt(left - 1));
      else wantedRef.current = null;
    };
    attempt(30);
  }, []);

  // Before the markers of this render are taken away: focus on one that goes would be lost.
  useIsomorphicLayoutEffect(() => {
    const focused = focusedRef.current;
    if (!canEdit || !focused || isThere(focused)) return;
    // Someone may have gone on to another field while the handles were away.
    if (!elements.current.get(idOf(focused))?.matches(":focus") && !isFocusNowhere()) {
      focusedRef.current = null;
      return;
    }
    if (wantedRef.current && order.some((handle) => idOf(handle) === wantedRef.current)) return;
    focusHandle(corners.length ? { kind: "corner", index: Math.min(focused.index, corners.length - 1) } : null);
  });

  useEffect(() => {
    const before = seenRef.current;
    seenRef.current = corners;
    if (before && sameShape(before, corners)) return;
    const sent = sentRef.current;
    const exact = sent.findIndex(({ points }) => sameShape(points, corners));
    const own = exact >= 0 ? exact : sent.findIndex(({ points }) => sameShape(points, corners, PARENT_ROUNDING));
    if (before && own >= 0) {
      const { undoTo, isRepeat } = sent[own]!;
      sent.splice(0, own + 1);
      if (undoTo !== undefined) setHistory((steps) => steps.slice(0, undoTo));
      else if (!isRepeat) setHistory((steps) => [...steps, before].slice(-UNDO_STEPS));
      return;
    }
    sentRef.current = [];
    dropDrag();
    setHistory([]);
    setChosen(null);
    goToRef.current = corners.length ? corners : null;
  }, [corners, dropDrag]);
  const othersKey = JSON.stringify(others.flatMap(({ points }) => points.map(({ lat, lng }) => ({ lat, lng }))));
  useEffect(() => {
    if (!map) return;
    if (!goToRef.current && !isPlacedRef.current && othersKey !== "[]") goToRef.current = JSON.parse(othersKey) as LatLng[];
    const go = () => {
      if (goToRef.current && !showPoints(map, goToRef.current)) return false;
      if (goToRef.current) isPlacedRef.current = true;
      goToRef.current = null;
      return true;
    };
    if (go()) return;
    let stopObserving = () => {};
    stopObserving = observeResize([map.getDiv()], () => { if (go()) stopObserving(); });
    return () => stopObserving();
  }, [map, corners, othersKey]);
  // Another map, as for another theme, has new markers: the one that was dragged is gone.
  useEffect(() => dropDrag, [map, isDisabled, dropDrag]);
  useEffect(() => {
    if (!map || isDisabled) return;
    // Two quick presses add two corners. Maps are used again, so the next one gets its zoom back.
    map.setOptions({ disableDoubleClickZoom: true });
    return () => map.setOptions({ disableDoubleClickZoom: false });
  }, [map, isDisabled]);

  const send = (points: readonly LatLng[], how: Omit<Sent, "points"> = {}) => {
    const next = cleanCorners(points.map(roundPoint));
    if (sameShape(next, corners)) return;
    sentRef.current = [...sentRef.current, { ...how, points: next }].slice(-SENT_LIMIT);
    goToRef.current = null;
    isPlacedRef.current = true;
    onChange([...next]);
  };
  const addAt = (point: LatLng) => {
    if (corners.length >= maxAreaCorners) return;
    dropDrag();
    setChosen(null);
    send(withCorner(corners, insertIndex(corners, roundPoint(point)), point));
  };
  const insert = ({ index }: HandleId, at: LatLng) => {
    setChosen(index + 1);
    send(withCorner(corners, index + 1, at));
  };
  const remove = (index: number) => {
    dropDrag();
    setChosen(null);
    const left = corners.length - 1;
    focusHandle(left > 0 ? { kind: "corner", index: Math.min(index, left - 1) } : null);
    send(corners.filter((_, other) => other !== index));
  };
  const undo = () => {
    const step = history.length - 1;
    if (step < 0) return;
    dropDrag();
    setChosen(null);
    send(history[step]!, { undoTo: step });
  };
  const clear = () => {
    dropDrag();
    setChosen(null);
    send([]);
  };
  const addSquare = () => {
    const center = map?.getCenter()?.toJSON();
    if (!map || !center || zoom === undefined) return;
    const { clientWidth, clientHeight } = map.getDiv();
    // At least two touch areas wide, so every corner and middle can be used at once.
    const half = Math.max(HANDLE_TARGET, Math.min(clientWidth, clientHeight) / 5);
    send([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => offsetByPixels(center, x! * half, y! * half, zoom)));
    focusHandle({ kind: "corner", index: 0 });
  };

  const press = (handle: HandleId) => {
    dropDrag();
    if (handle.kind === "corner") {
      setChosen(handle.index);
      return;
    }
    const middle = middles.find(({ index }) => index === handle.index);
    if (!middle) return;
    insert(handle, middle.at);
    focusHandle({ kind: "corner", index: handle.index + 1 });
  };
  const pressKey = (handle: HandleId, event: KeyboardEvent) => {
    // Google would act on the same key: move the map, go to another marker or start its own way of dragging.
    const take = () => { event.preventDefault(); event.stopImmediatePropagation(); };
    if (event.altKey && (event.key === "Enter" || event.key === " ")) return take();
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const direction = ARROWS[event.key];
    if (direction) {
      take();
      const from = corners[handle.index];
      if (handle.kind === "middle" || !from || zoom === undefined) return;
      dropDrag();
      const step = event.shiftKey ? BIG_STEP : STEP;
      const to = offsetByPixels(from, direction[0] * step, direction[1] * step, zoom);
      setChosen(handle.index);
      // A key that is held down is one step for undo.
      send(corners.map((corner, index) => index === handle.index ? to : corner), { isRepeat: event.repeat });
    } else if ((event.key === "Delete" || event.key === "Backspace") && handle.kind === "corner") {
      take();
      if (!event.repeat) remove(handle.index);
    } else if (event.key === "Escape" && selected !== null) {
      take();
      setChosen(null);
    } else if (event.key === "Tab") {
      const at = order.findIndex((other) => idOf(other) === idOf(handle));
      const next = order[at + (event.shiftKey ? -1 : 1)];
      if (next) {
        take();
        focusHandle(next);
        return;
      }
      // Leaving: the page order of the markers is the order in which they were made, so step over all of them.
      const all = [...elements.current].map(([id, element]) => ({ id, element }));
      for (const { element } of all) element.tabIndex = -1;
      setTimeout(() => { for (const { id, element } of all) if (id === idOf(handle)) element.tabIndex = 0; });
    }
  };
  const moveDrag = (handle: HandleId, phase: DragPhase, at: LatLng) => {
    if (phase === "start") {
      dragRef.current = { ...handle, at };
      setChosen(handle.kind === "corner" ? handle.index : null);
    }
    if (!dragRef.current || idOf(dragRef.current) !== idOf(handle)) return;
    if (phase !== "end") {
      dragRef.current = { ...handle, at };
      setDrag(dragRef.current);
      return;
    }
    dragRef.current = null;
    setDrag(null);
    if (handle.kind === "middle") insert(handle, at);
    else send(corners.map((corner, index) => index === handle.index ? at : corner));
  };

  const latest = useRef({ press, pressKey, moveDrag });
  useIsomorphicLayoutEffect(() => { latest.current = { press, pressKey, moveDrag }; });
  const events = useMemo<HandleEvents>(() => ({
    press: (handle) => latest.current.press(handle),
    key: (handle, event) => latest.current.pressKey(handle, event),
    drag: (handle, phase, at) => latest.current.moveDrag(handle, phase, at),
    focus: (handle, isFocused) => {
      if (isFocused) {
        focusedRef.current = handle;
        wantedRef.current = null;
        setLastFocused(handle);
      } else if (focusedRef.current && idOf(focusedRef.current) === idOf(handle)) focusedRef.current = null;
    },
    element: (handle, element) => {
      if (element) elements.current.set(idOf(handle), element);
      else elements.current.delete(idOf(handle));
      // Made again, for another theme or after the editor was off, while the old one had the focus.
      if (element && focusedRef.current && idOf(focusedRef.current) === idOf(handle) && isFocusNowhere()) focusHandle(handle);
    },
  }), [focusHandle]);

  /** Escape from the bar; a handle deals with its own keys. */
  const escape = (event: ReactKeyboardEvent) => {
    if (event.key !== "Escape" || selected === null) return;
    event.preventDefault();
    event.stopPropagation();
    if (removeRef.current?.contains(event.target as Node)) focusHandle({ kind: "corner", index: selected });
    setChosen(null);
  };

  const [center] = useState(() => defaultCenter ?? cameraFor(corners.length ? corners : others.flatMap(({ points }) => points), { width: 1, height: 1 }, FIT_PADDING)?.center);
  const lines = {
    first: t("Tap the map to add the first corner."),
    next: t("Tap the map to add the next corner."),
    change: t("Drag a corner to move it, or tap the map to add one."),
    selected: t("Drag the corner or use the arrow keys to move it."),
    crossing: t("The outline crosses itself"),
    full: t("This area has {count} corners, the most it can have.", { count: maxAreaCorners }),
  };
  const line = !canEdit ? null
    : problem === "crossing" ? "crossing"
    : corners.length >= maxAreaCorners ? "full"
    : !shown.length ? "first"
    : problem ? "next"
    : selected !== null ? "selected" : "change";
  const canStart = canEdit && !corners.length;
  const place = "col-start-1 row-start-1";
  const button = "h-auto min-h-(--size-step-12) max-w-full grow whitespace-normal sm:grow-0 forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-solid";

  return (
    <div data-slot="map-area-editor" onKeyDown={escape} className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
      <MapView label={label} defaultCenter={center ?? { lat: 0, lng: 0 }} defaultZoom={center ? undefined : 1} gestures={gestures} onPress={isDisabled ? undefined : addAt} className="min-h-(--size-step-64) rounded-card">
        <EditorMap onMap={setMap} />
        {others.map((other) => <MapArea key={other.id} points={other.points} label={other.label} tone={other.tone} />)}
        <MapArea points={shown} label={label} tone={tone} isSelected showLabel={false} />
        {canEdit ? corners.map(({ lat, lng }, index) => (
          <Handle
            key={`corner-${index}`}
            kind="corner"
            index={index}
            lat={lat}
            lng={lng}
            name={t("Corner {index} of {total}", { index: index + 1, total: corners.length })}
            tone={tone}
            isSelected={index === selected}
            isTabStop={tabStop === `corner-${index}`}
            describedBy={cornerKeys}
            events={events}
          />
        )) : null}
        {canEdit ? middles.map(({ index, at }) => (
          <Handle
            key={`middle-${index}`}
            kind="middle"
            index={index}
            lat={at.lat}
            lng={at.lng}
            name={t("Add a corner between corners {from} and {to}", { from: index + 1, to: ((index + 1) % corners.length) + 1 })}
            tone={tone}
            isSelected={false}
            isTabStop={tabStop === `middle-${index}`}
            describedBy={middleKeys}
            events={events}
          />
        )) : null}
      </MapView>
      <span id={cornerKeys} hidden>{t("Arrow keys move this corner, Delete removes it.")}</span>
      <span id={middleKeys} hidden>{t("Enter adds a corner here.")}</span>
      <div className="grid text-xs text-foreground-secondary">
        {/* Every line this place can hold keeps its room, so a change of text never resizes the map. */}
        {Object.values(lines).map((text) => <span key={text} aria-hidden className={`${place} invisible`}>{text}</span>)}
        <p role="status" data-slot="map-area-editor-hint" className={cn("m-0", place, line === "crossing" && "font-medium text-destructive")}>{line && lines[line]}</p>
      </div>
      <div data-slot="map-area-editor-actions" className="flex flex-wrap gap-2">
        {/* These two stay focusable without anything to do: a button that is switched off under the focus loses it. */}
        <Button ref={undoRef} variant="outline" shape="control" disabled={!canEdit} aria-disabled={history.length ? undefined : true} onPress={undo} className={button}>
          <Undo2 aria-hidden className="rtl:-scale-x-100" />
          {t("Undo")}
        </Button>
        <Button variant="outline" shape="control" disabled={!canEdit} aria-disabled={corners.length ? undefined : true} onPress={clear} className={button}>
          <Eraser aria-hidden />
          {t("Clear")}
        </Button>
        {/* One place for two buttons that are never there together. It keeps its room, so the map keeps its size. */}
        <div className="grid max-w-full grow sm:grow-0">
          <Button ref={removeRef} variant="outline" shape="control" onPress={() => { if (selected !== null) remove(selected); }} className={cn(button, place, selected === null && "invisible")}>
            <Trash2 aria-hidden />
            {t("Remove corner")}
          </Button>
          <Button variant="outline" shape="control" onPress={addSquare} className={cn(button, place, !canStart && "invisible")}>
            <Square aria-hidden />
            {t("Start with a square")}
          </Button>
        </div>
      </div>
    </div>
  );
}
