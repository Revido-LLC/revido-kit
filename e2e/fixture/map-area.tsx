import { useState } from "react";
import { createRoot } from "react-dom/client";
import { FakeMap, installFakeGoogleMaps } from "../../src/map/__fixtures__/fake-google-maps";
import { MapArea, MapAreaEditor, MapProvider, MapView, type LatLng } from "../../src/map";
import { KitProvider } from "../../src/providers/kit-provider";
import "./style.css";

const CENTER = { lat: 52.37, lng: 4.9 };
const NORTH = [{ lat: 52.38, lng: 4.88 }, { lat: 52.38, lng: 4.93 }, { lat: 52.4, lng: 4.93 }, { lat: 52.4, lng: 4.88 }];
const SOUTH = [{ lat: 52.38, lng: 4.88 }, { lat: 52.38, lng: 4.93 }, { lat: 52.36, lng: 4.94 }, { lat: 52.355, lng: 4.89 }];

/** `?drawn` starts with an area; `?theme=dark`; `?dir=rtl`; `?disabled`; `?state=missing-key`. */
const params = new URLSearchParams(location.search);
const hasKey = params.get("state") !== "missing-key";
if (hasKey) installFakeGoogleMaps();
if (params.get("theme") === "dark") document.documentElement.classList.add("dark");
document.documentElement.dir = params.get("dir") ?? "ltr";
Object.assign(window, { fakeMaps: () => FakeMap.created });

function Page() {
  const [selected, setSelected] = useState<string | null>(null);
  const [points, setPoints] = useState<readonly LatLng[]>(params.has("drawn") ? SOUTH : []);
  const [changes, setChanges] = useState(0);
  const change = (next: LatLng[]) => { setPoints(next); setChanges((count) => count + 1); };
  return (
    <main className="flex min-h-dvh flex-col gap-6 bg-background p-4 text-foreground">
      <h1 className="text-sm font-semibold">Delivery zones</h1>
      <h2 className="text-xs font-medium">Draw</h2>
      <div data-test="editor" className="flex h-(--size-step-128)">
        <MapAreaEditor label="Zone South" value={points} onChange={change} defaultCenter={CENTER} tone={2} others={[{ id: "north", label: "North", points: NORTH, tone: 4 }]} isDisabled={params.has("disabled")} />
      </div>
      <h2 className="text-xs font-medium">Choose</h2>
      <div data-test="view" className="flex h-(--size-step-96)">
        <MapView label="Zones" defaultCenter={CENTER} fitTo={[...NORTH, ...SOUTH]}>
          <MapArea points={NORTH} label="North" tone={4} isSelected={selected === "north"} onPress={() => setSelected("north")} />
          <MapArea points={SOUTH} label="South, with a long name that does not fit" tone={2} showLabel={!params.has("quiet")} isSelected={selected === "south"} onPress={() => setSelected("south")} />
        </MapView>
      </div>
      <output data-test="points" className="text-xs break-all">{JSON.stringify(points)}</output>
      <output data-test="changes" className="text-xs">{changes}</output>
      <output data-test="selected" className="text-xs">{selected}</output>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <KitProvider locale={params.get("dir") === "rtl" ? "ar" : "en-US"}>
    <MapProvider apiKey={hasKey ? "test" : undefined} mapId="test"><Page /></MapProvider>
  </KitProvider>,
);
