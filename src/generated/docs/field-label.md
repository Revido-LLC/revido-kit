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

- Building a custom field on a React Aria field component (TextField, ColorField…) so it matches Kit fields.
- Most of the time you don't: Select, ComboBox, NumberField, SearchField and DatePicker take `label`, `description` and `errorMessage` props.

## When not to use

- Section titles or headings — use a heading.
- Standalone captions — use text-foreground-tertiary text.

## Keyboard

- The label adds no focus stop; Tab reaches the associated control, which owns keyboard input.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `elementType` | `string` |  |  |
| `render` | `DOMRenderFunction<"label", undefined>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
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

### Field anatomy

Label, control, description, error — wired with aria-labelledby/-describedby by React Aria.

Runnable example

```tsx
"use client";

import { Input, TextField } from "react-aria-components";
import { FieldDescription, FieldLabel, fieldControlVariants, fieldInputClassName, fieldStyles, FieldError } from "@revido/kit";

export default function InvalidReference() {
  return (
  <TextField className={fieldStyles.root + " w-(--size-step-72)"} defaultValue="INV-" isInvalid>
    <FieldLabel>Invoice reference</FieldLabel>
    <div className={fieldControlVariants()}>
      <Input className={fieldInputClassName} />
    </div>
    <FieldDescription>Shown on the PDF.</FieldDescription>
    <FieldError>Enter a full reference.</FieldError>
  </TextField>
  );
}
```

### Compact control

28px frame for filters and table cells.

Usage fragment · Supply the application values shown below.

```tsx
<div className={fieldControlVariants({ size: "compact" })}>…</div>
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
<FieldError>Choose a billing contact before you send the invoice.</FieldError>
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

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
