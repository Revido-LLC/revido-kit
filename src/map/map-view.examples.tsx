"use client";

import { Flag, Home } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../lib/examples";
import { MapMarker } from "./map-marker";
import { MapProvider } from "./map-provider";
import { MapRoute } from "./map-route";
import { MapView } from "./map-view";
import type { LatLng } from "./types";

export interface DeliveryStop { id: string; name: string; area: string; position: LatLng }

export const DEPOT: LatLng = { lat: 52.0665, lng: 5.0912 };
export const LAST_POINT: LatLng = { lat: 52.1158, lng: 5.0702 };

/** Made-up addresses: eighteen stops of one delivery day. The MapSplit examples use them too. */
export const DELIVERY_DAY: DeliveryStop[] = [
  { id: "s01", name: "Harbour Lane 12", area: "South", position: { lat: 52.0721, lng: 5.1003 } },
  { id: "s02", name: "Mill Street 4", area: "South", position: { lat: 52.0748, lng: 5.1127 } },
  { id: "s03", name: "Garden Row 31", area: "South", position: { lat: 52.0716, lng: 5.1262 } },
  { id: "s04", name: "Bridge Road 8", area: "East", position: { lat: 52.0782, lng: 5.1341 } },
  { id: "s05", name: "Orchard Way 77", area: "East", position: { lat: 52.0834, lng: 5.1448 } },
  { id: "s06", name: "Park Side 2", area: "East", position: { lat: 52.0891, lng: 5.1503 } },
  { id: "s07", name: "Willow Court 15", area: "East", position: { lat: 52.0943, lng: 5.1431 } },
  { id: "s08", name: "Station Square 1", area: "Center", position: { lat: 52.0915, lng: 5.1302 } },
  { id: "s09", name: "Market Street 60", area: "Center", position: { lat: 52.0889, lng: 5.1214 } },
  { id: "s10", name: "Tower Lane 9", area: "Center", position: { lat: 52.0852, lng: 5.1149 } },
  { id: "s11", name: "Canal Walk 22", area: "Center", position: { lat: 52.0903, lng: 5.1098 } },
  { id: "s12", name: "Baker Alley 5", area: "Center", position: { lat: 52.0956, lng: 5.1167 } },
  { id: "s13", name: "North Gate 40", area: "North", position: { lat: 52.1024, lng: 5.1239 } },
  { id: "s14", name: "Field View 18", area: "North", position: { lat: 52.1091, lng: 5.1187 } },
  { id: "s15", name: "Meadow Drive 3", area: "North", position: { lat: 52.1132, lng: 5.1064 } },
  { id: "s16", name: "Lake Road 101", area: "North", position: { lat: 52.1079, lng: 5.0951 } },
  { id: "s17", name: "Forest Edge 6", area: "West", position: { lat: 52.1013, lng: 5.0843 } },
  { id: "s18", name: "Hill Top 27", area: "West", position: { lat: 52.1077, lng: 5.0768 } },
];

function DeliveryDay() {
  const [selected, setSelected] = useState<string | null>(null);
  const line = [DEPOT, ...DELIVERY_DAY.map(({ position }) => position), LAST_POINT];
  return (
    <MapProvider apiKey={undefined} mapId="your-map-id">
      <div className="flex h-(--size-step-128) w-full">
        <MapView label="Today's deliveries" defaultCenter={DEPOT} fitTo={line} showTraffic>
          <MapRoute path={line} />
          <MapMarker position={DEPOT} label="Start: depot" icon={Home} tone="neutral" />
          {DELIVERY_DAY.map((stop, index) => (
            <MapMarker key={stop.id} position={stop.position} label={stop.name} number={index + 1} isSelected={stop.id === selected} onPress={() => setSelected(stop.id)} />
          ))}
          <MapMarker position={LAST_POINT} label="End: garage" icon={Flag} tone="neutral" />
        </MapView>
      </div>
    </MapProvider>
  );
}

function OneAddress() {
  const address = DELIVERY_DAY[8]!;
  return (
    <MapProvider apiKey={undefined} mapId="your-map-id">
      <div className="flex h-(--size-step-80) w-full max-w-lg">
        <MapView label={`Map of ${address.name}`} defaultCenter={address.position} fitTo={[address.position]}>
          <MapMarker position={address.position} label={address.name} />
        </MapView>
      </div>
    </MapProvider>
  );
}

function WithoutKey() {
  return (
    <MapProvider apiKey={undefined} mapId="your-map-id">
      <div className="flex h-(--size-step-80) w-full max-w-lg">
        <MapView label="Service area" defaultCenter={DEPOT} />
      </div>
    </MapProvider>
  );
}

/** One tree that shows all of them. */
const MAP_VIEW_SAMPLE = `<MapProvider apiKey="your-maps-key" mapId="your-map-id">
  <MapView label="Delivery stops" defaultCenter={{ lat: 52.37, lng: 4.9 }} defaultZoom={12}>
    <MapMarker position={{ lat: 52.37, lng: 4.9 }} label="Warehouse" number={1} />
  </MapView>
</MapProvider>`;

export const { meta, examples } = defineExamples(
  {
    preview: () => <WithoutKey />,
    component: "MapView",
    samples: {
      MapView: MAP_VIEW_SAMPLE,
      MapProvider: MAP_VIEW_SAMPLE,
      MapMarker: MAP_VIEW_SAMPLE,
      MapRoute: `<MapProvider apiKey="your-maps-key" mapId="your-map-id">
  <MapView label="Delivery stops" defaultCenter={{ lat: 52.37, lng: 4.9 }} defaultZoom={12}>
    <MapRoute path={[{ lat: 52.37, lng: 4.9 }, { lat: 52.38, lng: 4.92 }]} />
  </MapView>
</MapProvider>`,
    },
    category: "data-display",
    status: "beta",
    description: "A Google map with numbered markers, a route line and live traffic. It needs your own Google Maps key; without one it shows a designed “not set up” state, as the live examples here do.",
    whenToUse: [
      "Show where records are: the stops of a day, a customer's address, a service area.",
      "Draw a planned route, with a number on every stop.",
    ],
    whenNotToUse: [
      "A list of the same places next to the map — use MapSplit.",
      "Choosing a point on the map — use MapPinPicker.",
      "An address as text only — use AddressFields or a link to the maps app.",
      "Turn-by-turn navigation — open the maps app on the device.",
    ],
    keyboard: [
      "Tab — moves to the map, its zoom and fit buttons, and every marker with onPress",
      "Arrow keys — move the map while it has focus; + and - zoom",
      "Enter / Space — press the focused marker or button",
    ],
    tokens: ["background-sunken", "background-raised", "background-control", "primary", "foreground-tertiary", "radius-control", "size-step-12"],
    related: ["MapSplit", "MapPinPicker", "EmptyState", "AddressFields"],
    subcomponents: ["MapProvider", "MapMarker", "MapRoute"],
    subcomponentPreviews: { MapProvider: "Without a key", MapMarker: "One address", MapRoute: "Delivery day" },
  },
  [
    {
      name: "Delivery day",
      description: "Eighteen numbered stops with a start, an end, the route and live traffic. Put one MapProvider with your key and map ID around the app. For a line that follows the roads, pass the encoded polyline of your routing service to MapRoute instead of points.",
      render: () => <DeliveryDay />,
      code: `<MapProvider apiKey={googleMapsKey} mapId={googleMapId}>
  <div className="flex h-(--size-step-128)">
    <MapView label="Today's deliveries" defaultCenter={depot} fitTo={[depot, ...stops.map((stop) => stop.position), garage]} showTraffic>
      <MapRoute path={encodedPolyline} />
      <MapMarker position={depot} label="Start: depot" icon={Home} tone="neutral" />
      {stops.map((stop, index) => (
        <MapMarker
          key={stop.id}
          position={stop.position}
          label={stop.name}
          number={index + 1}
          isSelected={stop.id === selectedId}
          onPress={() => setSelectedId(stop.id)}
        />
      ))}
      <MapMarker position={garage} label="End: garage" icon={Flag} tone="neutral" />
    </MapView>
  </div>
</MapProvider>`,
    },
    {
      name: "One address",
      description: "One point in `fitTo` opens the map at street level. Without `onPress` the marker is a picture, not a button. It needs a key to draw the map.",
      render: () => <OneAddress />,
      code: `<div className="flex h-(--size-step-80)">
  <MapView label={\`Map of \${address.name}\`} defaultCenter={address.position} fitTo={[address.position]}>
    <MapMarker position={address.position} label={address.name} />
  </MapView>
</div>`,
    },
    {
      name: "Without a key",
      description: "With `apiKey` undefined nothing is requested from Google, and the map's own space says it is not set up yet. The rest of the page keeps working, also in tests and on a new developer's computer.",
      render: () => <WithoutKey />,
      code: `<MapProvider apiKey={undefined} mapId={googleMapId}>
  <div className="flex h-(--size-step-80)">
    <MapView label="Service area" defaultCenter={{ lat: 52.0907, lng: 5.1214 }} />
  </div>
</MapProvider>`,
    },
  ],
);
