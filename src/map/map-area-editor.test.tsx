// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../providers/kit-provider";
import { FakeMap, installFakeGoogleMaps, stubLayout } from "./__fixtures__/fake-google-maps";
import { areaProblem, maxAreaCorners, sideMiddle } from "./area-geometry";
import { offsetByPixels, roundPoint } from "./geometry";
import { resetGoogleMapsLoader } from "./google-loader";
import { MapAreaEditor, type MapAreaEditorProps } from "./map-area-editor";
import { resetMapPool } from "./map-pool";
import { MapProvider } from "./map-provider";
import type { LatLng } from "./types";

const START = { lat: 52.05, lng: 5.05 };
const SQUARE = [{ lat: 52, lng: 5 }, { lat: 52, lng: 5.1 }, { lat: 52.06, lng: 5.1 }, { lat: 52.06, lng: 5 }];
const BOW_TIE = [SQUARE[0]!, SQUARE[2]!, SQUARE[1]!, SQUARE[3]!];
const FAR = SQUARE.map(({ lat, lng }) => ({ lat: lat + 3, lng: lng + 3 }));
const FIRST = "Tap the map to add the first corner.";
const NEXT = "Tap the map to add the next corner.";
const CHANGE = "Drag a corner to move it, or tap the map to add one.";
const CROSSING = "The outline crosses itself";

let undo: (() => void)[] = [];
beforeEach(() => { undo = [installFakeGoogleMaps(), stubLayout(800, 600)]; });
afterEach(() => {
  cleanup();
  resetMapPool();
  resetGoogleMapsLoader();
  for (const restore of undo) restore();
  document.documentElement.style.colorScheme = "light";
});
// The Kit's CSS sets this property with `.dark`; jsdom loads no CSS.
const goDark = () => act(async () => { document.documentElement.style.colorScheme = "dark"; });

type Props = Partial<MapAreaEditorProps> & { accept?: (next: LatLng[]) => LatLng[] | undefined };
let setValue: (value: readonly LatLng[]) => void;
function Harness({ value: initial = [], onChange, accept = (next) => next, ...props }: Props) {
  const [value, set] = useState<readonly LatLng[]>(initial);
  setValue = set;
  return (
    <KitProvider locale="en-US" motion={false}>
      <MapProvider apiKey="test" mapId="test">
        <MapAreaEditor label="Zone" value={value} onChange={(next) => { onChange?.(next); const taken = accept(next); if (taken) set(taken); }} {...props} />
      </MapProvider>
    </KitProvider>
  );
}
async function open(props: Props = {}) {
  const onChange = vi.fn<(points: LatLng[]) => void>();
  const view = render(<Harness onChange={onChange} {...props} />);
  await act(async () => {});
  const map = FakeMap.created[0]!;
  map.moves = [];
  return { ...view, onChange, map, last: () => onChange.mock.lastCall![0] };
}
const button = (name: string) => screen.getByRole("button", { name });
const corner = (index: number, total = 4) => button(`Corner ${index} of ${total}`);
const corners = () => screen.queryAllByRole("button", { name: /^Corner \d+ of \d+$/ });
const middle = (from: number, to: number) => button(`Add a corner between corners ${from} and ${to}`);
const middles = () => screen.queryAllByRole("button", { name: /^Add a corner between/ });
const hint = () => screen.getByRole("status").textContent;
const drawn = (map: FakeMap) => [...map.polygons].at(-1)!.options.paths;
type Marker = HTMLElement & { drag: (...places: LatLng[]) => void; dragTo: (place: LatLng) => void; position: LatLng };
const drag = (element: HTMLElement, ...places: LatLng[]) => act(() => (element as Marker).drag(...places));
/** jsdom does not lay out `invisible`, so a reserved button is still in the page. */
const isShown = (name: string) => !button(name).classList.contains("invisible");

describe("drawing", () => {
  it("adds corners at the end, closes the shape after 3 and then adds to the nearest side", async () => {
    const { map, onChange, last } = await open({ defaultCenter: START });
    expect(hint()).toBe(FIRST);
    act(() => map.press({ lat: 52.123456789, lng: 5 }));
    expect(last()).toEqual([{ lat: 52.123457, lng: 5 }]);
    expect(hint()).toBe(NEXT);
    expect(middles()).toHaveLength(0);
    act(() => setValue([]));
    for (const point of SQUARE.slice(0, 3)) act(() => map.press(point));
    expect(last()).toEqual(SQUARE.slice(0, 3));
    expect(hint()).toBe(CHANGE);
    act(() => map.press({ lat: 51.99, lng: 5.05 }));
    expect(last()).toEqual([SQUARE[0], { lat: 51.99, lng: 5.05 }, SQUARE[1], SQUARE[2]]);
    expect(onChange).toHaveBeenCalledTimes(5);
    expect(map.moves).toEqual([]);
  });

  it("stops at the most corners", async () => {
    const circle = Array.from({ length: maxAreaCorners }, (_, index) => {
      const turn = (index / maxAreaCorners) * 2 * Math.PI;
      return roundPoint({ lat: 52 + Math.sin(turn), lng: 5 + Math.cos(turn) });
    });
    const { map, onChange } = await open({ value: circle });
    expect(hint()).toBe("This area has 100 corners, the most it can have.");
    expect(middles()).toHaveLength(0);
    act(() => map.press(START));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("says when the outline crosses itself", async () => {
    await open({ value: BOW_TIE });
    expect(hint()).toBe(CROSSING);
    expect(screen.getByRole("status")).toHaveClass("text-destructive");
  });

  it("starts with a square without a pointer", async () => {
    const { map, last } = await open({ defaultCenter: START });
    expect(isShown("Start with a square")).toBe(true);
    await act(async () => { fireEvent.click(button("Start with a square")); });
    expect(last()).toHaveLength(4);
    expect(areaProblem(last())).toBeNull();
    // The new marker gets the focus an animation frame after it is made.
    await vi.waitFor(() => expect(corner(1)).toHaveFocus());
    expect(middles()).toHaveLength(4);
    expect(isShown("Start with a square")).toBe(false);
    expect(map.moves).toEqual([]);
  });

  it("takes a value whose last corner repeats the first", async () => {
    const { onChange } = await open({ value: [...SQUARE, SQUARE[0]!] });
    expect(corners()).toHaveLength(4);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("dragging", () => {
  it("moves a corner with the shape following live, and one onChange at the end", async () => {
    const { map, onChange } = await open({ value: SQUARE });
    const marker = corner(2) as Marker, there = { lat: 52.0123456789, lng: 5.12 };
    act(() => { marker.dispatchEvent(new Event("gmp-dragstart")); marker.dragTo(there); });
    expect(drawn(map)[1]).toEqual(there);
    expect(onChange).not.toHaveBeenCalled();
    act(() => { marker.dispatchEvent(new Event("gmp-dragend")); });
    expect(onChange.mock.calls).toEqual([[[SQUARE[0], { lat: 52.012346, lng: 5.12 }, SQUARE[2], SQUARE[3]]]]);
    expect(corner(2)).toHaveAttribute("aria-pressed", "true");
    expect(map.moves).toEqual([]);
  });

  it("says that the outline crosses itself while it does", async () => {
    await open({ value: SQUARE });
    const marker = corner(2) as Marker;
    act(() => { marker.dispatchEvent(new Event("gmp-dragstart")); marker.dragTo({ lat: 52.03, lng: 4.95 }); });
    expect(hint()).toBe(CROSSING);
    act(() => { marker.dragTo({ lat: 52, lng: 5.12 }); });
    expect(hint()).not.toBe(CROSSING);
  });

  it("drags a new corner out of the middle of a side", async () => {
    const { map, onChange } = await open({ value: SQUARE });
    const marker = middle(4, 1) as Marker, there = { lat: 52.03, lng: 4.95 };
    act(() => { marker.dispatchEvent(new Event("gmp-dragstart")); marker.dragTo(there); });
    expect(drawn(map)).toEqual([...SQUARE, there]);
    expect(corners()).toHaveLength(4);
    act(() => { marker.dispatchEvent(new Event("gmp-dragend")); });
    expect(onChange.mock.calls).toEqual([[[...SQUARE, there]]]);
    expect(corner(5, 5)).toHaveAttribute("aria-pressed", "true");
  });

  it("puts a corner back when the parent ignores the change", async () => {
    const { map, onChange } = await open({ value: SQUARE, accept: () => undefined });
    drag(corner(2), { lat: 52.01, lng: 5.12 });
    drag(middle(1, 2), { lat: 51.9, lng: 5.05 });
    expect(onChange).toHaveBeenCalledTimes(2);
    expect((corner(2) as Marker).position).toEqual(SQUARE[1]);
    expect(roundPoint((middle(1, 2) as Marker).position)).toEqual(roundPoint(sideMiddle(SQUARE[0]!, SQUARE[1]!)));
    expect(drawn(map)).toEqual(SQUARE);
  });

  it("drops the drag when another shape arrives in the middle of it", async () => {
    const { map, onChange } = await open({ value: SQUARE });
    const marker = corner(2) as Marker;
    act(() => { marker.dispatchEvent(new Event("gmp-dragstart")); marker.dragTo({ lat: 52.01, lng: 5.12 }); });
    act(() => setValue(FAR));
    act(() => { marker.dragTo({ lat: 52.02, lng: 5.12 }); marker.dispatchEvent(new Event("gmp-dragend")); });
    expect(onChange).not.toHaveBeenCalled();
    expect(drawn(map)).toEqual(FAR);
    expect((corner(2) as Marker).position).toEqual(FAR[1]);
  });
});

describe("a drag that is disturbed", () => {
  const begin = (marker: HTMLElement, there: LatLng) => act(() => { marker.dispatchEvent(new Event("gmp-dragstart")); (marker as Marker).dragTo(there); });
  const end = (marker: HTMLElement) => act(() => { marker.dispatchEvent(new Event("gmp-dragend")); });

  it("keeps the middle handle that is being dragged, also without room for it", async () => {
    const { map, onChange } = await open({ value: SQUARE });
    const marker = middle(1, 2), there = { lat: 51.95, lng: 5.05 };
    begin(marker, there);
    act(() => map.setZoom(9));
    expect(marker.isConnected).toBe(true);
    end(marker);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(corners()).toHaveLength(5);
  });

  it("ends when the map is made again for another theme", async () => {
    const { onChange } = await open({ value: SQUARE });
    begin(corner(2), { lat: 52.01, lng: 5.2 });
    await goDark();
    expect(FakeMap.created).toHaveLength(2);
    const map = FakeMap.created[1]!;
    expect(drawn(map)).toEqual(SQUARE);
    act(() => map.press({ lat: 51.99, lng: 5.05 }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("gives way to another change", async () => {
    const { onChange } = await open({ value: SQUARE });
    const marker = corner(2);
    begin(marker, { lat: 52.01, lng: 5.2 });
    fireEvent.keyDown(marker, { key: "Delete" });
    expect(onChange.mock.calls).toEqual([[[SQUARE[0], SQUARE[2], SQUARE[3]]]]);
    act(() => (marker as Marker).dragTo({ lat: 52.02, lng: 5.2 }));
    end(marker);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect((marker as Marker).position).toEqual(SQUARE[2]);
    begin(marker, { lat: 52.01, lng: 5.2 });
    fireEvent.click(button("Undo"));
    act(() => (marker as Marker).dragTo({ lat: 52.02, lng: 5.2 }));
    end(marker);
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(SQUARE);
  });
});

describe("focus", () => {
  it("goes to the new corner of the closing side, also when its halves are short", async () => {
    // Side 4-1 is about 73 px high at zoom 11: room for its own handle, but not for two on its halves.
    const flat = [{ lat: 52, lng: 5 }, { lat: 52, lng: 5.3 }, { lat: 52.04, lng: 5.3 }, { lat: 52.04, lng: 5 }];
    const { map } = await open({ value: flat });
    act(() => map.setZoom(11.5));
    act(() => middle(4, 1).focus());
    fireEvent.keyDown(middle(4, 1), { key: "Enter" });
    await vi.waitFor(() => expect(corner(5, 5)).toHaveFocus());
    expect(corner(5, 5)).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("button", { name: "Add a corner between corners 5 and 1" })).toBeNull();
  });

  it("comes back to the same corner when the map is made again for another theme", async () => {
    await open({ value: SQUARE });
    act(() => corner(3).focus());
    await goDark();
    expect(FakeMap.created).toHaveLength(2);
    await vi.waitFor(() => expect(corner(3)).toHaveFocus());
  });

  it("comes back after the editor was off, but never out of another field", async () => {
    const tree = (isDisabled: boolean, value = SQUARE) => (
      <KitProvider locale="en-US" motion={false}><MapProvider apiKey="test" mapId="test">
        <input aria-label="Name" />
        <MapAreaEditor label="Zone" value={value} onChange={() => {}} isDisabled={isDisabled} />
      </MapProvider></KitProvider>
    );
    const { rerender } = render(tree(false));
    await act(async () => {});
    act(() => corner(4).focus());
    rerender(tree(true));
    rerender(tree(false));
    await vi.waitFor(() => expect(corner(4)).toHaveFocus());
    rerender(tree(true));
    act(() => screen.getByRole("textbox").focus());
    rerender(tree(true, []));
    rerender(tree(false, []));
    rerender(tree(false, SQUARE.slice(0, 3)));
    await act(async () => { await new Promise((done) => setTimeout(done, 50)); });
    expect(screen.getByRole("textbox")).toHaveFocus();
  });
});

describe("handles", () => {
  it("adds a corner in the middle of a side", async () => {
    const { last } = await open({ value: SQUARE });
    expect(middles()).toHaveLength(4);
    await act(async () => { fireEvent.click(middle(2, 3)); });
    expect(last()).toHaveLength(5);
    expect(last()[2]).toEqual(roundPoint(sideMiddle(SQUARE[1]!, SQUARE[2]!)));
    expect(corner(3, 5)).toHaveFocus();
    expect(corner(3, 5)).toHaveAttribute("aria-pressed", "true");
  });

  it("hides the middle handles first when there is no room, and follows the zoom", async () => {
    const { map } = await open({ value: SQUARE });
    act(() => map.setZoom(9));
    expect(corners()).toHaveLength(4);
    expect(middles()).toHaveLength(0);
    act(() => map.setZoom(12));
    expect(middles()).toHaveLength(4);
  });

  it("keeps the focus when the focused middle handle goes", async () => {
    const { map } = await open({ value: SQUARE });
    act(() => middle(3, 4).focus());
    act(() => map.setZoom(9));
    expect(corner(3)).toHaveFocus();
  });

  it("gives every handle a 48 px target", async () => {
    await open({ value: SQUARE });
    for (const handle of [...corners(), ...middles()]) expect(handle.querySelector("[data-kind]")).toHaveClass("size-(--size-step-12)");
  });

  it("explains the keys", async () => {
    await open({ value: SQUARE });
    expect(corner(1)).toHaveAccessibleDescription("Arrow keys move this corner, Delete removes it.");
    expect(middle(1, 2)).toHaveAccessibleDescription("Enter adds a corner here.");
  });
});

describe("selecting and removing", () => {
  it("shows Remove corner for a chosen corner only", async () => {
    const { last } = await open({ value: SQUARE });
    expect(isShown("Remove corner")).toBe(false);
    fireEvent.click(corner(2));
    expect(corner(2)).toHaveAttribute("aria-pressed", "true");
    expect(isShown("Remove corner")).toBe(true);
    act(() => button("Remove corner").focus());
    fireEvent.click(button("Remove corner"));
    expect(last()).toEqual([SQUARE[0], SQUARE[2], SQUARE[3]]);
    expect(isShown("Remove corner")).toBe(false);
    expect(corner(2, 3)).toHaveFocus();
  });

  it.each(["Delete", "Backspace"])("removes the focused corner with %s and never loses the focus", async (key) => {
    const { last } = await open({ value: SQUARE });
    act(() => corner(4).focus());
    expect(fireEvent.keyDown(corner(4), { key })).toBe(false);
    expect(last()).toEqual(SQUARE.slice(0, 3));
    expect(corner(3, 3)).toHaveFocus();
    fireEvent.keyDown(corner(3, 3), { key });
    fireEvent.keyDown(corner(2, 2), { key });
    expect(corner(1, 1)).toHaveFocus();
    fireEvent.keyDown(corner(1, 1), { key });
    expect(last()).toEqual([]);
    expect(button("Undo")).toHaveFocus();
  });

  it("clears the selection with Escape, from a corner and from the bar", async () => {
    await open({ value: SQUARE });
    const outside = vi.fn();
    document.addEventListener("keydown", outside);
    fireEvent.click(corner(2));
    fireEvent.keyDown(corner(2), { key: "Escape" });
    expect(corner(2)).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(corner(2));
    act(() => button("Remove corner").focus());
    fireEvent.keyDown(button("Remove corner"), { key: "Escape" });
    expect(corner(2)).toHaveAttribute("aria-pressed", "false");
    expect(corner(2)).toHaveFocus();
    expect(outside).not.toHaveBeenCalled();
    // With nothing chosen, Escape is for whatever is around the editor, such as a dialog.
    fireEvent.keyDown(corner(2), { key: "Escape" });
    expect(outside).toHaveBeenCalledTimes(1);
    document.removeEventListener("keydown", outside);
  });
});

describe("keyboard", () => {
  it.each([["ArrowLeft", -1, 0], ["ArrowRight", 1, 0], ["ArrowUp", 0, -1], ["ArrowDown", 0, 1]] as const)("moves a corner with %s, and the map stays still", async (key, x, y) => {
    const { map, last } = await open({ value: SQUARE });
    const small = roundPoint(offsetByPixels(SQUARE[1]!, x * 10, y * 10, map.zoom));
    expect(fireEvent.keyDown(corner(2), { key })).toBe(false);
    expect(last()[1]).toEqual(small);
    fireEvent.keyDown(corner(2), { key, shiftKey: true });
    expect(last()[1]).toEqual(roundPoint(offsetByPixels(small, x * 50, y * 50, map.zoom)));
    expect(corner(2)).toHaveAttribute("aria-pressed", "true");
    expect(map.moves).toEqual([]);
  });

  it("walks through the handles in the order of the outline, also after an insert", async () => {
    await open({ value: SQUARE });
    act(() => middle(1, 2).focus());
    await act(async () => { fireEvent.keyDown(middle(1, 2), { key: "Enter" }); });
    const names = [document.activeElement!.getAttribute("aria-label")];
    for (let step = 0; step < 3; step += 1) {
      fireEvent.keyDown(document.activeElement!, { key: "Tab" });
      names.push(document.activeElement!.getAttribute("aria-label"));
    }
    expect(names).toEqual(["Corner 2 of 5", "Add a corner between corners 2 and 3", "Corner 3 of 5", "Add a corner between corners 3 and 4"]);
    fireEvent.keyDown(document.activeElement!, { key: "Tab", shiftKey: true });
    expect(corner(3, 5)).toHaveFocus();
    expect([...corners(), ...middles()].filter(({ tabIndex }) => tabIndex === 0)).toEqual([corner(3, 5)]);
  });

  it("lets Tab leave after the last handle and before the first", async () => {
    await open({ value: SQUARE });
    act(() => middle(4, 1).focus());
    expect(fireEvent.keyDown(middle(4, 1), { key: "Tab" })).toBe(true);
    expect([...corners(), ...middles()].filter(({ tabIndex }) => tabIndex === 0)).toEqual([]);
    await act(async () => { await new Promise((done) => setTimeout(done, 5)); });
    expect(middle(4, 1).tabIndex).toBe(0);
    act(() => corner(1).focus());
    expect(fireEvent.keyDown(corner(1), { key: "Tab", shiftKey: true })).toBe(true);
  });

  it("leaves shortcuts alone, and stops Google's own keyboard dragging", async () => {
    const { onChange } = await open({ value: SQUARE });
    expect(fireEvent.keyDown(corner(1), { key: "ArrowLeft", altKey: true })).toBe(true);
    expect(fireEvent.keyDown(corner(1), { key: "Enter", altKey: true })).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
    expect(corner(1)).toHaveAttribute("aria-pressed", "false");
  });
});

describe("undo", () => {
  const undoAll = (limit = 300) => {
    let steps = 0;
    while (button("Undo").getAttribute("aria-disabled") !== "true" && steps < limit) { fireEvent.click(button("Undo")); steps += 1; }
    return steps;
  };

  it("goes back through every kind of change, clear included", async () => {
    const { map, last } = await open({ value: SQUARE });
    expect(button("Undo")).toHaveAttribute("aria-disabled", "true");
    drag(corner(1), { lat: 51.99, lng: 4.99 });
    const dragged = last();
    fireEvent.keyDown(corner(4), { key: "Delete" });
    const removed = last();
    fireEvent.click(button("Clear"));
    expect(last()).toEqual([]);
    expect(hint()).toBe(FIRST);
    act(() => map.press(START));
    fireEvent.click(button("Undo"));
    expect(last()).toEqual([]);
    fireEvent.click(button("Undo"));
    expect(last()).toEqual(removed);
    fireEvent.click(button("Undo"));
    expect(last()).toEqual(dragged);
    fireEvent.click(button("Undo"));
    expect(last()).toEqual(SQUARE);
    expect(button("Undo")).toHaveAttribute("aria-disabled", "true");
    expect(map.moves).toEqual([]);
  });

  it("remembers at least 50 steps, and takes a held key as one", async () => {
    const { last } = await open({ value: SQUARE });
    for (let step = 0; step < 60; step += 1) fireEvent.keyDown(corner(2), { key: "ArrowRight" });
    for (let step = 0; step < 30; step += 1) fireEvent.keyDown(corner(2), { key: "ArrowRight", repeat: true });
    expect(undoAll()).toBe(60);
    expect(last()).toEqual(SQUARE);
  });

  it("survives a parent that gives back unrounded points", async () => {
    const raw = SQUARE.map(({ lat, lng }) => ({ lat: lat + 0.000000123456, lng: lng + 0.000000123456 }));
    const { map, last } = await open({ value: raw });
    drag(corner(1), { lat: 51.99, lng: 4.99 });
    drag(corner(2), { lat: 51.99, lng: 5.11 });
    expect(undoAll()).toBe(2);
    expect(last()).toEqual(SQUARE);
    expect(map.moves).toEqual([]);
  });

  it("survives a parent that rounds more than the Kit", async () => {
    const coarse = (value: number) => Math.round(value * 1e4) / 1e4;
    const { map, last } = await open({ value: SQUARE, accept: (next) => next.map(({ lat, lng }) => ({ lat: coarse(lat), lng: coarse(lng) })) });
    drag(corner(1), { lat: 51.987654, lng: 4.987654 });
    drag(corner(2), { lat: 51.987654, lng: 5.112345 });
    expect(undoAll()).toBe(2);
    expect(last()).toEqual(SQUARE);
    expect(map.moves).toEqual([]);
  });

  it("survives a parent that ignores a change", async () => {
    let isOpen = true;
    const { last } = await open({ value: SQUARE, accept: (next) => (isOpen ? next : undefined) });
    drag(corner(1), { lat: 51.99, lng: 4.99 });
    const kept = last();
    isOpen = false;
    drag(corner(2), { lat: 51.98, lng: 5.11 });
    fireEvent.click(button("Undo"));
    expect(last()).toEqual(SQUARE);
    isOpen = true;
    drag(corner(3), { lat: 52.07, lng: 5.12 });
    fireEvent.click(button("Undo"));
    expect(last()).toEqual(kept);
    fireEvent.click(button("Undo"));
    expect(last()).toEqual(SQUARE);
    expect(button("Undo")).toHaveAttribute("aria-disabled", "true");
  });

  it("does not bring back the corners of another area", async () => {
    await open({ value: SQUARE });
    drag(corner(1), { lat: 51.99, lng: 4.99 });
    act(() => setValue(FAR));
    expect(button("Undo")).toHaveAttribute("aria-disabled", "true");
  });

  it("keeps the focus on a button that has nothing left to do", async () => {
    const { onChange } = await open({ value: SQUARE });
    act(() => button("Clear").focus());
    fireEvent.click(button("Clear"));
    expect(button("Clear")).toHaveFocus();
    fireEvent.click(button("Clear"));
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe("value and camera", () => {
  it("opens with the whole area in view, and with a handle for every corner", async () => {
    render(<Harness value={SQUARE} />);
    await act(async () => {});
    const map = FakeMap.created[0]!;
    for (const point of SQUARE) {
      const { x, y } = map.pixels(point);
      expect(Math.abs(x)).toBeLessThan(400 - 24);
      expect(Math.abs(y)).toBeLessThan(300 - 24);
    }
    expect(corners()).toHaveLength(4);
  });

  it("follows a different shape from outside, but not the person's own edits", async () => {
    const { map } = await open({ value: SQUARE });
    drag(corner(1), { lat: 51.99, lng: 4.99 });
    act(() => setValue(SQUARE.map((point) => ({ ...point }))));
    expect(map.moves).toHaveLength(1);
    act(() => setValue(SQUARE.map((point) => ({ ...point }))));
    expect(map.moves).toHaveLength(1);
    act(() => setValue(FAR));
    expect(map.moves).toHaveLength(2);
    expect(Math.abs(map.center.lat - 55.03)).toBeLessThan(0.1);
    act(() => setValue([]));
    expect(map.moves).toHaveLength(2);
    expect(hint()).toBe(FIRST);
  });

  it("knows its own edits when a slow parent hands them back later", async () => {
    const seen: LatLng[][] = [];
    const { map } = await open({ value: SQUARE, accept: (next) => { seen.push(next); return undefined; } });
    fireEvent.keyDown(corner(1), { key: "ArrowUp" });
    fireEvent.keyDown(corner(1), { key: "ArrowDown" });
    act(() => setValue(seen[0]!));
    act(() => setValue(seen[1]!));
    expect(map.moves).toEqual([]);
    expect(button("Undo")).not.toHaveAttribute("aria-disabled");
  });

  it("starts at defaultCenter, or else at the other areas, which cannot be changed", async () => {
    const { map, unmount } = await open({ defaultCenter: START, others: [{ id: "far", label: "Far", points: FAR, tone: 2 }] });
    expect(map.center).toEqual(START);
    unmount();
    render(<Harness others={[{ id: "far", label: "Far", points: FAR }]} />);
    await act(async () => {});
    expect(Math.abs(map.center.lat - 55.03)).toBeLessThan(0.1);
    expect(screen.getByRole("img", { name: "Far" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Far" })).toBeNull();
  });

  it("only shows the area when it is disabled", async () => {
    const { map, onChange } = await open({ value: SQUARE, isDisabled: true });
    expect(corners()).toHaveLength(0);
    expect(middles()).toHaveLength(0);
    expect(button("Undo")).toBeDisabled();
    expect(button("Clear")).toBeDisabled();
    act(() => map.press(START));
    expect(onChange).not.toHaveBeenCalled();
    expect(hint()).toBe("");
    expect(drawn(map)).toEqual(SQUARE);
  });

  it("turns off zooming with a double press, and leaves it on for the next map", async () => {
    const { map, unmount } = await open();
    expect(map.options.disableDoubleClickZoom).toBe(true);
    unmount();
    expect(map.options.disableDoubleClickZoom).toBe(false);
  });

  it("passes the gestures on", async () => {
    const { map } = await open({ gestures: "greedy" });
    expect(map.options.gestureHandling).toBe("greedy");
  });

  it("works in strict mode, where effects run twice", async () => {
    const onChange = vi.fn();
    render(<StrictMode><Harness value={SQUARE} onChange={onChange} /></StrictMode>);
    await act(async () => {});
    drag(corner(1), { lat: 51.99, lng: 4.99 });
    expect(onChange).toHaveBeenCalledTimes(1);
    fireEvent.click(button("Undo"));
    expect(onChange).toHaveBeenLastCalledWith(SQUARE);
    expect(button("Undo")).toHaveAttribute("aria-disabled", "true");
  });

  it("keeps working around the 180th meridian", async () => {
    const zone = [{ lat: -17, lng: 179.95 }, { lat: -17, lng: -179.95 }, { lat: -16.95, lng: -179.95 }, { lat: -16.95, lng: 179.95 }];
    const { map, last } = await open({ value: zone });
    expect(Math.abs(map.center.lng)).toBeGreaterThan(179.9);
    expect(hint()).toBe(CHANGE);
    act(() => map.press({ lat: -17.01, lng: 180 }));
    expect(last()).toHaveLength(5);
    expect(last()[1]).toEqual({ lat: -17.01, lng: 180 });
  });
});
