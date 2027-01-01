# MapSplit

> A list and a map of the same places: side by side from 1024 px, one at a time with a switch on smaller screens. The map needs your own Google Maps key; without one it shows a designed “not set up” state, as the live examples here do.

- Status: **beta**
- Category: Layout
- Import: `import { MapSplit } from "@revido/kit/map";`
- Live docs: https://kit.revido.co/components/map-split

A list and a map of the same places. From 1024 px they stand side by side; below that a switch shows one at a time,
and the other keeps its state. It fills a flex or grid parent; give that parent a height, so the list scrolls inside
it. A map is created only once its side is shown, so Google does not charge for a map nobody opened.

Use it for the stops of a day or the addresses of a team. For a map alone, use MapView.

## When to use

- Plan or follow a day of stops: the order in a list, the places on a map.
- Let people find a record by name or by where it is.

## When not to use

- A map alone — use MapView.
- Two panes that are not a list and a map — use ResizablePanelGroup.

## Keyboard

- ← / → — move between the list and map choices of the switch on small screens
- Enter / Space — show the focused choice
- Tab — from the switch into the side that is shown; the hidden side is skipped

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `list` (required) | `ReactNode` |  | The list side, usually a ListView of the same places the map shows. It scrolls on its own. |
| `listLabel` (required) | `string` |  | Name of the list, for the switch and for screen readers. |
| `map` (required) | `ReactNode` |  | The map side, usually one MapView. |
| `mapLabel` (required) | `string` |  | Name of the map, for the switch and for screen readers. |
| `onViewChange` | `((view: "list" \| "map") => void)` |  | Called when someone switches sides. |
| `view` | `"list" \| "map"` |  | Which side small screens show. Leave it out to let the component remember it. |

## Sample

Short and complete, with made-up data.

```tsx
import { MapSplit, MapProvider, MapView } from "@revido/kit/map";
import { ListRows, ListRowButton } from "@revido/kit";

export function Example() {
  return (
    <MapSplit
      listLabel="Stops"
      mapLabel="Map"
      list={<ListRows><ListRowButton title="Warehouse" description="Station Road 12" /></ListRows>}
      map={<MapProvider apiKey="your-maps-key" mapId="your-map-id"><MapView label="Stops" defaultCenter={{ lat: 52.37, lng: 4.9 }} /></MapProvider>}
    />
  );
}
```

## Examples

### Reorder a delivery day

Eighteen stops. `onReorder` on the ListView changes the order, and the markers and the route follow because both sides read the same array. The live map needs a key; the list works without one.

Usage fragment · Supply the application values shown below.

```tsx
const numbered = stops.map((stop, index) => ({ ...stop, number: index + 1 }));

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
</div>
```

### Open a row on the map

Control `view` to show the map when someone presses a row on a phone. On a wide screen both sides are already there, so only the selected marker changes. The live map needs a key.

Usage fragment · Supply the application values shown below.

```tsx
const [view, setView] = useState<"list" | "map">("list");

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
/>
```

## Tokens

- `background-inset`
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)
- `--size-step-12` — Kit inner-part size scale step 12 (48px). Parent layouts own component dimensions. (3rem)

## Related

- [MapView](https://kit.revido.co/components/map-view.md)
- [ListView](https://kit.revido.co/components/list-view.md)
- [SegmentedControl](https://kit.revido.co/components/segmented-control.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit/map`

- Slots: `list`, `map`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "list": {
      "x-kit": "node",
      "description": "The list side, usually a ListView of the same places the map shows. It scrolls on its own."
    },
    "map": {
      "x-kit": "node",
      "description": "The map side, usually one MapView."
    },
    "listLabel": {
      "type": "string",
      "description": "Name of the list, for the switch and for screen readers."
    },
    "mapLabel": {
      "type": "string",
      "description": "Name of the map, for the switch and for screen readers."
    },
    "view": {
      "type": "string",
      "enum": [
        "list",
        "map"
      ],
      "description": "Which side small screens show. Leave it out to let the component remember it."
    }
  },
  "additionalProperties": false,
  "required": [
    "list",
    "map",
    "listLabel",
    "mapLabel"
  ]
}
```

### Events

```json
[
  {
    "name": "onViewChange",
    "payload": {
      "type": "string",
      "enum": [
        "list",
        "map"
      ]
    }
  }
]
```

## Candidates

- `map-split/sample` — A short, complete MapSplit.

## Unsupported props

- `onViewChange` — Event handler; use component events/actions with an app binding.
