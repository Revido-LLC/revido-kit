// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { KitProvider } from "../providers/kit-provider";
import { FakeMap, installFakeGoogleMaps, stubLayout } from "./__fixtures__/fake-google-maps";
import { resetGoogleMapsLoader } from "./google-loader";
import { resetMapPool } from "./map-pool";
import { MapProvider } from "./map-provider";
import { MapRoute, type MapRouteProps } from "./map-route";
import { MapView } from "./map-view";

let undo: (() => void)[] = [];
beforeEach(() => { undo = [installFakeGoogleMaps(), stubLayout()]; });
afterEach(() => {
  cleanup();
  resetMapPool();
  resetGoogleMapsLoader();
  for (const restore of undo) restore();
});

const tree = (props: MapRouteProps) => (
  <KitProvider motion={false}><MapProvider apiKey="test" mapId="test"><MapView label="Route" defaultCenter={{ lat: 52, lng: 5 }}><MapRoute {...props} /></MapView></MapProvider></KitProvider>
);
const lines = () => [...FakeMap.created[0]!.lines];
async function show(props: MapRouteProps) {
  const view = render(tree(props));
  await act(async () => {});
  return view;
}

describe("MapRoute", () => {
  it("does not draw again for the same points in a new array, and does for others", async () => {
    const { rerender } = await show({ path: [{ lat: 52, lng: 5 }, { lat: 53, lng: 6 }] });
    const drawn = lines();
    expect(drawn).toHaveLength(2);
    rerender(tree({ path: [{ lat: 52, lng: 5 }, { lat: 53, lng: 6 }] }));
    const again = lines();
    expect(again[0]).toBe(drawn[0]);
    expect(again[1]).toBe(drawn[1]);
    rerender(tree({ path: [{ lat: 52, lng: 5 }, { lat: 54, lng: 6 }] }));
    expect(lines()).toHaveLength(2);
    expect(lines()[0]).not.toBe(drawn[0]);
    expect(lines()[1]!.options.path.at(-1)).toEqual({ lat: 54, lng: 6 });
  });

  it("draws an encoded path", async () => {
    await show({ path: "_p~iF~ps|U_ulLnnqC_mqNvxq`@" });
    expect(lines()[0]!.options.path).toHaveLength(3);
    expect(lines()[0]!.options.path[0]).toEqual({ lat: 38.5, lng: -120.2 });
  });

  it("takes its lines away", async () => {
    const { rerender } = await show({ path: [{ lat: 52, lng: 5 }] });
    rerender(<KitProvider motion={false}><MapProvider apiKey="test" mapId="test"><MapView label="Route" defaultCenter={{ lat: 52, lng: 5 }} /></MapProvider></KitProvider>);
    expect(lines()).toEqual([]);
  });
});
