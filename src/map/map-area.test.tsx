// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../providers/kit-provider";
import { FakeMap, installFakeGoogleMaps, stubLayout } from "./__fixtures__/fake-google-maps";
import { labelPoint } from "./area-geometry";
import { resetGoogleMapsLoader } from "./google-loader";
import { MapArea, type MapAreaProps } from "./map-area";
import { resetMapPool } from "./map-pool";
import { MapProvider } from "./map-provider";
import { MapView } from "./map-view";

const ZONE = [{ lat: 52, lng: 5 }, { lat: 52, lng: 5.04 }, { lat: 52.03, lng: 5.04 }, { lat: 52.03, lng: 5 }];
let undo: (() => void)[] = [];
beforeEach(() => { undo = [installFakeGoogleMaps(), stubLayout()]; });
afterEach(() => {
  cleanup();
  resetMapPool();
  resetGoogleMapsLoader();
  for (const restore of undo) restore();
});

const onMapPress = vi.fn();
const tree = (props: Partial<MapAreaProps> | null) => (
  <KitProvider motion={false}><MapProvider apiKey="test" mapId="test"><MapView label="Zones" defaultCenter={ZONE[0]!} onPress={onMapPress}>{props ? <MapArea points={ZONE} label="North" {...props} /> : null}</MapView></MapProvider></KitProvider>
);
const polygons = () => [...FakeMap.created[0]!.polygons];
const markers = () => [...FakeMap.created[0]!.markers];
async function show(props: Partial<MapAreaProps> = {}) {
  onMapPress.mockClear();
  const view = render(tree(props));
  await act(async () => {});
  return view;
}

describe("MapArea", () => {
  it("draws one shape with a lighter edge, in the colour of its tone", async () => {
    // jsdom has no canvas, so a token comes back as it stands in the style.
    document.documentElement.style.setProperty("--chart-cat-3", "gold");
    document.documentElement.style.setProperty("--background-raised", "white");
    await show({ tone: 3 });
    const [edge, shape] = polygons();
    expect(polygons()).toHaveLength(2);
    expect(shape!.options).toMatchObject({ paths: ZONE, strokeColor: "gold", fillColor: "gold", clickable: false });
    expect(edge!.options).toMatchObject({ paths: ZONE, strokeColor: "white", clickable: false, fillOpacity: 0 });
    expect(edge!.options.strokeWeight).toBeGreaterThan(shape!.options.strokeWeight!);
    expect(edge!.options.zIndex).toBeLessThan(shape!.options.zIndex!);
    expect(shape!.options).not.toHaveProperty("editable");
    document.documentElement.removeAttribute("style");
  });

  it("puts its name inside the shape, as a picture that lets presses through", async () => {
    await show();
    const name = screen.getByRole("img", { name: "North" });
    expect(name).not.toHaveAttribute("tabindex");
    expect(name).not.toHaveAttribute("aria-pressed");
    expect(screen.getByText("North")).toBeInTheDocument();
    expect(markers()[0]!.position).toEqual(labelPoint(ZONE));
    expect(name.firstElementChild!.firstElementChild).toHaveClass("pointer-events-none");
  });

  it("can go without its name", async () => {
    await show({ showLabel: false });
    expect(markers()).toEqual([]);
    expect(polygons()).toHaveLength(2);
  });

  it("is a button on its shape and on its name", async () => {
    const onPress = vi.fn();
    const { rerender } = await show({ onPress });
    const button = screen.getByRole("button", { name: "North" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(button);
    act(() => polygons()[1]!.press());
    act(() => button.focus());
    expect(button).toHaveFocus();
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.keyDown(button, { key: " " });
    expect(onPress).toHaveBeenCalledTimes(4);
    expect(onMapPress).not.toHaveBeenCalled();
    rerender(tree({ onPress, isSelected: true }));
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveFocus();
  });

  it("stays reachable when its name is hidden", async () => {
    const onPress = vi.fn();
    await show({ onPress, showLabel: false });
    fireEvent.click(screen.getByRole("button", { name: "North" }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[data-slot="map-area-label"]')).toHaveClass("opacity-0");
  });

  it("changes the same shape instead of making a new one", async () => {
    const { rerender } = await show();
    const before = polygons(), marker = markers()[0]!;
    rerender(tree({ points: ZONE.map((point) => ({ ...point })) }));
    rerender(tree({ points: ZONE.slice(1), isSelected: true, tone: 2 }));
    expect(polygons()).toEqual(before);
    expect(markers()).toEqual([marker]);
    expect(before.map(({ options }) => options.paths)).toEqual([ZONE.slice(1), ZONE.slice(1)]);
    expect(marker.zIndex).toBeGreaterThan(0);
  });

  it("copes with no points, and takes everything away", async () => {
    const { rerender } = await show({ points: [] });
    expect(markers()).toEqual([]);
    rerender(tree({}));
    expect(markers()).toHaveLength(1);
    rerender(tree(null));
    expect(polygons()).toEqual([]);
    expect(markers()).toEqual([]);
  });

  it("leaves nothing behind in strict mode", async () => {
    render(<StrictMode>{tree({})}</StrictMode>);
    await act(async () => {});
    const alive = FakeMap.created.flatMap((map) => [...map.polygons]);
    expect(alive).toHaveLength(2);
    expect(alive[1]!.options.paths).toEqual(ZONE);
  });
});
