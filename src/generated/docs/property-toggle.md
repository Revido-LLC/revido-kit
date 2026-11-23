# PropertyToggle

> Bordered 28px pressed-pill or a Switch inside PropertyField for an immediate boolean record property, with an optional icon and focusable disabled explanation.

- Status: **stable**
- Category: Forms
- Import: `import { PropertyToggle } from "@revido-llc/kit";`
- Live docs: /design/components/property-toggle

A bordered 28px pressed-pill toggle for an immediate record property such as Billable.
Inside PropertyField it becomes a Switch aligned with other rail values.
Disabled toggles with a reason remain focusable to explain the restriction.
Use Checkbox for form submission and Switch for standalone settings.

## When to use

- Boolean property-bar chips; use PropertyField to render a rail Switch.
- icon identifies the property in both states. A boolean has no options or option leading.

## When not to use

- Form submission — use Checkbox.
- Standalone settings — use Switch.

## Keyboard

- Enter / Space — toggle
- Tab — focus and read a disabled reason

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `isSelected` (required) | `boolean` |  | Controlled selected for the property toggle; provide it when the application owns this state. |
| `label` (required) | `string` |  | Accessible name for the property toggle; provide it when the control needs a clear label. |
| `onChange` (required) | `(selected: boolean) => void` |  | Receive changes from the property toggle; use it to update controlled application state. |
| `disabledReason` | `string` |  | Explain why the property toggle cannot be used; provide it when disabling an available-looking action. |
| `icon` | `ReactNode` |  | Decorative property icon; stays visible in both pressed states. |
| `isDisabled` | `boolean` | `false` | Disable interaction with the property toggle; use it when the action is unavailable. |
| `layout` | `"chip" \| "field"` |  | Bordered chip, or a Switch rail value; inferred inside PropertyField. |
| `size` | `ControlSize` | `"sm"` | Control size for the property toggle; choose a compact size in dense layouts or a larger size for touch targets. |
| `variant` | `ControlVariant` | `"default"` | Visual treatment for the property toggle; choose the variant that matches its context and emphasis. |

## Examples

### Off and on with icons

Shows off and on with icons with PropertyToggle. Use it for boolean property-bar chips; use PropertyField to render a rail Switch.

Usage fragment · Supply the application values shown below.

```tsx
"use client";
import { useState } from "react";
import { Receipt } from "lucide-react";
import { Icon, PropertyToggle } from "@revido-llc/kit";

export default function Example() {
  const [billable, setBillable] = useState(false);
  return <PropertyToggle label="Billable" icon={<Icon as={Receipt} tone="tertiary" />}
    isSelected={billable} onChange={setBillable}
    isDisabled={false} disabledReason="Only finance can change billing" />;
}
```

### Text only

Shows text only with PropertyToggle. Use it for boolean property-bar chips; use PropertyField to render a rail Switch.

Usage fragment · Supply the application values shown below.

```tsx
"use client";
import { useState } from "react";
import { Receipt } from "lucide-react";
import { Icon, PropertyToggle } from "@revido-llc/kit";

export default function Example() {
  const [billable, setBillable] = useState(false);
  return <PropertyToggle label="Billable"
    isSelected={billable} onChange={setBillable}
    isDisabled={false} disabledReason="" />;
}
```

### Disabled with reason

Shows disabled with reason with PropertyToggle. Use it for boolean property-bar chips; use PropertyField to render a rail Switch.

Usage fragment · Supply the application values shown below.

```tsx
"use client";
import { useState } from "react";
import { Receipt } from "lucide-react";
import { Icon, PropertyToggle } from "@revido-llc/kit";

export default function Example() {
  const [billable, setBillable] = useState(true);
  return <PropertyToggle label="Billable" icon={<Icon as={Receipt} tone="tertiary" />}
    isSelected={billable} onChange={setBillable}
    isDisabled={true} disabledReason="Only finance can change billing" />;
}
```

### Labelled property rail

Shows labelled property rail with PropertyToggle. Use it for boolean property-bar chips; use PropertyField to render a rail Switch.

Usage fragment · Supply the application values shown below.

```tsx
"use client";
import { useState } from "react";
import { Receipt } from "lucide-react";
import { Icon, PropertyField, PropertyToggle } from "@revido-llc/kit";
export default function Example() {
  const [billable, setBillable] = useState(true);
  return <PropertyField label="Billing" layout="row">
    <PropertyToggle label="Billable" icon={<Icon as={Receipt} tone="tertiary" />} isSelected={billable} onChange={setBillable} />
  </PropertyField>;
}
```

### Literal anatomy

Bind an immediate boolean property in the consuming app.

Usage fragment · Supply the application values shown below.

```tsx
import { useState } from "react";
import { PropertyToggle } from "@revido-llc/kit";
export default function PropertyAnatomy() {
  const [selected, setSelected] = useState(false);
  return <PropertyToggle label="Archived" isSelected={selected} onChange={setSelected} />;
}
```

## Tokens

- `--secondary` — Role: neutral control fill tier, visible on popovers and dialogs. Secondary (neutral) control fill. Dark: one step above popovers, so it still shows in dialogs, sheets and menus. (oklch(0.95 0.0029 75) / dark oklch(0.31 0.007 75))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [PropertyField](/design/components/property-field.md)
- [Switch](/design/components/switch.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `icon`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "type": "string",
      "description": "Accessible name for the property toggle; provide it when the control needs a clear label."
    },
    "icon": {
      "x-kit": "node",
      "description": "Decorative property icon; stays visible in both pressed states."
    },
    "isSelected": {
      "type": "boolean",
      "description": "Controlled selected for the property toggle; provide it when the application owns this state."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disable interaction with the property toggle; use it when the action is unavailable.",
      "default": false
    },
    "disabledReason": {
      "type": "string",
      "description": "Explain why the property toggle cannot be used; provide it when disabling an available-looking action."
    },
    "layout": {
      "type": "string",
      "enum": [
        "chip",
        "field"
      ],
      "description": "Bordered chip, or a Switch rail value; inferred inside PropertyField."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "Control size for the property toggle; choose a compact size in dense layouts or a larger size for touch targets.",
      "default": "sm"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the property toggle; choose the variant that matches its context and emphasis.",
      "default": "default"
    }
  },
  "additionalProperties": false,
  "required": [
    "label",
    "isSelected"
  ]
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `property-toggle/literal-anatomy` — Bind an immediate boolean property in the consuming app.

## Unsupported props

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
