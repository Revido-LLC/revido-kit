"use client";

import { MapPin } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "../components/empty-state/empty-state";
import { ListRow, ListView } from "../components/list-view/list-view";
import { reorderListItems } from "../components/list-view/reorder";
import { defineExamples } from "../lib/examples";
import { MapMarker } from "./map-marker";
import { MapProvider } from "./map-provider";
import { MapRoute } from "./map-route";
import { MapSplit } from "./map-split";
import { MapView } from "./map-view";
import { DELIVERY_DAY, DEPOT } from "./map-view.examples";

function ReorderStops({ count }: { count?: number }) {
  const [stops, setStops] = useState(() => DELIVERY_DAY.slice(0, count));
  // ListView draws a row again only when its item changes, so the number is part of the item.
  const numbered = stops.map((stop, index) => ({ ...stop, number: index + 1 }));
  return (
    <MapProvider apiKey={undefined} mapId="your-map-id">
      <div className="flex h-(--size-step-160) w-full">
        <MapSplit
          listLabel="Stops"
          mapLabel="Map"
          list={
            <ListView aria-label="Stops in driving order" items={numbered} selectionMode="none" renderEmptyState={() => <EmptyState density="compact" icon={MapPin} title="No stops yet" description="Add an address to plan the route." />} onReorder={(keys, target, position) => setStops((current) => reorderListItems(current, keys, target, position))}>
              {(stop) => <ListRow id={stop.id} title={stop.name} subtitle={stop.area} leading={{ kind: "icon", icon: <span className="text-xs font-semibold tabular-nums">{stop.number}</span> }} />}
            </ListView>
          }
          map={
            <MapView label="Route of the day" defaultCenter={DEPOT} fitTo={stops.map(({ position }) => position)}>
              <MapRoute path={stops.map(({ position }) => position)} />
              {numbered.map((stop) => <MapMarker key={stop.id} position={stop.position} label={stop.name} number={stop.number} />)}
            </MapView>
          }
        />
      </div>
    </MapProvider>
  );
}

function OpenOnMap() {
  const [view, setView] = useState<"list" | "map">("list");
  const [selected, setSelected] = useState<string | null>(null);
  const stops = DELIVERY_DAY.slice(0, 6);
  return (
    <MapProvider apiKey={undefined} mapId="your-map-id">
      <div className="flex h-(--size-step-128) w-full">
        <MapSplit
          listLabel="Addresses"
          mapLabel="Map"
          view={view}
          onViewChange={setView}
          list={
            <ListView
              aria-label="Addresses"
              items={stops}
              selectionMode="none"
              renderEmptyState={() => <EmptyState density="compact" icon={MapPin} title="No addresses yet" description="Add one to see it on the map." />}
              onAction={(key) => {
                setSelected(String(key));
                setView("map");
              }}
            >
              {(stop) => <ListRow id={stop.id} title={stop.name} subtitle={stop.area} />}
            </ListView>
          }
          map={
            <MapView label="Addresses on the map" defaultCenter={DEPOT} fitTo={stops.map(({ position }) => position)}>
              {stops.map((stop) => <MapMarker key={stop.id} position={stop.position} label={stop.name} isSelected={stop.id === selected} onPress={() => setSelected(stop.id)} />)}
            </MapView>
          }
        />
      </div>
    </MapProvider>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <ReorderStops count={4} />,
    component: "MapSplit",
    samples: {
      MapSplit: `<MapSplit
  listLabel="Stops"
  mapLabel="Map"
  list={<ListRows><ListRowButton title="Warehouse" description="Station Road 12" /></ListRows>}
  map={<MapProvider apiKey="your-maps-key" mapId="your-map-id"><MapView label="Stops" defaultCenter={{ lat: 52.37, lng: 4.9 }} /></MapProvider>}
/>`,
    },
    category: "layout",
    status: "beta",
    description: "A list and a map of the same places: side by side from 1024 px, one at a time with a switch on smaller screens. The map needs your own Google Maps key; without one it shows a designed “not set up” state, as the live examples here do.",
    whenToUse: [
      "Plan or follow a day of stops: the order in a list, the places on a map.",
      "Let people find a record by name or by where it is.",
    ],
    whenNotToUse: [
      "A map alone — use MapView.",
      "Two panes that are not a list and a map — use ResizablePanelGroup.",
    ],
    keyboard: [
      "← / → — move between the list and map choices of the switch on small screens",
      "Enter / Space — show the focused choice",
      "Tab — from the switch into the side that is shown; the hidden side is skipped",
    ],
    tokens: ["background-inset", "background-raised", "radius-pill", "size-step-12"],
    related: ["MapView", "ListView", "SegmentedControl"],
  },
  [
    {
      name: "Reorder a delivery day",
      description: "Eighteen stops. `onReorder` on the ListView changes the order, and the markers and the route follow because both sides read the same array. The live map needs a key; the list works without one.",
      render: () => <ReorderStops />,
      code: `const numbered = stops.map((stop, index) => ({ ...stop, number: index + 1 }));

<div className="flex h-(--size-step-160)">
  <MapSplit
    listLabel="Stops"
    mapLabel="Map"
    list={
      <ListView
        aria-label="Stops in driving order"
        items={numbered}
        selectionMode="none"
        onReorder={(keys, target, position) => setStops((current) => reorderListItems(current, keys, target, position))}
      >
        {(stop) => (
          <ListRow
            id={stop.id}
            title={stop.name}
            subtitle={stop.area}
            leading={{ kind: "icon", icon: <span className="text-xs font-semibold tabular-nums">{stop.number}</span> }}
          />
        )}
      </ListView>
    }
    map={
      <MapView label="Route of the day" defaultCenter={depot} fitTo={stops.map((stop) => stop.position)}>
        <MapRoute path={stops.map((stop) => stop.position)} />
        {numbered.map((stop) => (
          <MapMarker key={stop.id} position={stop.position} label={stop.name} number={stop.number} />
        ))}
      </MapView>
    }
  />
</div>`,
    },
    {
      name: "Open a row on the map",
      description: "Control `view` to show the map when someone presses a row on a phone. On a wide screen both sides are already there, so only the selected marker changes. The live map needs a key.",
      render: () => <OpenOnMap />,
      code: `const [view, setView] = useState<"list" | "map">("list");

<MapSplit
  listLabel="Addresses"
  mapLabel="Map"
  view={view}
  onViewChange={setView}
  list={
    <ListView
      aria-label="Addresses"
      items={addresses}
      selectionMode="none"
      onAction={(key) => {
        setSelectedId(String(key));
        setView("map");
      }}
    >
      {(address) => <ListRow id={address.id} title={address.name} />}
    </ListView>
  }
  map={
    <MapView label="Addresses on the map" defaultCenter={center} fitTo={addresses.map((address) => address.position)}>
      {addresses.map((address) => (
        <MapMarker
          key={address.id}
          position={address.position}
          label={address.name}
          isSelected={address.id === selectedId}
          onPress={() => setSelectedId(address.id)}
        />
      ))}
    </MapView>
  }
/>`,
    },
  ],
);
