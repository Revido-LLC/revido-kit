# PropertyValue

> Quiet read-only property pill with tabular numerals, an optional icon, or any shared Option leading visual.

- Status: **stable**
- Category: Data display
- Import: `import { PropertyValue } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/property-value

Quiet read-only record value with tabular numerals, optionally led by an icon.
Use for computed facts in a property rail; use PropertySelect or
PropertyNumber when the viewer can change the value.

## When to use

- Computed values and facts in a record rail.
- leading takes precedence over icon. Use status, priority, avatar, company, color or custom icon without making the value interactive.

## When not to use

- Editable numbers — use PropertyNumber.
- Editable choices — use PropertySelect.

## Keyboard

- Read-only; adds no tab stop

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Content rendered inside the property value; provide it when composing its body or slots. |
| `icon` | `ReactNode` |  | Icon shown by property value; choose it when the item needs a recognizable visual cue. |
| `isEmpty` | `boolean` | `false` | Read-only placeholder state, such as an unassigned owner. |
| `leading` | `OptionLeading` |  | Semantic value visual (status, avatar, priority, color or custom icon); takes precedence over icon. |
| `unit` | `ReactNode` |  | Inline unit for a computed fact, e.g. 7 SP. |

## Examples

### Plain facts and property icon

Shows plain facts and property icon with PropertyValue. Use it for computed values and facts in a record rail.

Usage fragment · Supply the application values shown below.

```tsx
import { Clock } from "lucide-react";
import { Icon, PropertyValue } from "@revido/kit";
export default function Example() {
  return <>
    <PropertyValue>12.5 SP</PropertyValue>
    <PropertyValue icon={<Icon as={Clock} tone="tertiary" />}>2h 30m</PropertyValue>
  </>;
}
```

### Every value visual

Shows every value visual with PropertyValue. Use it for computed values and facts in a record rail.

Usage fragment · Supply the application values shown below.

```tsx
import { Clock } from "lucide-react";
import { Icon, PropertyValue } from "@revido/kit";
export default function Example() {
  return <>
    <PropertyValue leading={{ kind: "status", category: "in-progress" }}>In progress</PropertyValue>
    <PropertyValue leading={{ kind: "priority", level: "high" }}>High</PropertyValue>
    <PropertyValue leading={{ kind: "avatar", name: "Ana Costa" }}>Ana Costa</PropertyValue>
    <PropertyValue leading={{ kind: "avatar", name: "Revido", shape: "company" }}>Revido</PropertyValue>
    <PropertyValue leading={{ kind: "color", color: "var(--primary)" }}>Design</PropertyValue>
    <PropertyValue leading={{ kind: "icon", icon: <Icon as={Clock} tone="tertiary" /> }}>2h 30m</PropertyValue>
  </>;
}
```

### Leading precedence

Shows leading precedence with PropertyValue. Use it for computed values and facts in a record rail.

Usage fragment · Supply the application values shown below.

```tsx
import { Clock } from "lucide-react";
import { Icon, PropertyValue } from "@revido/kit";
export default function Example() {
  return <PropertyValue icon={<Icon as={Clock} />} leading={{ kind: "status", category: "done" }}>Done</PropertyValue>;
}
```

### Centred icon, text and unit

The leading visual, the value and its unit share one centred line, so a mixed value such as a status icon plus '2h 30m' stays optically level.

Usage fragment · Supply the application values shown below.

```tsx
import { Clock } from "lucide-react";
import { Icon, PropertyValue } from "@revido/kit";
export default function Example() {
  return <>
    <PropertyValue leading={{ kind: "status", category: "in-progress" }} unit="SP">7</PropertyValue>
    <PropertyValue icon={<Icon as={Clock} tone="tertiary" />}>2h 30m</PropertyValue>
  </>;
}
```

### No value yet

Shows no value yet with PropertyValue. Use it for computed values and facts in a record rail.

Usage fragment · Supply the application values shown below.

```tsx
import { PropertyValue } from "@revido/kit";
const actual: number | null = null;
export default function Example() {
  return <PropertyValue>{actual ?? "—"}</PropertyValue>;
}
```

### Plain text value

Show a fact that people can read here but have to change somewhere else.

Usage fragment · Supply the application values shown below.

```tsx
import { PropertyValue } from "@revido/kit";
export default function ProjectClient() {
  return <PropertyValue>Harbor Studio</PropertyValue>;
}
```

## Tokens

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [Option](https://kit.revido.co/components/option.md)
- [PropertyNumber](https://kit.revido.co/components/property-number.md)
- [PropertyField](https://kit.revido.co/components/property-field.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`, `unit`, `icon`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "children": {
      "x-kit": "node",
      "description": "Content rendered inside the property value; provide it when composing its body or slots."
    },
    "unit": {
      "x-kit": "node",
      "description": "Inline unit for a computed fact, e.g. 7 SP."
    },
    "icon": {
      "x-kit": "node",
      "description": "Icon shown by property value; choose it when the item needs a recognizable visual cue."
    },
    "leading": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "icon"
            },
            "icon": {
              "type": "string",
              "enum": [
                "bell",
                "check",
                "chevron-down",
                "chevron-left",
                "chevron-right",
                "chevron-up",
                "circle-help",
                "clipboard",
                "file-text",
                "flag",
                "folder-kanban",
                "folder-open",
                "inbox",
                "info",
                "mail",
                "message-square",
                "minus",
                "octagon-alert",
                "pencil",
                "plus",
                "search",
                "settings",
                "sparkles",
                "trash-2",
                "user",
                "users",
                "x",
                "revido-assistant"
              ]
            },
            "tone": {
              "type": "string",
              "enum": [
                "danger",
                "default",
                "info",
                "primary",
                "secondary",
                "success",
                "tertiary",
                "warning"
              ]
            }
          },
          "required": [
            "kind",
            "icon"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "status"
            },
            "category": {
              "type": "string",
              "enum": [
                "backlog",
                "blocked",
                "cancelled",
                "done",
                "in-progress",
                "in-review",
                "todo"
              ]
            },
            "color": {
              "type": "string"
            },
            "progress": {
              "type": "number"
            }
          },
          "required": [
            "kind",
            "category"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "avatar"
            },
            "name": {
              "type": "string"
            },
            "src": {
              "type": "string"
            },
            "shape": {
              "type": "string",
              "enum": [
                "person",
                "company"
              ]
            }
          },
          "required": [
            "kind",
            "name"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "color"
            },
            "color": {
              "type": "string"
            }
          },
          "required": [
            "kind",
            "color"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "flag"
            },
            "country": {
              "type": "string"
            }
          },
          "required": [
            "kind",
            "country"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "priority"
            },
            "level": {
              "type": "string",
              "enum": [
                "none",
                "low",
                "medium",
                "high",
                "urgent"
              ]
            }
          },
          "required": [
            "kind",
            "level"
          ],
          "additionalProperties": false
        }
      ],
      "description": "Semantic value visual (status, avatar, priority, color or custom icon); takes precedence over icon."
    },
    "isEmpty": {
      "type": "boolean",
      "description": "Read-only placeholder state, such as an unassigned owner.",
      "default": false
    }
  },
  "additionalProperties": false,
  "required": [
    "children"
  ]
}
```

## Candidates

- `property-value/no-value-yet` — Shows no value yet with PropertyValue. Use it for computed values and facts in a record rail.
- `property-value/plain-text-value` — Show a fact that people can read here but have to change somewhere else.
