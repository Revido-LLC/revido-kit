# RecordDecisionBar

> The current viewer's decision: one primary, one secondary and a concise reason.

- Status: **stable**
- Category: Overlays
- Import: `import { RecordDecisionBar } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/record-decision-bar

The current viewer's decision: one primary, one secondary and a concise reason.

## When to use

- Use RecordDecisionBar in RecordDrawer.

## When not to use

- Use RecordDrawer for the full pattern.

## Keyboard

- J / K or ↓ / ↑ — next / previous record, after saving edits.
- Enter or ⌘Enter — expand; Escape — collapse, then close.
- Tab — properties and actions; editing fields keep their own keys.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `message` (required) | `ReactNode` |  | Main message shown by record decision bar; provide it when communicating the current state. |
| `checklist` | `readonly ChecklistItem[]` |  | Requirement items shown by record decision bar; provide them when a decision depends on completion. |
| `primary` | `RecordCta` |  | Primary action shown by record decision bar; provide it when users can complete the main next step. |
| `secondary` | `RecordCta` |  | Secondary action in record decision bar; provide it when an alternative next step is available. |
| `tone` | `"info" \| "warning"` | `"info"` | Semantic colour treatment for the record decision bar; choose it to convey status or action intent. |

See [RecordDrawer](https://kit.revido.co/components/record-drawer.md) for the complete composition.

## Examples

### Decision with checklist

Shows RecordDecisionBar in the RecordDrawer pattern. Use it when composing that part of RecordDrawer.

Usage fragment · Supply the application values shown below.

```tsx
<RecordDrawer isOpen={open} onOpenChange={setOpen} recordType="feature" title={title} banner={<RecordDecisionBar tone="warning" message="Finish the handoff before QA review." checklist={requirements} primary={{ label: "Submit for QA", onPress: submitForQa }} />}>{description}</RecordDrawer>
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

- Slots: `message`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "message": {
      "x-kit": "node",
      "description": "Main message shown by record decision bar; provide it when communicating the current state."
    },
    "tone": {
      "type": "string",
      "enum": [
        "info",
        "warning"
      ],
      "description": "Semantic colour treatment for the record decision bar; choose it to convey status or action intent.",
      "default": "info"
    },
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
      "description": "Primary action shown by record decision bar; provide it when users can complete the main next step."
    },
    "secondary": {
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
      "description": "Secondary action in record decision bar; provide it when an alternative next step is available."
    },
    "checklist": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "label": {
            "type": "string"
          },
          "state": {
            "type": "string",
            "enum": [
              "done",
              "missing",
              "blocked",
              "optional"
            ]
          },
          "description": {
            "type": "string"
          },
          "agentHint": {
            "type": "string",
            "description": "Machine-facing instructions; deliberately never rendered as human copy."
          },
          "href": {
            "type": "string"
          },
          "actionLabel": {
            "type": "string"
          }
        },
        "required": [
          "id",
          "label",
          "state"
        ],
        "additionalProperties": false
      },
      "description": "Requirement items shown by record decision bar; provide them when a decision depends on completion."
    }
  },
  "additionalProperties": false,
  "required": [
    "message"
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

- `record-decision-bar/record-inside-another-panel` — Set embedded when the surface around it already owns focus and closing.

## Unsupported props

- `primary.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `secondary.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `checklist[].onAction` — Event handlers are not settable props; use component events/actions with an app binding.
