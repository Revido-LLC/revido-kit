# PropertyField

> Quiet uppercase property label with a real control association, stacked or in a compact row.

- Status: **beta**
- Category: Forms
- Import: `import { PropertyField } from "@revido-llc/kit";`
- Live docs: /design/components/property-field

Quiet uppercase label and a record property control, stacked or in a row.
Property controls inherit its generated id; pass htmlFor for other controls.
Use FieldLabel for conventional form labels and headings for whole sections.

## When to use

- Label a control in a record's property rail.

## When not to use

- Conventional form labels — use FieldLabel.
- Section headings — use Disclosure.

## Keyboard

- Tab — focus the associated control

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  |  |
| `label` (required) | `string` |  |  |
| `htmlFor` | `string` |  | Explicit id for a control outside the property family. |
| `labelAdornment` | `ReactNode` |  |  |
| `layout` | `"stacked" \| "row"` | `"stacked"` |  |
| `span` | `1 \| 2` | `1` |  |

## Examples

### Stacked label

```tsx
<PropertyField label="Estimate"><PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} suffix="SP" /></PropertyField>
```

### Compact row

```tsx
<PropertyField label="Estimate" layout="row" labelAdornment={<span>Optional</span>}>
  <PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} />
</PropertyField>
```

## Tokens

- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `font-size-2xs`

## Related

- [PropertyGrid](/design/components/property-grid.md)
- [PropertyNumber](/design/components/property-number.md)
