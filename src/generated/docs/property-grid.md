# PropertyGrid

> One or two tightly spaced columns of record property fields; two become one where they do not fit. In a RecordDrawer rail, every grid shares the drawer's token-backed label track.

- Status: **stable**
- Category: Layout
- Import: `import { PropertyGrid } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/property-grid

One or two tightly spaced columns of record properties. Use inside a
compact Disclosure. RecordDrawer rail placement always uses one shared label track.
Use a regular form layout for long data-entry forms.

## When to use

- RecordDrawer rail placement automatically keeps one shared property label track, including existing two-column callers and direct field selects.
- Tracking and metadata groups in a record property rail.

## When not to use

- Page layout — use Page.
- Long data-entry forms — use a regular form layout.

## Keyboard

- Tab — move through child controls in reading order

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | The `PropertyField`s. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `columns` | `1 \| 2` | `1` | One or two columns. Two become one where they would be too narrow for a name and its value; a drawer rail always has one. |

## Examples

### Tracking grid

Shows tracking grid with PropertyGrid. Use it for recordSection rail placement automatically keeps a single property column, including existing two-column callers.

Usage fragment · Supply the application values shown below.

```tsx
"use client";
import { useState } from "react";
import { PropertyField, PropertyGrid, PropertyNumber, PropertyToggle } from "@revido/kit";

export default function TrackingProperties() {
  const [estimate, setEstimate] = useState<number | null>(3.5);
  const [actual, setActual] = useState<number | null>(2.5);
  const [billable, setBillable] = useState(true);
  return <PropertyGrid columns={2}>
    <PropertyField label="Estimate"><PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} suffix="SP" /></PropertyField>
    <PropertyField label="Actual"><PropertyNumber label="Actual" value={actual} onChange={setActual} suffix="SP" /></PropertyField>
    <PropertyField label="Billing" span={2}><PropertyToggle label="Billable" isSelected={billable} onChange={setBillable} /></PropertyField>
  </PropertyGrid>;
}
```

### Single column

Shows single column with PropertyGrid. Use it for recordSection rail placement automatically keeps a single property column, including existing two-column callers.

Usage fragment · Supply the application values shown below.

```tsx
"use client";
import { useState } from "react";
import { PropertyField, PropertyGrid, PropertyNumber, PropertyToggle } from "@revido/kit";

export default function TrackingProperties() {
  const [estimate, setEstimate] = useState<number | null>(3.5);
  const [actual, setActual] = useState<number | null>(2.5);
  const [billable, setBillable] = useState(true);
  return <PropertyGrid columns={1}>
    <PropertyField label="Estimate"><PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} suffix="SP" /></PropertyField>
    <PropertyField label="Actual"><PropertyNumber label="Actual" value={actual} onChange={setActual} suffix="SP" /></PropertyField>
    <PropertyField label="Billing" span={1}><PropertyToggle label="Billable" isSelected={billable} onChange={setBillable} /></PropertyField>
  </PropertyGrid>;
}
```

### Estimate beside its owner

Mix editable and read-only properties in one grid; the labels and values still line up.

Usage fragment · Supply the application values shown below.

```tsx
import { useState } from "react";
import { PropertyGrid, PropertyField, PropertyNumber, PropertyValue } from "@revido/kit";
export default function TaskEstimate() {
  const [value, setValue] = useState<number | null>(3);
  return <PropertyGrid>
    <PropertyField label="Estimate"><PropertyNumber label="Estimate" value={value} onChange={setValue} /></PropertyField>
    <PropertyField label="Owner"><PropertyValue>Marco Silva</PropertyValue></PropertyField>
  </PropertyGrid>;
}
```

## Tokens

- `spacing`

## Related

- [PropertyField](https://kit.revido.co/components/property-field.md)
- [Disclosure](https://kit.revido.co/components/disclosure.md)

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
    "columns": {
      "type": "number",
      "enum": [
        1,
        2
      ],
      "description": "One or two columns. Two become one where they would be too narrow for a name and its value; a drawer rail always has one.",
      "default": 1
    },
    "children": {
      "x-kit": "node",
      "description": "The `PropertyField`s."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "children"
  ]
}
```

## Candidates

- `property-grid/estimate-beside-its-owner` — Mix editable and read-only properties in one grid; the labels and values still line up.
