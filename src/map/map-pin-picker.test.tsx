// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../providers/kit-provider";
import { FakeMap, installFakeGoogleMaps, stubLayout } from "./__fixtures__/fake-google-maps";
import { offsetByPixels, roundPoint } from "./geometry";
import { resetGoogleMapsLoader } from "./google-loader";
import { MapArea } from "./map-area";
import { MapPinPicker, type MapPinPickerProps } from "./map-pin-picker";
import { resetMapPool } from "./map-pool";
import { MapProvider } from "./map-provider";
import type { LatLng } from "./types";

const START = { lat: 52.37, lng: 4.9 };
const POINT = { lat: 52.36, lng: 4.88 };
const OTHER = { lat: 51.92, lng: 4.48 };
const SET = "Tap the map to set the point.";
const MOVE = "Tap the map or use the arrow keys to move the point.";
const FAILED = "Couldn't find your location. Tap the map instead.";

let undo: (() => void)[] = [];
beforeEach(() => { undo = [installFakeGoogleMaps(), stubLayout()]; });
afterEach(() => {
  cleanup();
  resetMapPool();
  resetGoogleMapsLoader();
  for (const restore of undo) restore();
});

type Props = Partial<MapPinPickerProps>;
let setValue: (value: LatLng | null) => void;
function Harness({ value: initial = null, onChange, ...props }: Props) {
  const [value, set] = useState(initial);
  setValue = set;
  return (
    <KitProvider locale="en-US" motion={false}>
      <MapProvider apiKey="test" mapId="test">
        <MapPinPicker label="Entrance" value={value} defaultCenter={START} onChange={(next) => { onChange?.(next); set(next); }} {...props} />
      </MapProvider>
    </KitProvider>
  );
}

async function open(props: Props = {}) {
  const onChange = vi.fn();
  const view = render(<Harness onChange={onChange} {...props} />);
  await act(async () => {});
  const map = FakeMap.created[0]!;
  map.moves = [];
  return { ...view, onChange, map };
}
const marker = () => screen.getByRole("button", { name: "Entrance" });
const button = (name: string) => screen.getByRole("button", { name });
const hint = () => screen.getByRole("status").textContent;
function deferred() {
  let resolve!: (point: LatLng) => void, reject!: (error: Error) => void;
  const promise = new Promise<LatLng>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

describe("MapPinPicker", () => {
  it("sets the point once per press, rounded, without moving the map", async () => {
    const { map, onChange } = await open();
    expect(hint()).toBe(SET);
    expect(screen.queryByRole("button", { name: "Entrance" })).toBeNull();
    act(() => map.press({ lat: 52.123456789, lng: 4.987654321 }));
    expect(onChange.mock.calls).toEqual([[{ lat: 52.123457, lng: 4.987654 }]]);
    expect(marker()).toBeInTheDocument();
    // Its press centers the map; it does not switch anything on or off.
    expect(marker()).not.toHaveAttribute("aria-pressed");
    expect(hint()).toBe(MOVE);
    expect(map.moves).toEqual([]);
  });

  it("opens as close as asked while there is no point", async () => {
    const { map } = await open({ defaultZoom: 18 });
    expect(map.zoom).toBe(18);
  });

  it("shows areas for reference and still takes the press", async () => {
    const area = [{ lat: 52.3, lng: 4.8 }, { lat: 52.3, lng: 5 }, { lat: 52.4, lng: 5 }];
    const { map, onChange } = await open({ children: <MapArea points={area} label="North" /> });
    expect(screen.getByText("North")).toBeInTheDocument();
    expect(map.polygons.size).toBe(2);
    act(() => map.press(POINT));
    expect(onChange).toHaveBeenCalledWith(POINT);
  });

  it("opens at the point, at street level", async () => {
    const { map } = await open({ value: POINT });
    expect(map.center).toEqual(POINT);
    expect(map.zoom).toBe(15);
  });

  it.each([
    ["ArrowLeft", -1, 0], ["ArrowRight", 1, 0], ["ArrowUp", 0, -1], ["ArrowDown", 0, 1],
  ] as const)("moves the point with %s, and the map's own panning stays off", async (key, x, y) => {
    const { map, onChange } = await open({ value: POINT });
    const small = roundPoint(offsetByPixels(POINT, x * 10, y * 10, 15));
    expect(fireEvent.keyDown(marker(), { key })).toBe(false);
    fireEvent.keyDown(marker(), { key, shiftKey: true });
    expect(onChange.mock.calls).toEqual([[small], [roundPoint(offsetByPixels(small, x * 50, y * 50, 15))]]);
    expect(map.moves).toEqual([]);
  });

  it.each(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"])("brings the map along when %s moves the point out of sight", async (key) => {
    const { map, onChange } = await open({ value: POINT });
    // The stand-in is 400 by 300 px: the edge is at most 200 px, so 4 big steps, away.
    for (let press = 0; press < 5; press++) fireEvent.keyDown(marker(), { key, shiftKey: true });
    expect(map.moves).toHaveLength(1);
    expect(map.zoom).toBe(15);
    expect(onChange.mock.calls.map(([point]) => point)).toContainEqual(map.center);
  });

  it("leaves other keys, browser shortcuts and arrows outside the marker alone", async () => {
    const { map, onChange } = await open({ value: POINT });
    expect(fireEvent.keyDown(marker(), { key: "ArrowLeft", altKey: true })).toBe(true);
    fireEvent.keyDown(button("Zoom in"), { key: "ArrowLeft" });
    fireEvent.keyDown(marker(), { key: "a" });
    map.moves = [];
    fireEvent.keyDown(map.element, { key: "ArrowLeft" });
    expect(map.moves).toHaveLength(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("centers the map on the point when the marker is pressed, keeping the zoom", async () => {
    const { map, onChange } = await open({ value: POINT });
    map.moveCamera({ center: START, zoom: 11 });
    fireEvent.click(marker());
    expect(map.center).toEqual(POINT);
    expect(map.zoom).toBe(11);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("uses the center of the map", async () => {
    const { map, onChange } = await open();
    fireEvent.click(button("Use the center of the map"));
    expect(onChange.mock.calls).toEqual([[START]]);
    expect(map.moves).toEqual([]);
    expect(screen.queryByRole("button", { name: "Use my location" })).toBeNull();
  });

  it("follows a value changed from outside, but not its own", async () => {
    const { map } = await open({ value: POINT });
    act(() => setValue(OTHER));
    expect(map.center).toEqual(OTHER);
    const moves = map.moves.length;
    act(() => map.press(POINT));
    expect(map.moves).toHaveLength(moves);
    act(() => setValue(OTHER));
    expect(map.center).toEqual(OTHER);
    act(() => setValue(null));
    expect(hint()).toBe(SET);
    act(() => setValue({ ...OTHER }));
    expect(map.moves).toHaveLength(moves + 2);
  });

  it("knows its own points when a slow parent hands them back later", async () => {
    const onChange = vi.fn();
    let hand!: (value: LatLng | null) => void;
    function Slow() {
      const [value, set] = useState<LatLng | null>(null);
      hand = set;
      return <KitProvider motion={false}><MapProvider apiKey="test" mapId="test"><MapPinPicker label="Entrance" value={value} defaultCenter={START} onChange={onChange} /></MapProvider></KitProvider>;
    }
    render(<Slow />);
    await act(async () => {});
    const own = FakeMap.created[0]!;
    own.moves = [];
    act(() => own.press(POINT));
    act(() => own.press(OTHER));
    act(() => hand(POINT));
    act(() => hand(OTHER));
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(own.moves).toEqual([]);
    act(() => hand(POINT));
    expect(own.moves).toHaveLength(1);
  });

  it("works in strict mode, where effects run twice", async () => {
    const onChange = vi.fn();
    render(<StrictMode><Harness value={POINT} onChange={onChange} onLocate={async () => OTHER} /></StrictMode>);
    await act(async () => {});
    fireEvent.keyDown(marker(), { key: "ArrowUp" });
    expect(onChange).toHaveBeenCalledTimes(1);
    await act(async () => { fireEvent.click(button("Use my location")); });
    expect(onChange).toHaveBeenLastCalledWith(OTHER);
    expect(button("Use my location")).not.toHaveAttribute("aria-busy", "true");
  });

  it("does not move the map when the parent renders again with an equal value", async () => {
    const { map, rerender } = await open({ value: POINT });
    rerender(<Harness value={POINT} />);
    act(() => setValue({ ...POINT }));
    expect(map.moves).toEqual([]);
  });

  it("goes to the device's location, at zoom 15 or closer", async () => {
    const first = deferred();
    const onLocate = vi.fn(() => first.promise);
    const { map, onChange } = await open({ onLocate });
    fireEvent.click(button("Use my location"));
    expect(button("Use my location")).toHaveAttribute("aria-busy", "true");
    fireEvent.click(button("Use my location"));
    expect(onLocate).toHaveBeenCalledTimes(1);
    await act(async () => first.resolve({ lat: 51.92000004, lng: 4.48 }));
    expect(onChange.mock.calls).toEqual([[OTHER]]);
    expect(map.center).toEqual(OTHER);
    expect(map.zoom).toBe(15);
    expect(button("Use my location")).not.toHaveAttribute("aria-busy", "true");

    // Found at the same place again: the value stays equal, the map still goes back to it, and does not zoom out.
    map.moveCamera({ center: START, zoom: 18 });
    await act(async () => { fireEvent.click(button("Use my location")); });
    expect(map.center).toEqual(OTHER);
    expect(map.zoom).toBe(18);
  });

  it.each([
    ["rejects", () => Promise.reject(new Error("denied"))],
    ["throws", () => { throw new Error("unsupported"); }],
  ])("says so when the location %s, and keeps the point", async (_, onLocate) => {
    const { map, onChange } = await open({ value: POINT, onLocate });
    expect(screen.queryByRole("alert")).toBeNull();
    await act(async () => { fireEvent.click(button("Use my location")); });
    expect(screen.getByRole("alert")).toHaveTextContent(FAILED);
    expect(onChange).not.toHaveBeenCalled();
    expect(marker()).toBeInTheDocument();
    act(() => map.press(OTHER));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(hint()).toBe(MOVE);
  });

  it.each(["resolve", "reject"] as const)("ignores a location that %ss after a newer tap", async (end) => {
    const late = deferred();
    const { map, onChange } = await open({ onLocate: () => late.promise });
    fireEvent.click(button("Use my location"));
    act(() => map.press(POINT));
    expect(button("Use my location")).not.toHaveAttribute("aria-busy", "true");
    await act(async () => { if (end === "resolve") late.resolve(OTHER); else late.reject(new Error("late")); });
    expect(onChange.mock.calls).toEqual([[POINT]]);
    expect(map.moves).toEqual([]);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("ignores a location that arrives after a new value from outside, or once disabled", async () => {
    const late = deferred();
    const { onChange } = await open({ onLocate: () => late.promise });
    fireEvent.click(button("Use my location"));
    act(() => setValue(POINT));
    await act(async () => late.resolve(OTHER));
    expect(onChange).not.toHaveBeenCalled();
    cleanup();

    const second = deferred();
    const view = await open({ onLocate: () => second.promise });
    fireEvent.click(button("Use my location"));
    view.rerender(<Harness onChange={view.onChange} onLocate={() => second.promise} isDisabled />);
    await act(async () => second.resolve(OTHER));
    expect(view.onChange).not.toHaveBeenCalled();
  });

  it("ignores a location that arrives after it was closed", async () => {
    const late = deferred();
    const { map, onChange, unmount } = await open({ onLocate: () => late.promise });
    fireEvent.click(button("Use my location"));
    unmount();
    await act(async () => late.resolve(OTHER));
    expect(onChange).not.toHaveBeenCalled();
    expect(map.moves).toEqual([]);
    expect(map.listeners.size).toBe(0);
  });

  it("only shows the point while disabled", async () => {
    const { map, onChange, container } = await open({ value: POINT, isDisabled: true, onLocate: async () => OTHER });
    const pin = container.querySelector('[data-slot="map-marker"]')!;
    expect(pin).toHaveAttribute("role", "img");
    act(() => map.press(OTHER));
    fireEvent.keyDown(pin, { key: "ArrowLeft" });
    expect(button("Use my location")).toBeDisabled();
    expect(button("Use the center of the map")).toBeDisabled();
    expect(hint()).toBe("");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("marks the center with a decoration that lets presses through", async () => {
    const { container } = await open();
    const crosshair = container.querySelector('[data-slot="map-pin-picker-crosshair"]')!;
    expect(crosshair).toHaveAttribute("aria-hidden", "true");
    expect(crosshair).toHaveClass("pointer-events-none");
  });

  it("offers nothing to press while there is no map", () => {
    render(<KitProvider motion={false}><MapProvider apiKey={undefined} mapId="test"><MapPinPicker label="Entrance" value={null} defaultCenter={START} onChange={() => {}} onLocate={async () => OTHER} /></MapProvider></KitProvider>);
    expect(screen.getByText("The map isn't set up yet")).toBeInTheDocument();
    expect(button("Use my location")).toBeDisabled();
    expect(button("Use the center of the map")).toBeDisabled();
    expect(screen.queryByText(SET, { selector: '[role="status"]' })).toBeNull();
  });

  it("translates its own words", async () => {
    render(<KitProvider motion={false} messages={{ "Use the center of the map": "Midden gebruiken", [SET]: "Tik op de kaart." }}><MapProvider apiKey="test" mapId="test"><MapPinPicker label="Ingang" value={null} defaultCenter={START} onChange={() => {}} /></MapProvider></KitProvider>);
    await act(async () => {});
    expect(button("Midden gebruiken")).toBeEnabled();
    expect(hint()).toBe("Tik op de kaart.");
  });
});
