# MapProvider

> Gives every map below it one Google Maps key and map ID.

- Status: **beta**
- Category: Data display
- Import: `import { MapProvider } from "@revido/kit/map";`
- Live docs: https://kit.revido.co/components/map-provider

Gives every map below it one Google Maps key and map ID. Google's code is loaded once, when the first map appears,
in the language of the Kit locale; pages without a map download nothing.

## When to use

- Use MapProvider in MapView.

## When not to use

- Use MapView for the full pattern.

## Keyboard

- Tab — moves to the map, its zoom and fit buttons, and every marker with onPress
- Arrow keys — move the map while it has focus; + and - zoom
- Enter / Space — press the focused marker or button

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `apiKey` (required) | `string \| undefined` |  | Browser key for the Google Maps JavaScript API. Every visitor can read it, so restrict it to that one API and to your own addresses. Without a key, maps show a designed "not set up" state and request nothing. |
| `children` (required) | `ReactNode` |  | The part of the app that shows maps. Wrapping the whole app costs nothing: Google's code loads with the first map. |
| `mapId` (required) | `string` |  | Map ID from the Google Cloud console. Markers need one; its style may follow light and dark mode. |

## Sample

Short and complete, with made-up data.

```tsx
import { MapProvider, MapView, MapMarker } from "@revido/kit/map";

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
    "apiKey": {
      "type": "string",
      "description": "Browser key for the Google Maps JavaScript API. Every visitor can read it, so restrict it to that one API and to\nyour own addresses. Without a key, maps show a designed \"not set up\" state and request nothing."
    },
    "mapId": {
      "type": "string",
      "description": "Map ID from the Google Cloud console. Markers need one; its style may follow light and dark mode."
    },
    "children": {
      "x-kit": "node",
      "description": "The part of the app that shows maps. Wrapping the whole app costs nothing: Google's code loads with the first map."
    }
  },
  "additionalProperties": false,
  "required": [
    "apiKey",
    "mapId",
    "children"
  ]
}
```

## Candidates

- `map-provider/sample` — A short, complete MapProvider.
