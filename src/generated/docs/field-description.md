# FieldDescription

> Help text under a field (12px, tertiary).

- Status: **stable**
- Category: Forms
- Import: `import { FieldDescription } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/field-description

Help text under a field (12px, tertiary). Linked via `aria-describedby`
when rendered inside a React Aria field. Keep it to one short sentence.

## When to use

- Use FieldDescription in FieldLabel.

## When not to use

- Use FieldLabel for the full pattern.

## Keyboard

- The label adds no focus stop; Tab reaches the associated control, which owns keyboard input.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `elementType` | `string` |  |  |
| `render` | `DOMRenderFunction<any, any>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Help text

Connect a visible instruction to its field so it is announced when the input receives focus.

Runnable example

```tsx
"use client";

import { Input, TextField } from "react-aria-components";
import { FieldDescription, FieldLabel, fieldControlVariants, fieldInputClassName, fieldStyles } from "@revido/kit";

export default function InvoiceReference() {
  return (
  <TextField className={fieldStyles.root + " w-full max-w-(--size-step-72)"} defaultValue="INV-26">
    <FieldLabel>Invoice reference</FieldLabel>
    <div className={fieldControlVariants()}><Input className={fieldInputClassName} /></div>
    <FieldDescription>Shown on the PDF.</FieldDescription>
  </TextField>
  );
}
```

## Tokens

- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.79 0.1214 27))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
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
    "children": {
      "x-kit": "node"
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

## Candidates

- `field-description/hint-for-a-custom-control` — Tell people where their answer will show up, in one short sentence under the control.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
