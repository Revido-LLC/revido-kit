import { useState } from "react";
import { createRoot } from "react-dom/client";
import { FakeMap, installFakeGoogleMaps } from "../../src/map/__fixtures__/fake-google-maps";
import { MapMarker, MapPinPicker, MapProvider, MapRoute, MapSplit, MapView, type LatLng } from "../../src/map";
import { KitProvider } from "../../src/providers/kit-provider";
import "./style.css";

const STOPS = [
  { name: "Bakery", lat: 52.3731, lng: 4.8826 },
  { name: "Flower shop by the old harbour bridge", lat: 52.3681, lng: 4.9036 },
  { name: "Book store", lat: 52.3601, lng: 4.8896 },
];
const DEPOT = { lat: 52.3651, lng: 4.8756 };

/** `?state=` ready (default), loading (the spec answers for Google) or missing-key; `?theme=dark`; `?dir=rtl`; `?placed`; `?disabled`; `?large` (200% text); `?page=split`. */
const params = new URLSearchParams(location.search);
const state = params.get("state") ?? "ready";
if (state === "ready") installFakeGoogleMaps();
if (params.get("theme") === "dark") document.documentElement.classList.add("dark");
document.documentElement.dir = params.get("dir") ?? "ltr";
if (params.has("large")) document.documentElement.style.fontSize = "200%";
Object.assign(window, { fakeMaps: () => FakeMap.created });

function Page() {
  const [selected, setSelected] = useState<string | null>("Bakery");
  const [point, setPoint] = useState<LatLng | null>(params.has("placed") ? STOPS[0]! : null);
  return (
    <main className="flex min-h-dvh flex-col gap-6 bg-background p-4 text-foreground">
      <h1 className="text-sm font-semibold">Deliveries</h1>
      <h2 className="text-xs font-medium">Route</h2>
      <div data-test="map" className="flex h-(--size-step-96)">
        <MapView label="Stops" fitTo={STOPS} defaultCenter={DEPOT}>
          <MapRoute path={STOPS} />
          {STOPS.map((stop, index) => <MapMarker key={stop.name} position={stop} label={stop.name} number={index + 1} isSelected={selected === stop.name} onPress={() => setSelected(stop.name)} />)}
          <MapMarker position={DEPOT} label="Depot" tone="neutral" />
        </MapView>
      </div>
      <h2 className="text-xs font-medium">Entrance</h2>
      <div data-test="picker" className="flex h-(--size-step-120)">
        <MapPinPicker label="Entrance" value={point} onChange={setPoint} defaultCenter={DEPOT} onLocate={async () => { if (params.has("lost")) throw new Error("denied"); return STOPS[2]!; }} isDisabled={params.has("disabled")} />
      </div>
      <output data-test="point" className="text-xs break-all">{JSON.stringify(point)}</output>
    </main>
  );
}

/** One button hides the map and changes its places at once, as choosing another day in the list side does. */
function SplitPage() {
  const [view, setView] = useState<"list" | "map">("list");
  const [stops, setStops] = useState(STOPS);
  return (
    <main className="flex min-h-dvh flex-col gap-4 bg-background p-4 text-foreground">
      <button type="button" onClick={() => { setView("list"); setStops(STOPS.map((stop) => ({ ...stop, lat: stop.lat - 1 }))); }}>Other day</button>
      <div className="flex h-(--size-step-160)">
        <MapSplit
          listLabel="Stops" mapLabel="Map" view={view} onViewChange={setView}
          list={<><button type="button" onClick={() => setView("map")}>Show on map</button><ul>{stops.map(({ name }) => <li key={name}>{name}</li>)}</ul></>}
          map={<MapView label="Route" fitTo={stops} defaultCenter={DEPOT}>{stops.map((stop) => <MapMarker key={stop.name} position={stop} label={stop.name} />)}</MapView>}
        />
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <KitProvider locale={params.get("dir") === "rtl" ? "ar" : "en-US"}>
    <MapProvider apiKey={state === "missing-key" ? undefined : "test"} mapId="test">{params.get("page") === "split" ? <SplitPage /> : <Page />}</MapProvider>
  </KitProvider>,
);
