# OneTimeCodeField

> Segmented one-time-code input for 2FA / TOTP and verification codes: one box per digit, auto-advance, paste and autofill fill every box.

- Status: **beta**
- Category: Forms
- Import: `import { OneTimeCodeField } from "@revido-llc/kit";`
- Live docs: /design/components/one-time-code-field

A segmented one-time-code input: one box per character for 2FA / TOTP,
email or SMS verification codes. Typing advances, Backspace on an empty box
goes back, ← / → move, and pasting or autofilling a full code anywhere fills
every box. `onComplete` fires when the last box is filled, so a sign-in step
can submit without a button press.

Use for short fixed-length codes (4–8 characters). Not for passwords, PINs
that must stay hidden, or variable-length references (use TextField).

## When to use

- Two-factor sign-in with an authenticator app (6-digit TOTP).
- Email or SMS verification codes of a fixed length.

## When not to use

- Passwords or PINs that must be masked — use a password TextField.
- Variable-length references, IDs or vouchers — use TextField.

## Keyboard

- 0–9 — fill the box and move to the next
- Backspace — clear the box; on an empty box, go back and clear the previous one
- ← / → — move between boxes
- Home / End — first box / first empty box
- ⌘V / Ctrl+V — paste a whole code into every box

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `autoFocus` | `boolean` | `false` | Focus the first empty box on mount. |
| `characters` | `OneTimeCodeCharacters` | `"digits"` | `digits` (default, numeric keypad) or `alphanumeric` (letters are upper-cased). |
| `defaultValue` | `string` | `""` | Uncontrolled initial code. |
| `description` | `ReactNode` |  | One short sentence of help under the boxes. |
| `errorMessage` | `ReactNode` |  | Shown (and announced) while `isInvalid`. |
| `groupSize` | `number` |  | Visual groups, e.g. `3` renders `123 456` with a gap between the groups. Off by default. |
| `isDisabled` | `boolean` | `false` |  |
| `isInvalid` | `boolean` | `false` |  |
| `isRequired` | `boolean` | `false` |  |
| `label` | `ReactNode` |  | Visible label for the group. Without one, pass `aria-label`. |
| `length` | `number` | `6` | Number of boxes. Default `6`. |
| `name` | `string` |  | Form field name: one hidden input carries the whole code. |
| `onChange` | `((code: string) => void)` |  | Called with the whole code after every edit. |
| `onComplete` | `((code: string) => void)` |  | Called once each time the last box is filled; use it to auto-submit. |
| `size` | `OneTimeCodeFieldSize` | `"md"` | Box size on the shared control-height scale. |
| `value` | `string` |  | Controlled code: the entered characters, without gaps, at most `length` long. |
| `variant` | `ControlVariant` | `"default"` | Visual treatment for the boxes; choose the variant that matches its context and emphasis. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Sizes

The three control heights; boxes stay square and the digit scales with them.

```tsx
<OneTimeCodeField aria-label="Code" size="lg" groupSize={3} />
```

### States

Disabled while a code is being checked; invalid with an announced error after a wrong code.

```tsx
<OneTimeCodeField label="Code" isInvalid errorMessage="That code didn't work." />
```

### Two-factor sign-in

Auto-submits with `onComplete`; type or paste 123456 to verify, any other code shows the error.

```tsx
<OneTimeCodeField label="Authentication code" groupSize={3} name="code"
  value={code} onChange={setCode} onComplete={verify}
  isInvalid={failed} errorMessage="That code didn't work." autoFocus />
```

### Letters and digits

`characters="alphanumeric"` for codes like recovery keys; letters are upper-cased.

```tsx
<OneTimeCodeField label="Recovery code" length={8} groupSize={4} characters="alphanumeric" />
```

## Tokens

- `--background-control` — Resting background of every input-like control (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 12%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.68 0.19 27))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control` — Default control height. (2rem)

## Related

- [TextField](/design/components/text-field.md)
- [NumberField](/design/components/number-field.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `label`, `description`, `errorMessage`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "length": {
      "type": "number",
      "description": "Number of boxes. Default `6`.",
      "default": 6
    },
    "groupSize": {
      "type": "number",
      "description": "Visual groups, e.g. `3` renders `123 456` with a gap between the groups. Off by default."
    },
    "characters": {
      "type": "string",
      "enum": [
        "digits",
        "alphanumeric"
      ],
      "description": "`digits` (default, numeric keypad) or `alphanumeric` (letters are upper-cased).",
      "default": "digits"
    },
    "value": {
      "type": "string",
      "description": "Controlled code: the entered characters, without gaps, at most `length` long."
    },
    "defaultValue": {
      "type": "string",
      "description": "Uncontrolled initial code.",
      "default": ""
    },
    "label": {
      "x-kit": "node",
      "description": "Visible label for the group. Without one, pass `aria-label`."
    },
    "description": {
      "x-kit": "node",
      "description": "One short sentence of help under the boxes."
    },
    "errorMessage": {
      "x-kit": "node",
      "description": "Shown (and announced) while `isInvalid`."
    },
    "isInvalid": {
      "type": "boolean",
      "default": false
    },
    "isDisabled": {
      "type": "boolean",
      "default": false
    },
    "isRequired": {
      "type": "boolean",
      "default": false
    },
    "autoFocus": {
      "type": "boolean",
      "description": "Focus the first empty box on mount.",
      "default": false
    },
    "name": {
      "type": "string",
      "description": "Form field name: one hidden input carries the whole code."
    },
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg"
      ],
      "description": "Box size on the shared control-height scale.",
      "default": "md"
    },
    "variant": {
      "type": "string",
      "enum": [
        "default",
        "subtle",
        "ghost"
      ],
      "description": "Visual treatment for the boxes; choose the variant that matches its context and emphasis.",
      "default": "default"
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

- `one-time-code-field/sizes` — The three control heights; boxes stay square and the digit scales with them.
- `one-time-code-field/states` — Disabled while a code is being checked; invalid with an announced error after a wrong code.
- `one-time-code-field/letters-and-digits` — `characters="alphanumeric"` for codes like recovery keys; letters are upper-cased.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onComplete` — Event handlers are not settable props; use component events/actions with an app binding.
