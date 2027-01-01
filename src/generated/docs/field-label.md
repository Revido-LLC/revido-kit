# FieldLabel

> The label, description and error rows every Kit form control shares: 12px medium label, 12px tertiary help, 12px destructive error.

- Status: **stable**
- Category: Forms
- Import: `import { FieldLabel, FieldDescription, FieldError } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/field-label

The visible label of a Kit form field (12px, medium). Inside a React Aria
field (TextField, Select, …) it is wired to the control automatically.
Standalone, pass `htmlFor`. Not for headings or section titles.

## When to use

- Building a custom field on a React Aria field that the Kit has none for, such as ColorField, so it matches Kit fields.
- Most of the time you don't: TextField, Select, ComboBox, NumberField, SearchField and DatePicker take `label`, `description` and `errorMessage` props.

## When not to use

- Section titles or headings — use a heading.
- Standalone captions — use text-foreground-tertiary text.

## Keyboard

- The label adds no focus stop; Tab reaches the associated control, which owns keyboard input.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `hideRequiredMark` | `boolean` | `false` | Leaves out the `*` that the label shows in a required field. |
| `elementType` | `string` |  |  |
| `render` | `DOMRenderFunction<"label", undefined>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### Help text

Connect a visible instruction to a bare Input so it is announced when the input receives focus. TextField does this itself with `label` and `description`.

Runnable example

```tsx
"use client";

import { useId } from "react";
import { FieldDescription, FieldLabel, fieldStyles, Input } from "@revido/kit";

export default function InvoiceReference() {
  const id = useId();
  return (
  <div className={fieldStyles.root + " w-full max-w-(--size-step-72)"}>
    <FieldLabel htmlFor={id}>Invoice reference</FieldLabel>
    <Input id={id} aria-describedby={id + "-help"} defaultValue="INV-26" />
    <FieldDescription id={id + "-help"}>Shown on the PDF.</FieldDescription>
  </div>
  );
}
```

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

### Compact control

28px frame for filters and table cells.

Usage fragment · Supply the application values shown below.

```tsx
<div className={fieldControlVariants({ size: "compact" })}>
  <input aria-label="Filter" className={fieldInputClassName} placeholder="Filter…" />
</div>
```

### Label for a custom control

Use FieldLabel for a control you build yourself; Kit inputs already take a label prop.

Usage fragment · Supply the application values shown below.

```tsx
<FieldLabel>Billing contact</FieldLabel>
```

### Hint for a custom control

Tell people where their answer will show up, in one short sentence under the control.

Usage fragment · Supply the application values shown below.

```tsx
<FieldDescription>Clients see this name on every invoice.</FieldDescription>
```

### Message for a missing value

Place FieldError inside a field; it stays hidden until that field is invalid.

Usage fragment · Supply the application values shown below.

```tsx
// Inside a field with isInvalid; on its own it shows nothing.
<FieldError>Choose a brand color before you send the invoice.</FieldError>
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
    "hideRequiredMark": {
      "type": "boolean",
      "description": "Leaves out the `*` that the label shows in a required field.",
      "default": false
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "form": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `field-label/label-for-a-custom-control` — Use FieldLabel for a control you build yourself; Kit inputs already take a label prop.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
