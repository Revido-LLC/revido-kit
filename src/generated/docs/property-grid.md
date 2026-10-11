# PropertyGrid

> One or two tightly spaced columns of record property fields with spanning rows.

- Status: **beta**
- Category: Layout
- Import: `import { PropertyGrid } from "@revido-llc/kit";`
- Live docs: /design/components/property-grid

One or two tightly spaced columns of record properties. Use inside a
compact Disclosure; use a regular form layout for long data-entry forms.

## When to use

- Tracking and metadata groups in a record property rail.

## When not to use

- Page layout — use Page.
- Long data-entry forms — use a regular form layout.

## Keyboard

- Tab — move through child controls in reading order

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  |  |
| `className` | `string` |  |  |
| `columns` | `1 \| 2` | `1` |  |

## Examples

### Tracking grid

```tsx
<PropertyGrid columns={2}>
  <PropertyField label="Estimate">{estimateControl}</PropertyField>
  <PropertyField label="Actual">{actualControl}</PropertyField>
  <PropertyField label="Billing" span={2}>{billingControl}</PropertyField>
</PropertyGrid>
```

### Single column

```tsx
<PropertyGrid columns={1}>{fields}</PropertyGrid>
```

## Tokens

- `spacing`

## Related

- [PropertyField](/design/components/property-field.md)
- [Disclosure](/design/components/disclosure.md)
