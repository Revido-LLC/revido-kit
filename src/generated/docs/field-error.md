# FieldError

> Validation message for a field (12px, destructive).

- Status: **stable**
- Category: Forms
- Import: `import { FieldError } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/field-error

Validation message for a field (12px, destructive). Only renders while the
field is invalid; the text comes from `children` or native/`validate` errors.

## When to use

- Use FieldError in FieldLabel.

## When not to use

- Use FieldLabel for the full pattern.

## Keyboard

- The label adds no focus stop; Tab reaches the associated control, which owns keyboard input.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ChildrenOrFunction<FieldErrorRenderProps>` |  | The children of the component. A function may be provided to alter the children based on component state. |
| `className` | `ClassNameOrFunction<FieldErrorRenderProps>` | `'react-aria-FieldError'` | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `elementType` | `string` | `'span'` | The HTML element type to render. Defaults to `'span'`. Set to `'div'` when using block-level children (e.g. `<ul>`) to avoid invalid HTML. |
| `render` | `DOMRenderFunction<"div", FieldErrorRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |

## Examples

### Field anatomy

A field the Kit has none for: label, control, description and error, wired by the React Aria field around them.

Runnable example

```tsx
"use client";

import { ColorField, Input } from "react-aria-components";
import { FieldDescription, FieldError, FieldLabel, fieldControlVariants, fieldInputClassName, fieldStyles } from "@revido/kit";

export default function InvalidColor() {
  return (
  <ColorField className={fieldStyles.root + " w-(--size-step-72) max-w-full"} isInvalid>
    <FieldLabel>Brand color</FieldLabel>
    <div className={fieldControlVariants()}>
      <Input className={fieldInputClassName} placeholder="#4460E6" />
    </div>
    <FieldDescription>Shown on your invoices.</FieldDescription>
    <FieldError>Enter a full color code.</FieldError>
  </ColorField>
  );
}
```

## Tokens

- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)
- `--size-control` — Default control height. (2rem)

## Related

- [Label](https://kit.revido.co/components/label.md)
- [TextField](https://kit.revido.co/components/text-field.md)
- [Select](https://kit.revido.co/components/select.md)
- [NumberField](https://kit.revido.co/components/number-field.md)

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
    "id": {
      "type": "string"
    },
    "className": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "x-kit-unsupported": "Function or render prop; needs app code."
        }
      ],
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape.",
      "default": "react-aria-FieldError"
    },
    "children": {
      "anyOf": [
        {
          "x-kit": "node"
        },
        {
          "x-kit-unsupported": "Function or render prop; needs app code."
        }
      ]
    }
  },
  "additionalProperties": false
}
```

## Candidates

- `field-error/message-for-a-missing-value` — Place FieldError inside a field; it stays hidden until that field is invalid.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `className` — Function or render prop; needs app code.
- `children` — Function or render prop; needs app code.
