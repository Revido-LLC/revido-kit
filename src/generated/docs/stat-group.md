# StatGroup

> Equal compact metric tiles by default, or label/value rows aligned with RecordDrawer properties via layout=rows.

- Status: **stable**
- Category: Data display
- Import: `import { StatGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/stat-group

Compact metrics for a drawer or record summary. The default tiles put values
first with labels below; layout="rows" uses the RecordDrawer rail label track.
Null values show an em dash.
Fits its own container: every tile shares one row when there is room and
tiles pair up two per row when there is not, so values never truncate and
labels wrap instead of cutting off. Use StatCard for dashboard headlines;
use PropertyGrid for prose properties.

## When to use

- Use layout=rows inside a RecordDrawer rail so stats share the property label track and no card surface.
- Use default tiles for drawer and page summaries of up to four or five numbers.

## When not to use

- Dashboard headlines — use StatCard.
- Prose properties — use PropertyGrid.

## Keyboard

- Tab — focus a metric and show its source hint
- Enter / Space — toggle the hint
- Escape — dismiss the hint

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `readonly StatGroupItem[]` |  | Items rendered by the stat group; provide them when configuring its content. |
| `layout` | `"tiles" \| "rows"` | `"tiles"` | Render each metric as a rail property row. The default divided tile surface is unchanged. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Property rail rows

Muted labels and values share the drawer's property track; null values use the empty tone.

Usage fragment · Supply the application values shown below.

```tsx
<StatGroup layout="rows" items={[{ label: "Steps", value: 3 }, { label: "Hours", value: null }]} />
```

### Tracking strip

Shows tracking strip with StatGroup. Use it for record rails and compact tracking summaries with two or three related numbers.

Usage fragment · Supply the application values shown below.

```tsx
<StatGroup items={[{ label: "Estimate", value: "4–7 SP", hint: "Sum of task estimates." }, { label: "Recorded", value: "3 SP" }, { label: "Completed", value: "2 SP" }]} />
```

### Empty and editable

Shows empty and editable with StatGroup. Use it for record rails and compact tracking summaries with two or three related numbers.

Usage fragment · Supply the application values shown below.

```tsx
<StatGroup items={[{ label: "Estimate", value: null }, { label: "Recorded", value: <Button variant="ghost" size="xs" onPress={editActual}>0 SP</Button> }]} />
```

### Tracking rail states

A local fixture for pointer and keyboard checks; edits only affect this example.

Usage fragment · Supply the application values shown below.

```tsx
<StatGroup items={[{ label: "Estimate", value: "4–7 SP", hint: "Sum of task estimates." }, { label: "Recorded", value: "7 SP" }, { label: "Completed", value: "7 SP" }]} />
```

### Narrow rail

Too narrow for one row, the tiles pair up two per row; labels wrap and values stay whole.

Usage fragment · Supply the application values shown below.

```tsx
<StatGroup items={[{ label: "Estimate", value: "120–180 SP" }, { label: "Recorded", value: "123.75 SP" }, { label: "Completed", value: "99.25 SP" }]} />
```

### Drawer summary

Four numbers in a drawer: one row when the drawer is wide enough, two per row when it is not. Dividers follow the layout.

Usage fragment · Supply the application values shown below.

```tsx
<StatGroup items={[
  { label: "Fee so far", value: "$1,417.50" },
  { label: "If they finish their list", value: "$1,890.00" },
  { label: "Funding", value: "100%" },
  { label: "Carried in", value: "0" },
]} />
```

## Tokens

- `--background-canvas` — App shell behind the inset panel: sidebar and outer frame. (oklch(0.964 0.0027 75) / dark oklch(0.145 0.0046 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--radius-card` — Cards and panels. (0.5rem)

## Related

- [StatCard](https://kit.revido.co/components/stat-card.md)
- [Meter](https://kit.revido.co/components/meter.md)
- [Notice](https://kit.revido.co/components/notice.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "label": {
            "type": "string"
          },
          "value": {
            "x-kit": "node"
          },
          "unit": {
            "type": "string",
            "description": "Quiet measurement unit beside a known value; omitted when the value is missing."
          },
          "hint": {
            "type": "string",
            "description": "Explain the metric's source or how it can be changed."
          },
          "valueText": {
            "type": "string",
            "description": "Full readable value for custom content (for example \"4–7 SP\")."
          }
        },
        "required": [
          "label",
          "value"
        ],
        "additionalProperties": false
      },
      "description": "Items rendered by the stat group; provide them when configuring its content."
    },
    "layout": {
      "type": "string",
      "enum": [
        "tiles",
        "rows"
      ],
      "description": "Render each metric as a rail property row. The default divided tile surface is unchanged.",
      "default": "tiles"
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "items"
  ]
}
```

## Candidates

- `stat-group/property-rail-rows` — Muted labels and values share the drawer's property track; null values use the empty tone.
- `stat-group/tracking-strip` — Shows tracking strip with StatGroup. Use it for record rails and compact tracking summaries with two or three related numbers.
- `stat-group/tracking-rail-states` — A local fixture for pointer and keyboard checks; edits only affect this example.
- `stat-group/narrow-rail` — Too narrow for one row, the tiles pair up two per row; labels wrap and values stay whole.
- `stat-group/drawer-summary` — Four numbers in a drawer: one row when the drawer is wide enough, two per row when it is not. Dividers follow the layout.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
