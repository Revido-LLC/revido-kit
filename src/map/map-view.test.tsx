// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../providers/kit-provider";
import { FakeMap, installFakeGoogleMaps, stubLayout } from "./__fixtures__/fake-google-maps";
import { resetGoogleMapsLoader } from "./google-loader";
import { MapMarker } from "./map-marker";
import { resetMapPool } from "./map-pool";
import { MapProvider } from "./map-provider";
import { MapRoute } from "./map-route";
import { MapView, type MapViewProps } from "./map-view";

const START = { lat: 52.37, lng: 4.9 };
const STOPS = [{ lat: 52.36, lng: 4.88 }, { lat: 52.38, lng: 4.92 }];

let undo: (() => void)[] = [];
beforeEach(() => { undo = [installFakeGoogleMaps(), stubLayout()]; });
afterEach(() => {
  cleanup();
  resetMapPool();
  resetGoogleMapsLoader();
  for (const restore of undo.reverse()) restore();
  vi.unstubAllGlobals();
});

const page = (content: ReactNode) => (
  <div><KitProvider locale="en-US" motion={false}><MapProvider apiKey="test" mapId="test">{content}</MapProvider></KitProvider></div>
);
const view = (props: Partial<MapViewProps> = {}) => <MapView label="Stops" defaultCenter={START} {...props} />;
const settle = () => act(async () => {});
const map = () => FakeMap.created[0]!;
const alive = (of: FakeMap) => [of.markers.size, of.lines.size, of.layers.size, of.listeners.size];

describe("MapView", () => {
  it("creates the map only once it has a size, and one map per place", async () => {
    undo.push(stubLayout(0, 0));
    const resized: (() => void)[] = [];
    vi.stubGlobal("ResizeObserver", class { constructor(run: () => void) { resized.push(run); } observe() {} unobserve() {} disconnect() {} });
    render(page(view()));
    await settle();
    expect(FakeMap.created).toHaveLength(0);
    undo.push(stubLayout());
    act(() => { for (const run of resized) run(); });
    expect(FakeMap.created).toHaveLength(1);
    expect(map().center).toEqual(START);
    expect(map().zoom).toBe(12);
    // Hidden and shown again, as in a tab: the same map.
    undo.push(stubLayout(0, 0));
    act(() => { for (const run of resized) run(); });
    undo.push(stubLayout());
    act(() => { for (const run of resized) run(); });
    expect(FakeMap.created).toHaveLength(1);
  });

  /** Plays the browser: `show` and `hide` change the size at once, and `report` tells the map about it, as a real observer does later. */
  function box() {
    const resized: (() => void)[] = [];
    vi.stubGlobal("ResizeObserver", class { constructor(run: () => void) { resized.push(run); } observe() {} unobserve() {} disconnect() {} });
    return { hide: () => undo.push(stubLayout(0, 0)), show: () => undo.push(stubLayout()), report: () => act(() => { for (const run of resized) run(); }) };
  }

  it("shows new points that arrive in the moment the map is hidden, once it is back", async () => {
    const { hide, show, report } = box();
    const { rerender } = render(page(view({ fitTo: STOPS })));
    await settle();
    // The size is gone already, but the browser reports that only after React is done.
    hide();
    rerender(page(view({ fitTo: STOPS.map(({ lat, lng }) => ({ lat: lat - 1, lng })) })));
    report();
    show();
    report();
    expect(map().center.lat).toBeCloseTo(51.37, 1);
    expect(map().zoom).toBe(12);
  });

  it("creates no map for a place that was hidden before Google's code arrived", async () => {
    const { hide, show, report } = box();
    let arrive!: () => void;
    const arrived = new Promise<void>((resolve) => { arrive = resolve; });
    const maps = window.google.maps;
    const importLibrary = maps.importLibrary;
    maps.importLibrary = (async (name: string) => { await arrived; return importLibrary(name); }) as typeof importLibrary;
    render(page(view()));
    await settle();
    hide();
    report();
    await act(async () => arrive());
    expect(FakeMap.created).toHaveLength(0);
    show();
    report();
    expect(FakeMap.created).toHaveLength(1);
  });

  it("waits with the map for a new colour scheme until it is visible again", async () => {
    const { hide, show, report } = box();
    const { container } = render(page(view()));
    await settle();
    act(() => map().moveCamera({ center: STOPS[0], zoom: 9 }));
    hide();
    report();
    await act(async () => { (container.firstElementChild as HTMLElement).style.colorScheme = "dark"; });
    expect(FakeMap.created).toHaveLength(1);
    show();
    report();
    expect(FakeMap.created).toHaveLength(2);
    expect(FakeMap.created[1]!.options.colorScheme).toBe("DARK");
    expect(FakeMap.created[1]!.center).toEqual(STOPS[0]);
  });

  it("shows new points on the map of a new colour scheme when both changed while it was hidden", async () => {
    const { hide, show, report } = box();
    const { container, rerender } = render(page(view({ fitTo: STOPS })));
    await settle();
    hide();
    report();
    rerender(page(view({ fitTo: STOPS.map(({ lat, lng }) => ({ lat: lat - 1, lng })) })));
    await act(async () => { (container.firstElementChild as HTMLElement).style.colorScheme = "dark"; });
    show();
    report();
    expect(FakeMap.created).toHaveLength(2);
    expect(FakeMap.created[1]!.center.lat).toBeCloseTo(51.37, 1);
  });

  it("fits again while its frame grows, until someone moves the map", async () => {
    const { report } = box();
    undo.push(stubLayout(8, 300));
    render(page(view({ fitTo: STOPS })));
    await settle();
    expect(map().zoom).toBeLessThan(12);
    undo.push(stubLayout());
    report();
    expect(map().zoom).toBe(12);
    const moves = map().moves.length;
    report();
    expect(map().moves).toHaveLength(moves);
    act(() => map().moveCamera({ center: START, zoom: 5 }));
    undo.push(stubLayout(800, 600));
    report();
    expect(map().zoom).toBe(5);
  });

  it("keeps one clean map in strict mode, where effects run twice", async () => {
    const { unmount } = render(<StrictMode>{page(view({ fitTo: [{ lat: 51.92, lng: 4.48 }], onPress: () => {}, showTraffic: true, children: <><MapMarker position={STOPS[0]!} label="Stop" onPress={() => {}} /><MapRoute path={STOPS} /></> }))}</StrictMode>);
    await settle();
    expect(FakeMap.created).toHaveLength(1);
    expect(alive(map())).toEqual([1, 2, 1, 1]);
    expect(map().center.lng).toBeCloseTo(4.48, 5);
    unmount();
    expect(alive(map())).toEqual([0, 0, 0, 0]);
  });

  it("moves for new points only, not for the same points in a new array", async () => {
    const { rerender } = render(page(view({ fitTo: STOPS })));
    await settle();
    const moves = map().moves.length;
    expect(map().center.lng).toBeCloseTo(4.9, 5);
    rerender(page(view({ fitTo: STOPS.map((stop) => ({ ...stop })) })));
    expect(map().moves).toHaveLength(moves);
    rerender(page(view({ fitTo: [{ lat: 51.92, lng: 4.48 }] })));
    expect(map().moves).toHaveLength(moves + 1);
    expect(map().center.lat).toBeCloseTo(51.92, 2);
    expect(map().zoom).toBe(15);
  });

  it("zooms with its buttons and brings the points back", async () => {
    render(page(view({ fitTo: STOPS })));
    await settle();
    const zoom = map().zoom;
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(map().zoom).toBe(zoom + 1);
    fireEvent.click(screen.getByRole("button", { name: "Zoom out" }));
    expect(map().zoom).toBe(zoom);
    act(() => map().moveCamera({ center: { lat: 0, lng: 0 }, zoom: 3 }));
    fireEvent.click(screen.getByRole("button", { name: "Fit to view" }));
    expect(map().zoom).toBe(zoom);
    expect(map().center.lng).toBeCloseTo(4.9, 5);
  });

  it("has nothing to fit without points", async () => {
    render(page(view()));
    await settle();
    expect(screen.queryByRole("button", { name: "Fit to view" })).toBeNull();
  });

  it("makes a new map at the same place when light and dark change, with everything on it", async () => {
    const content = view({ fitTo: STOPS, onPress: () => {}, showTraffic: true, children: <><MapMarker position={STOPS[0]!} label="Stop" /><MapRoute path={STOPS} /></> });
    const { container } = render(page(content));
    await settle();
    act(() => map().moveCamera({ center: { lat: 52.1, lng: 5.1 }, zoom: 9 }));
    const drawn = alive(map());
    // The Kit's CSS sets this property with `.dark`; jsdom loads no CSS.
    const root = container.firstElementChild as HTMLElement;
    await act(async () => { root.style.colorScheme = "dark"; });
    expect(FakeMap.created).toHaveLength(2);
    const dark = FakeMap.created[1]!;
    expect([map().options.colorScheme, dark.options.colorScheme]).toEqual(["LIGHT", "DARK"]);
    expect(dark.center).toEqual({ lat: 52.1, lng: 5.1 });
    expect(dark.zoom).toBe(9);
    expect(alive(map())).toEqual([0, 0, 0, 0]);
    expect(alive(dark)).toEqual(drawn);
    await act(async () => { root.style.colorScheme = "light"; });
    expect(FakeMap.created).toHaveLength(2);
    expect(alive(map())).toEqual(drawn);
  });

  it("uses one map for 20 visits and leaves nothing behind", async () => {
    for (let visit = 0; visit < 20; visit++) {
      const { unmount } = render(page(view({
        fitTo: STOPS, onPress: () => {}, showTraffic: true,
        children: <>{STOPS.map((stop, index) => <MapMarker key={index} position={stop} label="Stop" number={index + 1} onPress={() => {}} />)}<MapRoute path={STOPS} /></>,
      })));
      await settle();
      expect(alive(map())).toEqual([2, 2, 1, 1]);
      unmount();
      expect(alive(map())).toEqual([0, 0, 0, 0]);
      expect(map().element.children).toHaveLength(0);
      expect(map().options.draggableCursor).toBeNull();
    }
    expect(FakeMap.created).toHaveLength(1);
  });

  it("gives a reused map its own start and gestures", async () => {
    const { unmount } = render(page(view({ gestures: "greedy" })));
    await settle();
    expect(map().options.gestureHandling).toBe("greedy");
    unmount();
    render(page(view({ defaultCenter: STOPS[0], defaultZoom: 8 })));
    await settle();
    expect(FakeMap.created).toHaveLength(1);
    expect(map().center).toEqual(STOPS[0]);
    expect(map().zoom).toBe(8);
    expect(map().options.gestureHandling).toBe("cooperative");
  });

  it("creates two maps for two open places", async () => {
    render(page(<>{view()}{view({ label: "Depot" })}</>));
    await settle();
    expect(FakeMap.created).toHaveLength(2);
  });

  it("reports a press, rounded, to the latest handler without listening again", async () => {
    const first = vi.fn(), second = vi.fn();
    const { rerender } = render(page(view({ onPress: first })));
    await settle();
    const [listener] = map().listeners;
    rerender(page(view({ onPress: second })));
    expect([...map().listeners]).toEqual([listener]);
    act(() => map().press({ lat: 1.23456789, lng: 2.3456789 }));
    expect(first).not.toHaveBeenCalled();
    expect(second.mock.calls).toEqual([[{ lat: 1.234568, lng: 2.345679 }]]);
    rerender(page(view()));
    expect(map().listeners.size).toBe(0);
  });

  it("shows live traffic only when asked", async () => {
    const { rerender } = render(page(view({ showTraffic: true })));
    await settle();
    expect(map().layers.size).toBe(1);
    rerender(page(view()));
    expect(map().layers.size).toBe(0);
  });

  it("replaces the map with a message when the key is refused", async () => {
    render(page(view({ children: <MapMarker position={START} label="Stop" /> })));
    await settle();
    act(() => (window as Window & { gm_authFailure?: () => void }).gm_authFailure!());
    expect(screen.getByRole("region", { name: "Stops" })).toHaveAttribute("data-status", "refused-key");
    expect(screen.getByText("The map isn't available")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("img", { name: "Stop" })).toBeNull();
    expect(alive(map())).toEqual([0, 0, 0, 0]);
  });
});
