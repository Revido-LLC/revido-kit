# MapAreaEditor

> A map on which someone draws an area and changes it, with a finger, a mouse or the keyboard.

- Status: **beta**
- Category: Forms
- Import: `import { MapAreaEditor } from "@revido/kit/map";`
- Live docs: https://kit.revido.co/components/map-area-editor

Lets someone draw an area on a map and change it, with a finger, a mouse or the keyboard: tap to add corners, drag
them, and tap the small handle in the middle of a side to add a corner there. It has its own MapView and undo. It
fills a flex or grid parent; give that parent a height of 32rem or more, so the map keeps its size when the buttons
wrap on a phone. Use it for delivery zones and service areas; to only show areas, use MapView with MapArea.

## When to use

- Drawing a delivery zone, a service area or a region
- Changing the border of an area next to its neighbours

## When not to use

- Showing areas without changing them: use MapView with MapArea
- Choosing one exact point: use MapPinPicker

## Keyboard

- Tab: moves through the map, the corners and the middle handles in the order of the outline
- Arrow keys: move the focused corner by 10 pixels; with Shift by 50
- Enter / Space on a corner: select it; on a middle handle: add a corner there
- Delete / Backspace: remove the focused corner
- Escape: clear the selection
- “Start with a square” draws the first four corners without a pointer

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` |  | What is being drawn, for screen readers, e.g. "Delivery zone North". |
| `onChange` (required) | `(points: LatLng[]) => void` |  | Called once for every finished change, with corners rounded to 6 decimals (about 10 cm). An unfinished or crossing outline is passed on too: check it with `areaProblem` before you save. |
| `value` (required) | `readonly LatLng[]` |  | The corners in order, or an empty array to start a new area. The shape closes itself. |
| `defaultCenter` | `LatLng` |  | Where the map starts while there are no corners. Without it, the map starts at `others`. |
| `gestures` | `"cooperative" \| "greedy"` |  | `cooperative` lets one finger scroll the page and two move the map; choose `greedy` (one finger moves the map) only where the map fills the screen and there is no page to scroll. |
| `isDisabled` | `boolean` | `false` | Shows the area without letting anyone change it. |
| `others` | `readonly { id: string; label: string; points: readonly LatLng[]; tone?: MapAreaTone; }[]` | `[]` | Areas shown for reference, such as the neighbouring zones. They cannot be changed here. |
| `tone` | `MapAreaTone` | `1` | Colour of the area, from 1 to 8. |

## Sample

Short and complete, with made-up data.

```tsx
"use client";

import { MapAreaEditor, MapProvider } from "@revido/kit/map";
import { useState } from "react";

export function Example() {
  const [points, setPoints] = useState([{ lat: 52.38, lng: 4.88 }, { lat: 52.38, lng: 4.92 }, { lat: 52.36, lng: 4.9 }]);

  return (
    <MapProvider apiKey="your-maps-key" mapId="your-map-id">
      <MapAreaEditor label="Delivery area" value={points} onChange={setPoints} />
    </MapProvider>
  );
}
```

## Examples

### New area

An empty value starts a new area at `defaultCenter`. The parent gives the height; 32rem leaves room for the map and wrapped buttons on a phone.

Usage fragment · Supply the application values shown below.

```tsx
const [points, setPoints] = useState<readonly LatLng[]>([]);

<MapProvider apiKey={mapsKey} mapId={mapId}>
  <div className="flex h-(--size-step-128) min-w-0">
    <MapAreaEditor label="Delivery zone North" value={points} onChange={setPoints} defaultCenter={{ lat: 52.094, lng: 5.12 }} />
  </div>
</MapProvider>
```

### Next to other areas

`others` shows the neighbouring zones for reference. Presses go through them to the map.

Usage fragment · Supply the application values shown below.

```tsx
<MapAreaEditor
  label="Delivery zone North"
  value={points}
  onChange={setPoints}
  tone={1}
  others={[{ id: "south", label: "South", points: south, tone: 2 }]}
/>
```

### Check before saving

`onChange` also passes on an outline that is not finished or crosses itself. `areaProblem` says what is wrong; the server should check it too.

Usage fragment · Supply the application values shown below.

```tsx
<MapAreaEditor label="Delivery zone North" value={points} onChange={setPoints} />
<Button disabled={areaProblem(points) !== null} onPress={save}>Save zone</Button>
```

### Disabled

Shows the area; nobody can change it.

Usage fragment · Supply the application values shown below.

```tsx
<MapAreaEditor label="Delivery zone North" value={points} onChange={setPoints} isDisabled />
```

## Tokens

- `--chart-cat-1` — Categorical chart colour 1 — only when more than 4 series must be told apart. (oklch(0.6 0.15 264) / dark oklch(0.7 0.14 264))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--background-control` — Resting background of every input-like control (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--size-step-12` — Kit inner-part size scale step 12 (48px). Parent layouts own component dimensions. (3rem)

## Related

- [MapArea](https://kit.revido.co/components/map-area.md)
- [MapPinPicker](https://kit.revido.co/components/map-pin-picker.md)
- [MapView](https://kit.revido.co/components/map-view.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit/map`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "value": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      },
      "description": "The corners in order, or an empty array to start a new area. The shape closes itself."
    },
    "label": {
      "type": "string",
      "description": "What is being drawn, for screen readers, e.g. \"Delivery zone North\"."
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
      "description": "Colour of the area, from 1 to 8.",
      "default": 1
    },
    "others": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Unique among the others."
          },
          "label": {
            "type": "string",
            "description": "Name drawn inside the area."
          },
          "points": {
            "type": "array",
            "items": {
              "$ref": "#/definitions/shared1"
            },
            "description": "The corners in order."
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
            "description": "Colour from 1 to 8."
          }
        },
        "required": [
          "id",
          "label",
          "points"
        ],
        "additionalProperties": false
      },
      "description": "Areas shown for reference, such as the neighbouring zones. They cannot be changed here.",
      "default": []
    },
    "defaultCenter": {
      "type": "object",
      "properties": {
        "lat": {
          "$ref": "#/definitions/shared2"
        },
        "lng": {
          "$ref": "#/definitions/shared3"
        }
      },
      "required": [
        "lat",
        "lng"
      ],
      "additionalProperties": false,
      "description": "Where the map starts while there are no corners. Without it, the map starts at `others`."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Shows the area without letting anyone change it.",
      "default": false
    },
    "gestures": {
      "type": "string",
      "enum": [
        "cooperative",
        "greedy"
      ],
      "description": "`cooperative` lets one finger scroll the page and two move the map; choose `greedy` (one finger moves the map) only\nwhere the map fills the screen and there is no page to scroll."
    }
  },
  "additionalProperties": false,
  "required": [
    "value",
    "label"
  ],
  "definitions": {
    "shared2": {
      "type": "number",
      "description": "Degrees north of the equator, from -90 to 90."
    },
    "shared3": {
      "type": "number",
      "description": "Degrees east of Greenwich, from -180 to 180."
    },
    "shared1": {
      "type": "object",
      "properties": {
        "lat": {
          "$ref": "#/definitions/shared2"
        },
        "lng": {
          "$ref": "#/definitions/shared3"
        }
      },
      "required": [
        "lat",
        "lng"
      ],
      "additionalProperties": false
    }
  }
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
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
      }
    }
  }
]
```

## Candidates

- `map-area-editor/sample` — A short, complete MapAreaEditor.

## Unsupported props

- `onChange` — Event handler; use component events/actions with an app binding.
