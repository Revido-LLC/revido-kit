# RecordFooter

> Record create/edit footer: leading danger action, then cancel and primary.

- Status: **stable**
- Category: Overlays
- Import: `import { RecordFooter } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/record-footer

Record create/edit footer: leading danger action, then cancel and primary. Stacks on phones.

## When to use

- Use RecordFooter in RecordDrawer.

## When not to use

- Use RecordDrawer for the full pattern.

## Keyboard

- J / K or ↓ / ↑ — next / previous record, after saving edits.
- Enter or ⌘Enter — expand; Escape — collapse, then close.
- Tab — properties and actions; editing fields keep their own keys.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `primary` (required) | `RecordCta` |  | Primary action shown by record footer; provide it when users can complete the main next step. |
| `cancel` | `{ label?: string; onPress: () => void; }` |  | Cancel action in record footer; provide it when users can leave the edit flow. |
| `hint` | `ReactNode` |  | Supporting hint beside record footer actions; provide it for validation or disabled-action reasons. |
| `leading` | `RecordCta` |  | Content placed before the main label in record footer; use it for an icon, avatar or other identifier. |

See [RecordDrawer](https://kit.revido.co/components/record-drawer.md) for the complete composition.

## Examples

### Create a feature

Shows RecordFooter in the RecordDrawer pattern. Use it when composing that part of RecordDrawer.

Usage fragment · Supply the application values shown below.

```tsx
<RecordDrawer isOpen={open} onOpenChange={setOpen} mode="create" recordType="feature" title={<EditableTitle mode="input" value={title} onChange={setTitle} />} footer={<RecordFooter primary={{ label: "Create feature", onPress: create, isDisabled: !title.trim(), disabledReason: "Give the feature a title." }} cancel={{ onPress: close }} />}>{description}</RecordDrawer>
```

## Tokens

- `--record-drawer-width` — Record peek with a main column and property rail. (clamp(560px, 62vw, 880px))
- `--record-drawer-width-md` — Medium record peek with stacked properties. (clamp(420px, 48vw, 640px))
- `--record-drawer-width-sm` — Compact record peek; constrained to the viewport. (clamp(320px, 38vw, 480px))
- `--background-canvas` — App shell behind the inset panel: sidebar and outer frame. (oklch(0.964 0.0027 75) / dark oklch(0.145 0.0046 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))

## Related

- [Peek](https://kit.revido.co/components/peek.md)
- [EditableTitle](https://kit.revido.co/components/editable-title.md)
- [PropertySelect](https://kit.revido.co/components/property-select.md)
- [Disclosure](https://kit.revido.co/components/disclosure.md)
- [ProgressPill](https://kit.revido.co/components/progress-pill.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `hint`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "primary": {
      "type": "object",
      "properties": {
        "label": {
          "type": "string"
        },
        "isDisabled": {
          "type": "boolean"
        },
        "disabledReason": {
          "type": "string"
        },
        "isHidden": {
          "type": "boolean"
        },
        "tone": {
          "type": "string",
          "enum": [
            "default",
            "danger"
          ]
        },
        "confirm": {
          "$ref": "#/definitions/shared1"
        }
      },
      "required": [
        "label"
      ],
      "additionalProperties": false,
      "description": "Primary action shown by record footer; provide it when users can complete the main next step."
    },
    "cancel": {
      "type": "object",
      "properties": {
        "label": {
          "type": "string"
        }
      },
      "additionalProperties": false,
      "description": "Cancel action in record footer; provide it when users can leave the edit flow."
    },
    "leading": {
      "type": "object",
      "properties": {
        "label": {
          "type": "string"
        },
        "isDisabled": {
          "type": "boolean"
        },
        "disabledReason": {
          "type": "string"
        },
        "isHidden": {
          "type": "boolean"
        },
        "tone": {
          "type": "string",
          "enum": [
            "default",
            "danger"
          ]
        },
        "confirm": {
          "$ref": "#/definitions/shared1"
        }
      },
      "required": [
        "label"
      ],
      "additionalProperties": false,
      "description": "Content placed before the main label in record footer; use it for an icon, avatar or other identifier."
    },
    "hint": {
      "x-kit": "node",
      "description": "Supporting hint beside record footer actions; provide it for validation or disabled-action reasons."
    }
  },
  "additionalProperties": false,
  "required": [
    "primary"
  ],
  "definitions": {
    "shared1": {
      "type": "object",
      "properties": {
        "title": {
          "type": "string"
        },
        "description": {
          "type": "string"
        },
        "confirmLabel": {
          "type": "string"
        },
        "hold": {
          "type": "boolean"
        }
      },
      "required": [
        "title",
        "description",
        "confirmLabel"
      ],
      "additionalProperties": false
    }
  }
}
```

## Candidates

- `record-footer/record-inside-another-panel` — Set embedded when the surface around it already owns focus and closing.

## Unsupported props

- `primary.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `cancel.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `leading.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
