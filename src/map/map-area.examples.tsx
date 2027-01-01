"use client";

import { useState } from "react";
import { defineExamples } from "../lib/examples";
import { MapArea, type MapAreaTone } from "./map-area";
import { MapProvider } from "./map-provider";
import { MapView } from "./map-view";
import type { LatLng } from "./types";

export interface DeliveryZone { id: string; label: string; tone: MapAreaTone; points: LatLng[] }

/** Made-up delivery zones that share their borders. The MapAreaEditor examples use them too. */
export const ZONES: DeliveryZone[] = [
  { id: "north", label: "North, delivery on Monday", tone: 1, points: [{ lat: 52.098, lng: 5.075 }, { lat: 52.098, lng: 5.13 }, { lat: 52.118, lng: 5.125 }, { lat: 52.121, lng: 5.082 }] },
  { id: "south", label: "South, delivery on Tuesday", tone: 2, points: [{ lat: 52.098, lng: 5.075 }, { lat: 52.098, lng: 5.13 }, { lat: 52.071, lng: 5.137 }, { lat: 52.066, lng: 5.088 }] },
  { id: "east", label: "East, delivery on Friday", tone: 3, points: [{ lat: 52.118, lng: 5.125 }, { lat: 52.098, lng: 5.13 }, { lat: 52.071, lng: 5.137 }, { lat: 52.078, lng: 5.165 }, { lat: 52.109, lng: 5.16 }] },
];
export const ZONES_CENTER: LatLng = { lat: 52.094, lng: 5.12 };

/** Without a key the map shows its "not set up" state in the same space, so these examples never call Google. */
function DeliveryZones() {
  return (
    <MapProvider apiKey={undefined} mapId="your-map-id">
      <div className="flex h-(--size-step-96) w-full">
        <MapView label="Delivery zones" defaultCenter={ZONES_CENTER} fitTo={ZONES.flatMap(({ points }) => points)}>
          {ZONES.map((zone) => <MapArea key={zone.id} points={zone.points} label={zone.label} tone={zone.tone} />)}
        </MapView>
      </div>
    </MapProvider>
  );
}

function ChooseZone() {
  const [selected, setSelected] = useState("north");
  return (
    <MapProvider apiKey={undefined} mapId="your-map-id">
      <div className="flex h-(--size-step-96) w-full">
        <MapView label="Choose a delivery zone" defaultCenter={ZONES_CENTER} fitTo={ZONES.flatMap(({ points }) => points)}>
          {ZONES.map((zone) => (
            <MapArea key={zone.id} points={zone.points} label={zone.label} tone={zone.tone} isSelected={zone.id === selected} onPress={() => setSelected(zone.id)} />
          ))}
        </MapView>
      </div>
    </MapProvider>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <DeliveryZones />,
    component: "MapArea",
    samples: {
      MapArea: `<MapProvider apiKey="your-maps-key" mapId="your-map-id">
  <MapView label="Delivery stops" defaultCenter={{ lat: 52.37, lng: 4.9 }} defaultZoom={12}>
    <MapArea label="Centre" points={[{ lat: 52.38, lng: 4.88 }, { lat: 52.38, lng: 4.92 }, { lat: 52.36, lng: 4.9 }]} />
  </MapView>
</MapProvider>`,
    },
    category: "data-display",
    status: "beta",
    description: "A filled shape with an outline and a name on a MapView, such as a delivery zone. It needs your own Google Maps key; without one the map shows a “not set up” state, as the live examples here do.",
    whenToUse: [
      "Show areas on a map: delivery zones, service areas, sales regions.",
      "Let someone choose one of several areas, with onPress and isSelected.",
    ],
    whenNotToUse: [
      "Drawing or changing an area: use MapAreaEditor",
      "One place: use MapMarker",
      "A driven line: use MapRoute",
    ],
    keyboard: [
      "Tab: moves to the names of areas that have onPress; arrow keys move between them, as Google Maps does",
      "Enter / Space: press the focused area",
    ],
    tokens: ["chart-cat-1", "background-raised", "popover", "ring", "size-step-12"],
    related: ["MapAreaEditor", "MapView", "MapMarker"],
  },
  [
    {
      name: "Delivery zones",
      description: "One tone per zone, and the meaning in the name. Areas without onPress let every press through to the map.",
      render: () => <DeliveryZones />,
      code: `<MapView label="Delivery zones" defaultCenter={center} fitTo={zones.flatMap((zone) => zone.points)}>
  {zones.map((zone) => (
    <MapArea key={zone.id} points={zone.points} label={zone.label} tone={zone.tone} />
  ))}
</MapView>`,
    },
    {
      name: "Choose an area",
      description: "With onPress the shape and its name are one button. isSelected draws a heavier outline and is announced.",
      render: () => <ChooseZone />,
      code: `<MapView label="Choose a delivery zone" defaultCenter={center} fitTo={zones.flatMap((zone) => zone.points)}>
  {zones.map((zone) => (
    <MapArea
      key={zone.id}
      points={zone.points}
      label={zone.label}
      tone={zone.tone}
      isSelected={zone.id === selectedId}
      onPress={() => setSelectedId(zone.id)}
    />
  ))}
</MapView>`,
    },
  ],
);
