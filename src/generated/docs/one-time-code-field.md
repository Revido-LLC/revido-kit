# OneTimeCodeField

> Segmented 2FA / TOTP code input, one box per digit.

- Status: **beta**
- Category: Forms
- Import: `import { OneTimeCodeField } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/one-time-code-field

A segmented one-time-code input: one box per digit for 2FA / TOTP,
email or SMS verification codes. Typing advances, Backspace on an empty box
goes back, ← / → move, and pasting or autofilling a full code anywhere fills
every box. `onComplete` fires when the last box is filled, so a sign-in step
can submit without a button press.

Use for short fixed-length numeric codes (4–8 digits). Not for passwords,
PINs that must stay hidden, or variable-length references (use TextField).

## When to use

- 2FA and verification codes.

## When not to use

- Passwords or variable-length IDs — use TextField.

## Keyboard

- 0–9 — fill and advance
- Backspace — clear, or go back
- ← / → — move
- Paste — fill every box

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `autoFocus` | `boolean` | `false` | Focus the first empty box on mount. |
| `defaultValue` | `string` | `""` | Initial code. |
| `description` | `ReactNode` |  | Help text. |
| `errorMessage` | `ReactNode` |  | Shown while invalid. |
| `groupSize` | `number` |  | Boxes per visual group (3: `123 456`). |
| `hideRequiredMark` | `boolean` | `false` | Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for screen readers too. |
| `isDisabled` | `boolean` | `false` | Disable every box. |
| `isInvalid` | `boolean` | `false` | Error state. |
| `isRequired` | `boolean` | `false` | Mark as required. |
| `label` | `ReactNode` |  | Group label. |
| `length` | `number` | `6` | Number of boxes. Default 6. |
| `name` | `string` |  | Hidden input with the whole code. |
| `onChange` | `((code: string) => void)` |  | Called with the code on every edit. |
| `onComplete` | `((code: string) => void)` |  | Fires when the last box fills. |
| `size` | `OneTimeCodeFieldSize` | `"md"` | Box size. |
| `value` | `string` |  | Controlled code. |
| `variant` | `ControlVariant` | `"default"` | Box surface. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### Sizes

Square boxes per size.

Usage fragment · Supply the application values shown below.

```tsx
<OneTimeCodeField aria-label="Code" size="lg" groupSize={3} />
```

### States

Disabled and invalid.

Usage fragment · Supply the application values shown below.

```tsx
<OneTimeCodeField label="Code" isInvalid errorMessage="That code didn't work." />
```

### Two-factor sign-in

Auto-submits on complete; 123456 verifies.

Usage fragment · Supply the application values shown below.

```tsx
<OneTimeCodeField label="Authentication code" groupSize={3} name="code"
  value={code} onChange={setCode} onComplete={verify}
  isInvalid={failed} errorMessage="That code didn't work." autoFocus />
```

## Tokens

- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--size-control` — Default control height. (2rem)

## Related

- [TextField](https://kit.revido.co/components/text-field.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `label`, `description`, `errorMessage`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "hideRequiredMark": {
      "type": "boolean",
      "description": "Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for\nscreen readers too.",
      "default": false
    },
    "length": {
      "type": "number",
      "description": "Number of boxes. Default 6.",
      "default": 6
    },
    "groupSize": {
      "type": "number",
      "description": "Boxes per visual group (3: `123 456`)."
    },
    "value": {
      "type": "string",
      "description": "Controlled code."
    },
    "defaultValue": {
      "type": "string",
      "description": "Initial code.",
      "default": ""
    },
    "label": {
      "x-kit": "node",
      "description": "Group label."
    },
    "description": {
      "x-kit": "node",
      "description": "Help text."
    },
    "errorMessage": {
      "x-kit": "node",
      "description": "Shown while invalid."
    },
    "isInvalid": {
      "type": "boolean",
      "description": "Error state.",
      "default": false
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disable every box.",
      "default": false
    },
    "isRequired": {
      "type": "boolean",
      "description": "Mark as required.",
      "default": false
    },
    "autoFocus": {
      "type": "boolean",
      "description": "Focus the first empty box on mount.",
      "default": false
    },
    "name": {
      "type": "string",
      "description": "Hidden input with the whole code."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg"
      ],
      "description": "Box size.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Box surface.",
      "default": "default"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
      "type": "string"
    }
  },
  {
    "name": "onComplete",
    "payload": {
      "type": "string"
    }
  }
]
```

## Candidates

- `one-time-code-field/sizes` — Square boxes per size.
- `one-time-code-field/states` — Disabled and invalid.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onChange` — Event handler; use component events/actions with an app binding.
- `onComplete` — Event handler; use component events/actions with an app binding.
