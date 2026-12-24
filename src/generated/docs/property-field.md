# PropertyField

> Associated property label and value. Rail groups share a content-sized label column capped at 40% / 7rem, giving values the remaining width; long values wrap or expose their complete text.

- Status: **stable**
- Category: Forms
- Import: `import { PropertyField } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/property-field

Quiet sentence-case label and a record property control, stacked or in a row.
Property controls inherit its generated id; pass htmlFor for other controls.
Use FieldLabel for conventional form labels and headings for whole sections.

## When to use

- Label a control in a record rail. icon belongs to the label; the child's leading belongs to its value.
- Use span 2 inside a two-column PropertyGrid; htmlFor associates controls outside the property family.

## When not to use

- Uppercase labels or custom field grids in a rail — keep sentence case and the shared label column.
- Conventional form labels — use FieldLabel.
- Section headings — use Disclosure.

## Keyboard

- Tab — focus the associated control

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Content rendered inside the property field; provide it when composing its body or slots. |
| `label` (required) | `string` |  | Accessible name for the property field; provide it when the control needs a clear label. |
| `htmlFor` | `string` |  | Explicit id for a control outside the property family. |
| `icon` | `ReactNode` |  | Decorative property icon beside the label; value visuals belong to the child control. |
| `isEmpty` | `boolean` | `false` | Mark an app-supplied date, credential or inline action as empty. The Kit applies the rail placeholder tone. |
| `labelAdornment` | `ReactNode` |  | Content beside the field label in property field; use it for a required marker or hint. |
| `layout` | `"stacked" \| "row"` | `"row"` | Single-line label and value. Rail labels share the drawer's 7rem track; tall values align to the first control line. |
| `span` | `1 \| 2` | `1` | Span both columns in a form grid; rail placement always keeps a single row column. |

## Examples

### Stacked label and property icon

Shows stacked label and property icon with PropertyField. Use it for label a control in a record rail. icon belongs to the label; the child's leading belongs to its value.

Usage fragment · Supply the application values shown below.

```tsx
"use client";
import { useState } from "react";
import { Clock } from "lucide-react";
import { Icon, PropertyField, PropertyNumber } from "@revido/kit";

export default function Example() {
  const [estimate, setEstimate] = useState<number | null>(3.5);
  return (
    <PropertyField label="Estimate" layout="stacked" icon={<Icon as={Clock} tone="tertiary" />}>
      <PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} suffix="SP" />
    </PropertyField>
  );
}
```

### Compact row and adornment

Shows compact row and adornment with PropertyField. Use it for label a control in a record rail. icon belongs to the label; the child's leading belongs to its value.

Usage fragment · Supply the application values shown below.

```tsx
"use client";
import { useState } from "react";
import { Clock } from "lucide-react";
import { Icon, PropertyField, PropertyNumber } from "@revido/kit";

export default function Example() {
  const [estimate, setEstimate] = useState<number | null>(3.5);
  return (
    <PropertyField label="Estimate" layout="row" labelAdornment={<span>Optional</span>}>
      <PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} suffix="SP" />
    </PropertyField>
  );
}
```

### Optional and empty placeholder

The label keeps its weight while the Optional hint and an empty value step back to the muted placeholder tone.

Usage fragment · Supply the application values shown below.

```tsx
import { PropertyField, PropertyValue } from "@revido/kit";
export default function Example() {
  return <>
    <PropertyField label="Due date" labelAdornment={<span>Optional</span>}><PropertyValue isEmpty>Add a date</PropertyValue></PropertyField>
    <PropertyField label="Owner"><PropertyValue>Ana Costa</PropertyValue></PropertyField>
  </>;
}
```

### Property icon and value avatar

The label's user icon and the selected person's avatar have different roles.

Usage fragment · Supply the application values shown below.

```tsx
"use client";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import { Icon, PropertyField, PropertySelect, personOption } from "@revido/kit";
const people = [personOption({ id: "ana", name: "Ana Costa" })];
export default function Example() {
  const [assignee, setAssignee] = useState<string | null>("ana");
  return <PropertyField label="Assignee" layout="row" icon={<Icon as={UserPlus} tone="tertiary" />}>
    <PropertySelect label="Assignee" searchable options={people} value={assignee} onChange={setAssignee} allowNone noneLabel="Unassigned" />
  </PropertyField>;
}
```

### Narrow property rail

Labels share one bounded column while longer values wrap with their complete text available.

Usage fragment · Supply the application values shown below.

```tsx
import { RecordSection, PropertyGrid, PropertyField, PropertyValue } from "@revido/kit";
export default function Example() { return <RecordSection title="Tracking" placement="rail"><PropertyGrid><PropertyField label="Review"><PropertyValue>Review discrepancy before QA</PropertyValue></PropertyField></PropertyGrid></RecordSection>; }
```

### Spanning and explicit control association

Shows spanning and explicit control association with PropertyField. Use it for label a control in a record rail. icon belongs to the label; the child's leading belongs to its value.

Usage fragment · Supply the application values shown below.

```tsx
import { Input, PropertyField, PropertyGrid } from "@revido/kit";
export default function Example() {
  return <PropertyGrid columns={2}>
    <PropertyField label="Reference" htmlFor="reference" span={2} labelAdornment={<span>Optional</span>}>
      <Input id="reference" defaultValue="REV-42" />
    </PropertyField>
  </PropertyGrid>;
}
```

### Editable text property

Put any Kit input inside PropertyField to line it up with the other properties in a rail. Match htmlFor to the input's id so the label names it.

Usage fragment · Supply the application values shown below.

```tsx
import { PropertyField, Input } from "@revido/kit";
export default function BillingContact() {
  return <PropertyField label="Billing contact" htmlFor="billing-contact"><Input id="billing-contact" defaultValue="Priya Nair" /></PropertyField>;
}
```

## Tokens

- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `font-size-xs`

## Related

- [PropertyGrid](https://kit.revido.co/components/property-grid.md)
- [PropertyNumber](https://kit.revido.co/components/property-number.md)
- [PropertySelect](https://kit.revido.co/components/property-select.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `icon`, `children`, `labelAdornment`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "type": "string",
      "description": "Accessible name for the property field; provide it when the control needs a clear label."
    },
    "icon": {
      "x-kit": "node",
      "description": "Decorative property icon beside the label; value visuals belong to the child control."
    },
    "children": {
      "x-kit": "node",
      "description": "Content rendered inside the property field; provide it when composing its body or slots."
    },
    "span": {
      "type": "number",
      "enum": [
        1,
        2
      ],
      "description": "Span both columns in a form grid; rail placement always keeps a single row column.",
      "default": 1
    },
    "layout": {
      "type": "string",
      "enum": [
        "stacked",
        "row"
      ],
      "description": "Single-line label and value. Rail labels share the drawer's 7rem track; tall values align to the first control line.",
      "default": "row"
    },
    "htmlFor": {
      "type": "string",
      "description": "Explicit id for a control outside the property family."
    },
    "labelAdornment": {
      "x-kit": "node",
      "description": "Content beside the field label in property field; use it for a required marker or hint."
    },
    "isEmpty": {
      "type": "boolean",
      "description": "Mark an app-supplied date, credential or inline action as empty. The Kit applies the rail placeholder tone.",
      "default": false
    }
  },
  "additionalProperties": false,
  "required": [
    "label",
    "children"
  ]
}
```

## Candidates

- `property-field/editable-text-property` — Put any Kit input inside PropertyField to line it up with the other properties in a rail. Match htmlFor to the input's id so the label names it.
