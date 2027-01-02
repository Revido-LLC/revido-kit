# MapView

> A Google map with numbered markers, a route line and live traffic. It needs your own Google Maps key; without one it shows a designed “not set up” state, as the live examples here do.

- Status: **beta**
- Category: Data display
- Import: `import { MapView, MapProvider, MapMarker, MapRoute } from "@revido/kit/map";`
- Live docs: https://kit.revido.co/components/map-view

A Google map that fills a flex or grid parent; give that parent a height (elsewhere it is 16rem high). It follows the
Kit's light or dark mode and language, and shows its own loading, offline, failed and not-set-up states in the same
space, so the page never moves.

The map is created the first time it is actually visible, and closed maps are reused, because Google charges for
every map created. Google's logo and terms stay visible, as its terms require.

## When to use

- Show where records are: the stops of a day, a customer's address, a service area.
- Draw a planned route, with a number on every stop.

## When not to use

- A list of the same places next to the map — use MapSplit.
- Choosing a point on the map — use MapPinPicker.
- An address as text only — use AddressFields or a link to the maps app.
- Turn-by-turn navigation — open the maps app on the device.

## Keyboard

- Tab — moves to the map, its zoom and fit buttons, and every marker with onPress
- Arrow keys — move the map while it has focus; + and - zoom
- Enter / Space — press the focused marker or button

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `defaultCenter` (required) | `LatLng` |  | Where the map starts when there is nothing to fit. |
| `label` (required) | `string` |  | What the map shows, for screen readers, e.g. "Today's deliveries". |
| `children` | `ReactNode` |  | MapMarker and MapRoute elements. They appear once the map does. |
| `className` | `string` |  | Extra classes for the frame, such as a corner radius. Size it through its parent. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `defaultZoom` | `number` | `12` | Zoom to start with when there is nothing to fit, from 0 (the world) to 21 (a building). |
| `fitTo` | `readonly LatLng[]` |  | Points to bring into view: one shows its street, several show them all. The map moves again only when the points change, or its size does before anyone moved it, so it never jumps while someone looks around. A "Fit to view" button brings them back. |
| `gestures` | `"cooperative" \| "greedy"` | `"cooperative"` | `cooperative` lets one finger scroll the page and two move the map; choose `greedy` (one finger moves the map) only where the map fills the screen and there is no page to scroll. |
| `onPress` | `((at: LatLng) => void)` |  | Called with the place someone pressed on the map itself, not on a marker. |
| `showTraffic` | `boolean` | `false` | Draw live traffic on the roads. |

## Sample

Short and complete, with made-up data.

```tsx
import { MapView, MapProvider, MapMarker } from "@revido/kit/map";

export function Example() {
  return (
    <MapProvider apiKey="your-maps-key" mapId="your-map-id">
      <MapView label="Delivery stops" defaultCenter={{ lat: 52.37, lng: 4.9 }} defaultZoom={12}>
        <MapMarker position={{ lat: 52.37, lng: 4.9 }} label="Warehouse" number={1} />
      </MapView>
    </MapProvider>
  );
}
```

## Examples

### Delivery day

Eighteen numbered stops with a start, an end, the route and live traffic. Put one MapProvider with your key and map ID around the app. For a line that follows the roads, pass the encoded polyline of your routing service to MapRoute instead of points.

Usage fragment · Supply the application values shown below.

```tsx
<MapProvider apiKey={googleMapsKey} mapId={googleMapId}>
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
</MapProvider>
```

### One address

One point in `fitTo` opens the map at street level. Without `onPress` the marker is a picture, not a button. It needs a key to draw the map.

Usage fragment · Supply the application values shown below.

```tsx
<div className="flex h-(--size-step-80)">
  <MapView label={`Map of ${address.name}`} defaultCenter={address.position} fitTo={[address.position]}>
    <MapMarker position={address.position} label={address.name} />
  </MapView>
</div>
```

### Without a key

With `apiKey` undefined nothing is requested from Google, and the map's own space says it is not set up yet. The rest of the page keeps working, also in tests and on a new developer's computer.

Usage fragment · Supply the application values shown below.

```tsx
<MapProvider apiKey={undefined} mapId={googleMapId}>
  <div className="flex h-(--size-step-80)">
    <MapView label="Service area" defaultCenter={{ lat: 52.0907, lng: 5.1214 }} />
  </div>
</MapProvider>
```

## Tokens

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--background-control` — Resting background of every input-like control (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--size-step-12` — Kit inner-part size scale step 12 (48px). Parent layouts own component dimensions. (3rem)

## Related

- [MapSplit](https://kit.revido.co/components/map-split.md)
- [MapPinPicker](https://kit.revido.co/components/map-pin-picker.md)
- [EmptyState](https://kit.revido.co/components/empty-state.md)
- [AddressFields](https://kit.revido.co/components/address-fields.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit/map`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "type": "string",
      "description": "What the map shows, for screen readers, e.g. \"Today's deliveries\"."
    },
    "fitTo": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "lat": {
            "type": "number",
            "description": "Degrees north of the equator, from -90 to 90."
          },
          "lng": {
            "type": "number",
            "description": "Degrees east of Greenwich, from -180 to 180."
          }
        },
        "required": [
          "lat",
          "lng"
        ],
        "additionalProperties": false
      },
      "description": "Points to bring into view: one shows its street, several show them all. The map moves again only when the points\nchange, or its size does before anyone moved it, so it never jumps while someone looks around. A \"Fit to view\" button brings them back."
    },
    "defaultCenter": {
      "type": "object",
      "properties": {
        "lat": {
          "type": "number",
          "description": "Degrees north of the equator, from -90 to 90."
        },
        "lng": {
          "type": "number",
          "description": "Degrees east of Greenwich, from -180 to 180."
        }
      },
      "required": [
        "lat",
        "lng"
      ],
      "additionalProperties": false,
      "description": "Where the map starts when there is nothing to fit."
    },
    "defaultZoom": {
      "type": "number",
      "description": "Zoom to start with when there is nothing to fit, from 0 (the world) to 21 (a building).",
      "default": 12
    },
    "gestures": {
      "type": "string",
      "enum": [
        "cooperative",
        "greedy"
      ],
      "description": "`cooperative` lets one finger scroll the page and two move the map; choose `greedy` (one finger moves the map) only\nwhere the map fills the screen and there is no page to scroll.",
      "default": "cooperative"
    },
    "showTraffic": {
      "type": "boolean",
      "description": "Draw live traffic on the roads.",
      "default": false
    },
    "children": {
      "x-kit": "node",
      "description": "MapMarker and MapRoute elements. They appear once the map does."
    },
    "className": {
      "type": "string",
      "description": "Extra classes for the frame, such as a corner radius. Size it through its parent. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "label",
    "defaultCenter"
  ]
}
```

### Events

```json
[
  {
    "name": "onPress",
    "payload": {
      "type": "object",
      "properties": {
        "lat": {
          "type": "number",
          "description": "Degrees north of the equator, from -90 to 90."
        },
        "lng": {
          "type": "number",
          "description": "Degrees east of Greenwich, from -180 to 180."
        }
      },
      "required": [
        "lat",
        "lng"
      ],
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `map-view/sample` — A short, complete MapView.

## Unsupported props

- `onPress` — Event handler; use component events/actions with an app binding.
