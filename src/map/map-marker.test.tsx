// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../providers/kit-provider";
import { FakeMap, installFakeGoogleMaps, stubLayout } from "./__fixtures__/fake-google-maps";
import { resetGoogleMapsLoader } from "./google-loader";
import { MapMarker, type MapMarkerProps } from "./map-marker";
import { resetMapPool } from "./map-pool";
import { MapProvider } from "./map-provider";
import { MapView } from "./map-view";

const AT = { lat: 52.37, lng: 4.9 };
let undo: (() => void)[] = [];
beforeEach(() => { undo = [installFakeGoogleMaps(), stubLayout()]; });
afterEach(() => {
  cleanup();
  resetMapPool();
  resetGoogleMapsLoader();
  for (const restore of undo) restore();
});

const tree = (props: Partial<MapMarkerProps>) => (
  <KitProvider motion={false}><MapProvider apiKey="test" mapId="test"><MapView label="Stops" defaultCenter={AT}><MapMarker position={AT} label="Bakery" {...props} /></MapView></MapProvider></KitProvider>
);
async function show(props: Partial<MapMarkerProps> = {}) {
  const view = render(tree(props));
  await act(async () => {});
  return { ...view, marker: [...FakeMap.created[0]!.markers][0]! };
}

describe("MapMarker", () => {
  it("is a named button that says whether it is chosen", async () => {
    const onPress = vi.fn();
    const { rerender, marker } = await show({ number: 3, onPress });
    const button = screen.getByRole("button", { name: "3. Bakery" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(button).toHaveAttribute("title", "3. Bakery");
    expect(button.querySelector("[data-tone]")).toHaveClass("min-h-(--size-step-12)", "min-w-(--size-step-12)");
    fireEvent.click(button);
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(marker.zIndex).toBeNull();
    rerender(tree({ number: 3, onPress, isSelected: true }));
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(marker.zIndex).toBeGreaterThan(0);
    expect(screen.getByText("Bakery")).toBeInTheDocument();
  });

  it.each(["Enter", " "])("answers the %j key", async (key) => {
    const onPress = vi.fn();
    await show({ onPress });
    const button = screen.getByRole("button", { name: "Bakery" });
    act(() => button.focus());
    expect(button).toHaveFocus();
    fireEvent.keyDown(button, { key });
    fireEvent.keyUp(button, { key });
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("is a picture without onPress", async () => {
    await show({ number: 1 });
    const picture = screen.getByRole("img", { name: "1. Bakery" });
    expect(picture).not.toHaveAttribute("tabindex");
    expect(screen.queryByRole("button", { name: "1. Bakery" })).toBeNull();
  });

  it("moves without being made again", async () => {
    const { rerender, marker } = await show();
    rerender(tree({ position: { lat: 1, lng: 2 } }));
    expect([...FakeMap.created[0]!.markers]).toEqual([marker]);
    expect(marker.position).toEqual({ lat: 1, lng: 2 });
  });

  it("belongs inside a map", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<MapMarker position={AT} label="Bakery" />)).toThrow("<MapView>");
    vi.restoreAllMocks();
  });
});
