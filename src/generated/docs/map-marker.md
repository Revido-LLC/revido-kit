# MapMarker

> A pin on a MapView, optionally numbered.

- Status: **beta**
- Category: Data display
- Import: `import { MapMarker } from "@revido/kit/map";`
- Live docs: https://kit.revido.co/components/map-marker

A pin on a MapView, optionally numbered. With `onPress` it is a button with a target of at least 48 px that answers
Enter and Space; Tab reaches the markers and arrow keys move between them, the way Google Maps works everywhere.

## When to use

- Use MapMarker in MapView.

## When not to use

- Use MapView for the full pattern.

## Keyboard

- Tab — moves to the map, its zoom and fit buttons, and every marker with onPress
- Arrow keys — move the map while it has focus; + and - zoom
- Enter / Space — press the focused marker or button

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` |  | Name of the place. Announced to screen readers, and shown above the pin while it is selected. |
| `position` (required) | `LatLng` |  | Where the tip of the pin stands. |
| `icon` | `LucideIcon` |  | Icon inside the pin when there is no number. |
| `isSelected` | `boolean` | `false` | Shows the label, enlarges the pin and brings it to the front. |
| `number` | `number` |  | Number inside the pin, such as the order of a stop. It is announced before the label. |
| `onPress` | `(() => void)` |  | Makes the marker a button. Without it the marker is only a picture. |
| `tone` | `MapMarkerTone` | `"primary"` | Colour of the pin. Say the meaning in `label` too: colour alone is not enough. |

## Sample

Short and complete, with made-up data.

```tsx
import { MapMarker, MapProvider, MapView } from "@revido/kit/map";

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

### Props schema

```json
{
  "type": "object",
  "properties": {
    "position": {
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
      "description": "Where the tip of the pin stands."
    },
    "label": {
      "type": "string",
      "description": "Name of the place. Announced to screen readers, and shown above the pin while it is selected."
    },
    "number": {
      "type": "number",
      "description": "Number inside the pin, such as the order of a stop. It is announced before the label."
    },
    "icon": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Icon inside the pin when there is no number."
    },
    "tone": {
      "type": "string",
      "enum": [
        "neutral",
        "primary",
        "success",
        "warning",
        "danger"
      ],
      "description": "Colour of the pin. Say the meaning in `label` too: colour alone is not enough.",
      "default": "primary"
    },
    "isSelected": {
      "type": "boolean",
      "description": "Shows the label, enlarges the pin and brings it to the front.",
      "default": false
    }
  },
  "additionalProperties": false,
  "required": [
    "position",
    "label"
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
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `map-marker/sample` — A short, complete MapMarker.

## Unsupported props

- `icon` — Function or render prop; needs app code.
- `onPress` — Event handler; use component events/actions with an app binding.
