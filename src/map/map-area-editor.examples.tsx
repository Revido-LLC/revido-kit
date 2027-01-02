"use client";

import { useState } from "react";
import { Button } from "../components/button/button";
import { defineExamples } from "../lib/examples";
import { areaProblem } from "./area-geometry";
import { MapAreaEditor, type MapAreaEditorProps } from "./map-area-editor";
import { ZONES, ZONES_CENTER } from "./map-area.examples";
import { MapProvider } from "./map-provider";
import type { LatLng } from "./types";

const [NORTH, ...NEIGHBOURS] = ZONES;

/** Without a key the map shows its "not set up" state in the same space, so these examples never call Google. */
function Demo({ initial = [], hasSave = false, ...props }: Partial<MapAreaEditorProps> & { initial?: LatLng[]; hasSave?: boolean }) {
  const [points, setPoints] = useState<readonly LatLng[]>(initial);
  return (
    <MapProvider apiKey={undefined} mapId="your-map-id">
      <div className="flex h-(--size-step-128) w-full min-w-0 flex-col gap-3">
        <MapAreaEditor label="Delivery zone North" value={points} onChange={setPoints} defaultCenter={ZONES_CENTER} {...props} />
        {hasSave ? <div className="flex justify-end"><Button disabled={areaProblem(points) !== null}>Save zone</Button></div> : null}
      </div>
    </MapProvider>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <Demo />,
    component: "MapAreaEditor",
    samples: {
      MapAreaEditor: `const [points, setPoints] = useState([{ lat: 52.38, lng: 4.88 }, { lat: 52.38, lng: 4.92 }, { lat: 52.36, lng: 4.9 }]);

<MapProvider apiKey="your-maps-key" mapId="your-map-id">
  <MapAreaEditor label="Delivery area" value={points} onChange={setPoints} />
</MapProvider>`,
    },
    category: "forms",
    status: "beta",
    description: "A map on which someone draws an area and changes it, with a finger, a mouse or the keyboard.",
    whenToUse: ["Drawing a delivery zone, a service area or a region", "Changing the border of an area next to its neighbours"],
    whenNotToUse: ["Showing areas without changing them: use MapView with MapArea", "Choosing one exact point: use MapPinPicker"],
    keyboard: [
      "Tab: moves through the map, the corners and the middle handles in the order of the outline",
      "Arrow keys: move the focused corner by 10 pixels; with Shift by 50",
      "Enter / Space on a corner: select it; on a middle handle: add a corner there",
      "Delete / Backspace: remove the focused corner",
      "Escape: clear the selection",
      "“Start with a square” draws the first four corners without a pointer",
    ],
    tokens: ["chart-cat-1", "background-raised", "background-control", "destructive", "ring", "size-step-12"],
    related: ["MapArea", "MapPinPicker", "MapView"],
    controls: {
      label: { type: "text", default: "Delivery zone North" },
      isDisabled: { type: "boolean", default: false },
    },
    playground: ({ label, isDisabled }) => <Demo initial={NORTH!.points} label={label} isDisabled={isDisabled} />,
  },
  [
    {
      name: "New area",
      description: "An empty value starts a new area at `defaultCenter`. The parent gives the height; 32rem leaves room for the map and wrapped buttons on a phone.",
      render: () => <Demo />,
      code: `const [points, setPoints] = useState<readonly LatLng[]>([]);

<MapProvider apiKey={mapsKey} mapId={mapId}>
  <div className="flex h-(--size-step-128) min-w-0">
    <MapAreaEditor label="Delivery zone North" value={points} onChange={setPoints} defaultCenter={{ lat: 52.094, lng: 5.12 }} />
  </div>
</MapProvider>`,
    },
    {
      name: "Next to other areas",
      description: "`others` shows the neighbouring zones for reference. Presses go through them to the map.",
      render: () => <Demo initial={NORTH!.points} others={NEIGHBOURS} />,
      code: `<MapAreaEditor
  label="Delivery zone North"
  value={points}
  onChange={setPoints}
  tone={1}
  others={[{ id: "south", label: "South", points: south, tone: 2 }]}
/>`,
    },
    {
      name: "Check before saving",
      description: "`onChange` also passes on an outline that is not finished or crosses itself. `areaProblem` says what is wrong; the server should check it too.",
      render: () => <Demo initial={NORTH!.points} hasSave />,
      code: `<MapAreaEditor label="Delivery zone North" value={points} onChange={setPoints} />
<Button disabled={areaProblem(points) !== null} onPress={save}>Save zone</Button>`,
    },
    {
      name: "Disabled",
      description: "Shows the area; nobody can change it.",
      render: () => <Demo initial={NORTH!.points} isDisabled />,
      code: `<MapAreaEditor label="Delivery zone North" value={points} onChange={setPoints} isDisabled />`,
    },
  ],
);
