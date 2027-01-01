"use client";

import { useState } from "react";
import { defineExamples } from "../lib/examples";
import { MapPinPicker, type MapPinPickerProps } from "./map-pin-picker";
import { MapProvider } from "./map-provider";
import type { LatLng } from "./types";

const CITY: LatLng = { lat: 52.3702, lng: 4.8952 };
const ENTRANCE: LatLng = { lat: 52.3731, lng: 4.8926 };

/** Without a key the map shows its "not set up" state in the same space, so these examples never call Google. */
function Demo({ start = null, ...props }: Partial<MapPinPickerProps> & { start?: LatLng | null }) {
  const [value, setValue] = useState(start);
  return (
    <MapProvider apiKey={undefined} mapId="your-map-id">
      <div className="flex h-(--size-step-120) min-w-0">
        <MapPinPicker label="Entrance of the building" value={value} onChange={setValue} defaultCenter={CITY} {...props} />
      </div>
    </MapProvider>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <Demo />,
    component: "MapPinPicker",
    samples: {
      MapPinPicker: `const [place, setPlace] = useState({ lat: 52.37, lng: 4.9 });

<MapProvider apiKey="your-maps-key" mapId="your-map-id">
  <MapPinPicker label="Entrance" value={place} onChange={setPlace} defaultCenter={{ lat: 52.37, lng: 4.9 }} />
</MapProvider>`,
    },
    category: "forms",
    status: "beta",
    description: "A map on which someone chooses one exact point, by tap, arrow keys, device location or map center. The map needs your own Google Maps key; without one it shows a designed “not set up” state, as the live examples here do.",
    whenToUse: ["Set an exact point that a street address cannot give, such as an entrance or a loading dock.", "Correct a point that was found from an address."],
    whenNotToUse: ["A postal address — use AddressFields.", "Places that nobody changes — use MapView with MapMarker."],
    keyboard: ["Arrow keys — move the focused point by 10 pixels", "Shift + arrow keys — move it by 50 pixels", "Enter / Space — center the map on the focused point"],
    tokens: ["background-sunken", "primary", "background-raised", "ring"],
    related: ["MapView", "AddressFields"],
    controls: {
      label: { type: "text", default: "Entrance of the building" },
      isDisabled: { type: "boolean", default: false },
    },
    playground: ({ label, isDisabled }) => <Demo label={label} isDisabled={isDisabled} />,
  },
  [
    {
      name: "Empty",
      description: "No point yet: the map starts at defaultCenter. The parent gives the height; 30rem leaves room for the map and wrapped buttons on a phone.",
      render: () => <Demo />,
      code: `<MapProvider apiKey={mapsKey} mapId={mapId}>
  <div className="flex h-(--size-step-120) min-w-0">
    <MapPinPicker label="Entrance of the building" value={point} onChange={setPoint} defaultCenter={{ lat: 52.3702, lng: 4.8952 }} />
  </div>
</MapProvider>`,
    },
    {
      name: "Placed",
      description: "Opens at the point, close enough to read street names.",
      render: () => <Demo start={ENTRANCE} />,
      code: `<MapPinPicker label="Entrance of the building" value={{ lat: 52.3731, lng: 4.8926 }} onChange={setPoint} defaultCenter={city} />`,
    },
    {
      name: "Disabled",
      description: "Shows the point; nobody can move it.",
      render: () => <Demo start={ENTRANCE} isDisabled />,
      code: `<MapPinPicker label="Entrance of the building" value={point} onChange={setPoint} defaultCenter={city} isDisabled />`,
    },
    {
      name: "With device location",
      description: "onLocate adds the button. Reject when the position is unavailable or not allowed, and the picker says so.",
      render: () => <Demo onLocate={async () => ENTRANCE} />,
      code: `<MapPinPicker
  label="Entrance of the building"
  value={point}
  onChange={setPoint}
  defaultCenter={city}
  onLocate={() => new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
      reject,
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  })}
/>`,
    },
  ],
);
