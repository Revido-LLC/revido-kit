# MapArea

> A filled shape with an outline and a name on a MapView, such as a delivery zone. It needs your own Google Maps key; without one the map shows a “not set up” state, as the live examples here do.

- Status: **beta**
- Category: Data display
- Import: `import { MapArea } from "@revido/kit/map";`
- Live docs: https://kit.revido.co/components/map-area

A filled shape with an outline and a name on a MapView, such as a delivery zone. Areas without `onPress` let every
press through to the map. To let people draw or change an area, use MapAreaEditor.

## When to use

- Show areas on a map: delivery zones, service areas, sales regions.
- Let someone choose one of several areas, with onPress and isSelected.

## When not to use

- Drawing or changing an area: use MapAreaEditor
- One place: use MapMarker
- A driven line: use MapRoute

## Keyboard

- Tab: moves to the names of areas that have onPress; arrow keys move between them, as Google Maps does
- Enter / Space: press the focused area

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` |  | Name of the area, drawn inside it and announced to screen readers. |
| `points` (required) | `readonly LatLng[]` |  | The corners in order. The shape closes itself, so the first corner does not have to be repeated. |
| `isSelected` | `boolean` | `false` | Draws a heavier outline and fill, and brings the name to the front. |
| `onPress` | `(() => void)` |  | Makes the area a button: its shape can be pressed, and its name is the button for keyboards and screen readers. |
| `showLabel` | `boolean` | `true` | Draw the name inside the area. With `onPress`, a hidden name still shows while it has keyboard focus. |
| `tone` | `MapAreaTone` | `1` | Colour from 1 to 8. Say the meaning in `label` too: colour alone is not enough. |

## Sample

Short and complete, with made-up data.

```tsx
import { MapArea, MapProvider, MapView } from "@revido/kit/map";

export function Example() {
  return (
    <MapProvider apiKey="your-maps-key" mapId="your-map-id">
      <MapView label="Delivery stops" defaultCenter={{ lat: 52.37, lng: 4.9 }} defaultZoom={12}>
        <MapArea label="Centre" points={[{ lat: 52.38, lng: 4.88 }, { lat: 52.38, lng: 4.92 }, { lat: 52.36, lng: 4.9 }]} />
      </MapView>
    </MapProvider>
  );
}
```

## Examples

### Delivery zones

One tone per zone, and the meaning in the name. Areas without onPress let every press through to the map.

Usage fragment · Supply the application values shown below.

```tsx
<MapView label="Delivery zones" defaultCenter={center} fitTo={zones.flatMap((zone) => zone.points)}>
  {zones.map((zone) => (
    <MapArea key={zone.id} points={zone.points} label={zone.label} tone={zone.tone} />
  ))}
</MapView>
```

### Choose an area

With onPress the shape and its name are one button. isSelected draws a heavier outline and is announced.

Usage fragment · Supply the application values shown below.

```tsx
<MapView label="Choose a delivery zone" defaultCenter={center} fitTo={zones.flatMap((zone) => zone.points)}>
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
</MapView>
```

## Tokens

- `--chart-cat-1` — Categorical chart colour 1 — only when more than 4 series must be told apart. (oklch(0.6 0.15 264) / dark oklch(0.7 0.14 264))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--size-step-12` — Kit inner-part size scale step 12 (48px). Parent layouts own component dimensions. (3rem)

## Related

- [MapAreaEditor](https://kit.revido.co/components/map-area-editor.md)
- [MapView](https://kit.revido.co/components/map-view.md)
- [MapMarker](https://kit.revido.co/components/map-marker.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit/map`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "points": {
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
      "description": "The corners in order. The shape closes itself, so the first corner does not have to be repeated."
    },
    "label": {
      "type": "string",
      "description": "Name of the area, drawn inside it and announced to screen readers."
    },
    "tone": {
      "type": "number",
      "enum": [
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8
      ],
      "description": "Colour from 1 to 8. Say the meaning in `label` too: colour alone is not enough.",
      "default": 1
    },
    "isSelected": {
      "type": "boolean",
      "description": "Draws a heavier outline and fill, and brings the name to the front.",
      "default": false
    },
    "showLabel": {
      "type": "boolean",
      "description": "Draw the name inside the area. With `onPress`, a hidden name still shows while it has keyboard focus.",
      "default": true
    }
  },
  "additionalProperties": false,
  "required": [
    "points",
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

- `map-area/sample` — A short, complete MapArea.

## Unsupported props

- `onPress` — Event handler; use component events/actions with an app binding.
