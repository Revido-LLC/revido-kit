# MapRoute

> A driven route on a MapView: a solid line with a light edge, so it stays readable on roads and on live traffic.

- Status: **beta**
- Category: Data display
- Import: `import { MapRoute } from "@revido/kit/map";`
- Live docs: https://kit.revido.co/components/map-route

A driven route on a MapView: a solid line with a light edge, so it stays readable on roads and on live traffic.
It says nothing to screen readers; give the distance, time and stops as text next to the map.

## When to use

- Use MapRoute in MapView.

## When not to use

- Use MapView for the full pattern.

## Keyboard

- Tab — moves to the map, its zoom and fit buttons, and every marker with onPress
- Arrow keys — move the map while it has focus; + and - zoom
- Enter / Space — press the focused marker or button

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `path` (required) | `string \| readonly LatLng[]` |  | The line to draw: points in order, or the encoded polyline that Google's routing services return. |
| `tone` | `"primary" \| "neutral"` | `"primary"` | `primary` for the route in use, `neutral` for one that is done or only offered. |

## Sample

Short and complete, with made-up data.

```tsx
import { MapRoute, MapProvider, MapView } from "@revido/kit/map";

export function Example() {
  return (
    <MapProvider apiKey="your-maps-key" mapId="your-map-id">
      <MapView label="Delivery stops" defaultCenter={{ lat: 52.37, lng: 4.9 }} defaultZoom={12}>
        <MapRoute path={[{ lat: 52.37, lng: 4.9 }, { lat: 52.38, lng: 4.92 }]} />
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
    "path": {
      "anyOf": [
        {
          "type": "string"
        },
        {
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
      ],
      "description": "The line to draw: points in order, or the encoded polyline that Google's routing services return."
    },
    "tone": {
      "type": "string",
      "enum": [
        "primary",
        "neutral"
      ],
      "description": "`primary` for the route in use, `neutral` for one that is done or only offered.",
      "default": "primary"
    }
  },
  "additionalProperties": false,
  "required": [
    "path"
  ]
}
```

## Candidates

- `map-route/sample` — A short, complete MapRoute.
