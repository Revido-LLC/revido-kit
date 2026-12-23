# PropertyNumber

> 28px localized record number with suffix, bounds, stepping and nullable clearing; add property icons through PropertyField.

- Status: **stable**
- Category: Forms
- Import: `import { PropertyNumber } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/property-number

Compact localized number for a record's estimate, hours or quantity.
Supports decimal commas, bounds and keyboard stepping through NumberField;
clearing the input returns null. Use text input for IDs and phone numbers.

## When to use

- Estimate, actual effort, hours and quantities in a record rail.
- Numbers have no option leading or icon prop. Wrap in PropertyField with icon for a labelled visual. Clearing returns null; zero remains zero; locale defaults to KitProvider.

## When not to use

- IDs or phone numbers — use a text input.
- Full form fields — use NumberField.

## Keyboard

- ↑ / ↓ — step
- Type a localized number; blur commits
- Clear — return null

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` |  | Accessible name for the property number; provide it when the control needs a clear label. |
| `onChange` (required) | `(value: number \| null) => void` |  | Receive changes from the property number; use it to update controlled application state. |
| `value` (required) | `number \| null` |  | Controlled value displayed by the property number; provide it when the application owns the current value. |
| `isDisabled` | `boolean` |  | Disable interaction with the property number; use it when the action is unavailable. |
| `locale` | `string` |  | Defaults to the locale supplied by KitProvider. |
| `max` | `number` |  | Upper allowed value for property number; set it when the domain has a maximum. |
| `min` | `number` |  | Lower allowed value for property number; set it when the domain has a minimum. |
| `size` | `ControlSize` | `"sm"` | Control size for the property number; choose a compact size in dense layouts or a larger size for touch targets. |
| `step` | `number` |  | Increment used by property number controls; set it to match the value precision. |
| `suffix` | `string` |  | Unit or symbol after the number in property number; provide it when values have a unit. |
| `variant` | `ControlVariant` |  | Visual treatment for the property number; choose the variant that matches its context and emphasis. |

## Examples

### Suffix and bounds

Shows suffix and bounds with PropertyNumber. Use it for estimate, actual effort, hours and quantities in a record rail.

Usage fragment · Supply the application values shown below.

```tsx
"use client";
import { useState } from "react";
import { Clock } from "lucide-react";
import { Icon, PropertyField, PropertyNumber } from "@revido/kit";

export default function Example() {
  const [estimate, setEstimate] = useState<number | null>(3.5);
  return (
    <PropertyNumber label="Estimate" value={estimate} onChange={setEstimate}
      suffix="SP" min={0} max={40} step={0.5}
      locale="en-US" isDisabled={false} />
  );
}
```

### Decimal comma

Shows decimal comma with PropertyNumber. Use it for estimate, actual effort, hours and quantities in a record rail.

Usage fragment · Supply the application values shown below.

```tsx
"use client";
import { useState } from "react";
import { Clock } from "lucide-react";
import { Icon, PropertyField, PropertyNumber } from "@revido/kit";

export default function Example() {
  const [estimate, setEstimate] = useState<number | null>(3.5);
  return (
    <PropertyNumber label="Estimate" value={estimate} onChange={setEstimate}
      suffix="h" min={0} max={8} step={0.5}
      locale="nl-NL" isDisabled={false} />
  );
}
```

### Empty and zero

Clear the input to return null. A zero estimate stays visible.

Usage fragment · Supply the application values shown below.

```tsx
"use client";
import { useState } from "react";
import { Clock } from "lucide-react";
import { Icon, PropertyField, PropertyNumber } from "@revido/kit";

export default function Example() {
  const [estimate, setEstimate] = useState<number | null>(null);
  return (
    <PropertyNumber label="Estimate" value={estimate} onChange={setEstimate}
      suffix="SP" min={0} max={40} step={0.5}
      locale="en-US" isDisabled={false} />
  );
}
```

### Property icon in the label

Shows property icon in the label with PropertyNumber. Use it for estimate, actual effort, hours and quantities in a record rail.

Usage fragment · Supply the application values shown below.

```tsx
"use client";
import { useState } from "react";
import { Clock } from "lucide-react";
import { Icon, PropertyField, PropertyNumber } from "@revido/kit";

export default function Example() {
  const [estimate, setEstimate] = useState<number | null>(3.5);
  return (
    <PropertyField label="Estimate" icon={<Icon as={Clock} tone="tertiary" />}>
      <PropertyNumber label="Estimate" value={estimate} onChange={setEstimate}
      suffix="SP" min={0} max={40} step={0.5}
      locale="en-US" isDisabled={false} />
    </PropertyField>
  );
}
```

### Disabled

Shows disabled with PropertyNumber. Use it for estimate, actual effort, hours and quantities in a record rail.

Usage fragment · Supply the application values shown below.

```tsx
"use client";
import { useState } from "react";
import { Clock } from "lucide-react";
import { Icon, PropertyField, PropertyNumber } from "@revido/kit";

export default function Example() {
  const [estimate, setEstimate] = useState<number | null>(3.5);
  return (
    <PropertyNumber label="Estimate" value={estimate} onChange={setEstimate}
      suffix="SP" min={0} max={40} step={0.5}
      locale="en-US" isDisabled={true} />
  );
}
```

### Hours logged

Spell out the unit in the suffix when a bare number could mean hours, days or points.

Usage fragment · Supply the application values shown below.

```tsx
import { useState } from "react";
import { PropertyNumber } from "@revido/kit";
export default function HoursLogged() {
  const [value, setValue] = useState<number | null>(6);
  return <PropertyNumber label="Hours logged" value={value} suffix="hours" onChange={setValue} />;
}
```

## Tokens

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [NumberField](https://kit.revido.co/components/number-field.md)
- [PropertyField](https://kit.revido.co/components/property-field.md)

## Agent readiness

- Readiness: **agent-actionable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "type": "string",
      "description": "Accessible name for the property number; provide it when the control needs a clear label."
    },
    "value": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ],
      "description": "Controlled value displayed by the property number; provide it when the application owns the current value."
    },
    "suffix": {
      "type": "string",
      "description": "Unit or symbol after the number in property number; provide it when values have a unit."
    },
    "min": {
      "type": "number",
      "description": "Lower allowed value for property number; set it when the domain has a minimum."
    },
    "max": {
      "type": "number",
      "description": "Upper allowed value for property number; set it when the domain has a maximum."
    },
    "step": {
      "type": "number",
      "description": "Increment used by property number controls; set it to match the value precision."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disable interaction with the property number; use it when the action is unavailable."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "description": "Control size for the property number; choose a compact size in dense layouts or a larger size for touch targets.",
      "default": "sm"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the property number; choose the variant that matches its context and emphasis."
    },
    "locale": {
      "type": "string",
      "description": "Defaults to the locale supplied by KitProvider."
    }
  },
  "additionalProperties": false,
  "required": [
    "label",
    "value"
  ]
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ]
    }
  }
]
```

### Agent actions

```json
[
  {
    "name": "propertyNumber.set",
    "args": {
      "type": "object",
      "properties": {
        "value": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ]
        }
      },
      "required": [
        "value"
      ],
      "additionalProperties": false
    },
    "kind": "data",
    "risk": "medium",
    "reversible": true,
    "describe": "Set the record's numeric property or clear it with null. The mounted control checks its bounds; the application saves the value."
  }
]
```

Commands validate shape only. The app authorizes and persists them; destructive actions always require a person.

## Candidates

- `property-number/hours-logged` — Spell out the unit in the suffix when a bare number could mean hours, days or points.

## Unsupported props

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
