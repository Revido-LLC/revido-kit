# MapPinPicker

> A map on which someone chooses one exact point, by tap, arrow keys, device location or map center. The map needs your own Google Maps key; without one it shows a designed “not set up” state, as the live examples here do.

- Status: **beta**
- Category: Forms
- Import: `import { MapPinPicker } from "@revido/kit/map";`
- Live docs: https://kit.revido.co/components/map-pin-picker

Lets someone choose one exact point on a map: with a tap, with the arrow keys, from the device's location or from the
center of the map. It fills a flex or grid parent; give that parent a height of 30rem or more, so the map keeps its
size when the buttons wrap on a phone. Use it where a street address is not exact enough, such as an entrance or a
loading dock. To show a place without changing it, use MapView with a MapMarker.

## When to use

- Set an exact point that a street address cannot give, such as an entrance or a loading dock.
- Correct a point that was found from an address.

## When not to use

- A postal address — use AddressFields.
- Places that nobody changes — use MapView with MapMarker.

## Keyboard

- Arrow keys — move the focused point by 10 pixels
- Shift + arrow keys — move it by 50 pixels
- Enter / Space — center the map on the focused point

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `defaultCenter` (required) | `LatLng` |  | Where the map starts while there is no point. |
| `label` (required) | `string` |  | What is being placed, for screen readers, e.g. "Entrance of the building". |
| `onChange` (required) | `(value: LatLng) => void` |  | Called with every new point, rounded to 6 decimals (about 10 cm). |
| `value` (required) | `LatLng \| null` |  | The chosen point, or null while there is none. |
| `children` | `ReactNode` |  | MapArea and MapRoute elements shown for reference, such as delivery zones. Without `onPress`, a press on them sets the point. |
| `defaultZoom` | `number` | `12` | Zoom to start with while there is no point, from 0 (the world) to 21 (a building). Use 17 or more when the map starts at a known address. |
| `isDisabled` | `boolean` | `false` | Shows the point without letting anyone move it. |
| `onLocate` | `(() => Promise<LatLng>)` |  | Adds a "Use my location" button. Resolve with the device's position; reject when it is unavailable. |

## Sample

Short and complete, with made-up data.

```tsx
"use client";

import { MapPinPicker, MapProvider } from "@revido/kit/map";
import { useState } from "react";

export function Example() {
  const [place, setPlace] = useState({ lat: 52.37, lng: 4.9 });

  return (
    <MapProvider apiKey="your-maps-key" mapId="your-map-id">
      <MapPinPicker label="Entrance" value={place} onChange={setPlace} defaultCenter={{ lat: 52.37, lng: 4.9 }} />
    </MapProvider>
  );
}
```

## Examples

### Empty

No point yet: the map starts at defaultCenter. The parent gives the height; 30rem leaves room for the map and wrapped buttons on a phone.

Usage fragment · Supply the application values shown below.

```tsx
<MapProvider apiKey={mapsKey} mapId={mapId}>
  <div className="flex h-(--size-step-120) min-w-0">
    <MapPinPicker label="Entrance of the building" value={point} onChange={setPoint} defaultCenter={{ lat: 52.3702, lng: 4.8952 }} />
  </div>
</MapProvider>
```

### Placed

Opens at the point, close enough to read street names.

Usage fragment · Supply the application values shown below.

```tsx
<MapPinPicker label="Entrance of the building" value={{ lat: 52.3731, lng: 4.8926 }} onChange={setPoint} defaultCenter={city} />
```

### Disabled

Shows the point; nobody can move it.

Usage fragment · Supply the application values shown below.

```tsx
<MapPinPicker label="Entrance of the building" value={point} onChange={setPoint} defaultCenter={city} isDisabled />
```

### With device location

onLocate adds the button. Reject when the position is unavailable or not allowed, and the picker says so.

Usage fragment · Supply the application values shown below.

```tsx
<MapPinPicker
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
/>
```

## Tokens

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [MapView](https://kit.revido.co/components/map-view.md)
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
      "description": "What is being placed, for screen readers, e.g. \"Entrance of the building\"."
    },
    "value": {
      "anyOf": [
        {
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
        {
          "type": "null"
        }
      ],
      "description": "The chosen point, or null while there is none."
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
      "description": "Where the map starts while there is no point."
    },
    "defaultZoom": {
      "type": "number",
      "description": "Zoom to start with while there is no point, from 0 (the world) to 21 (a building). Use 17 or more when the map starts at a known address.",
      "default": 12
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Shows the point without letting anyone move it.",
      "default": false
    },
    "children": {
      "x-kit": "node",
      "description": "MapArea and MapRoute elements shown for reference, such as delivery zones. Without `onPress`, a press on them sets the point."
    }
  },
  "additionalProperties": false,
  "required": [
    "label",
    "value",
    "defaultCenter"
  ]
}
```

### Events

```json
[
  {
    "name": "onChange",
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
  },
  {
    "name": "onLocate",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `map-pin-picker/sample` — A short, complete MapPinPicker.

## Unsupported props

- `onChange` — Event handler; use component events/actions with an app binding.
- `onLocate` — Event handler; use component events/actions with an app binding.
