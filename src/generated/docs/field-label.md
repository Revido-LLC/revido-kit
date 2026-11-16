# FieldLabel

> The label, description and error rows every Kit form control shares: 12px medium label, 12px tertiary help, 12px destructive error.

- Status: **stable**
- Category: Forms
- Import: `import { FieldLabel, FieldDescription, FieldError } from "@revido-llc/kit";`
- Live docs: /design/components/field-label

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

### Field anatomy

Label, control, description, error — wired with aria-labelledby/-describedby by React Aria.

```tsx
<TextField className={fieldStyles.root} isInvalid>
  <FieldLabel>Invoice reference</FieldLabel>
  <div className={fieldControlVariants()}><Input className={fieldInputClassName} /></div>
  <FieldDescription>Shown on the PDF.</FieldDescription>
  <FieldError>Enter a full reference.</FieldError>
</TextField>
```

### Compact control

28px frame for filters and table cells.

```tsx
<div className={fieldControlVariants({ size: "compact" })}>…</div>
```

### Literal anatomy 1

Static component anatomy; bind events in the consuming app.

```tsx
<FieldLabel>Name</FieldLabel>
```

### Literal anatomy 2

Static component anatomy; bind events in the consuming app.

```tsx
<FieldDescription>Use a short descriptive name.</FieldDescription>
```

### Static anatomy

A literal starting point; bind selection and validation in the consuming app.

```tsx
<FieldError>Choose a value.</FieldError>
```

## Tokens

- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--destructive` — Role: destructive feedback tier. destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.68 0.19 27))
- `--input` — Role: control border tier. Form control border. (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 12%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control` — Default control height. (2rem)

## Related

- [Label](/design/components/label.md)
- [TextField](/design/components/text-field.md)
- [Select](/design/components/select.md)
- [NumberField](/design/components/number-field.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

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

- `field-label/literal-anatomy-1` — Static component anatomy; bind events in the consuming app.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
