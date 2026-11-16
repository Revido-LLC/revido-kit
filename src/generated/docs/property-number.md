# PropertyNumber

> 28px localized record number with suffix, bounds, stepping and nullable clearing; add property icons through PropertyField.

- Status: **stable**
- Category: Forms
- Import: `import { PropertyNumber } from "@revido-llc/kit";`
- Live docs: /design/components/property-number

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
| `label` (required) | `string` |  |  |
| `onChange` (required) | `(value: number \| null) => void` |  |  |
| `value` (required) | `number \| null` |  |  |
| `isDisabled` | `boolean` |  |  |
| `locale` | `string` |  | Defaults to the locale supplied by KitProvider. |
| `max` | `number` |  |  |
| `min` | `number` |  |  |
| `size` | `ControlSize` | `"sm"` |  |
| `step` | `number` |  |  |
| `suffix` | `string` |  |  |
| `variant` | `ControlVariant` |  |  |

## Examples

### Suffix and bounds

```tsx
"use client";
import { useState } from "react";
import { Clock } from "lucide-react";
import { Icon, PropertyField, PropertyNumber } from "@revido-llc/kit";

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

```tsx
"use client";
import { useState } from "react";
import { Clock } from "lucide-react";
import { Icon, PropertyField, PropertyNumber } from "@revido-llc/kit";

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

```tsx
"use client";
import { useState } from "react";
import { Clock } from "lucide-react";
import { Icon, PropertyField, PropertyNumber } from "@revido-llc/kit";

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

```tsx
"use client";
import { useState } from "react";
import { Clock } from "lucide-react";
import { Icon, PropertyField, PropertyNumber } from "@revido-llc/kit";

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

```tsx
"use client";
import { useState } from "react";
import { Clock } from "lucide-react";
import { Icon, PropertyField, PropertyNumber } from "@revido-llc/kit";

export default function Example() {
  const [estimate, setEstimate] = useState<number | null>(3.5);
  return (
    <PropertyNumber label="Estimate" value={estimate} onChange={setEstimate}
      suffix="SP" min={0} max={40} step={0.5}
      locale="en-US" isDisabled={true} />
  );
}
```

### Literal anatomy

Bind a localized number property in the consuming app.

```tsx
import { useState } from "react";
import { PropertyNumber } from "@revido-llc/kit";
export default function PropertyAnatomy() {
  const [value, setValue] = useState<number | null>(3);
  return <PropertyNumber label="Estimate" value={value} suffix="points" onChange={setValue} />;
}
```

## Tokens

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--ring` — Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [NumberField](/design/components/number-field.md)
- [PropertyField](/design/components/property-field.md)

## Agent readiness

- Readiness: **agent-actionable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "label": {
      "type": "string"
    },
    "value": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ]
    },
    "suffix": {
      "type": "string"
    },
    "min": {
      "type": "number"
    },
    "max": {
      "type": "number"
    },
    "step": {
      "type": "number"
    },
    "isDisabled": {
      "type": "boolean"
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg",
        "compact"
      ],
      "default": "sm"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ]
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

- `property-number/literal-anatomy` — Bind a localized number property in the consuming app.

## Unsupported props

- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
