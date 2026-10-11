# PropertyNumber

> Compact localized record number with a suffix, bounds, keyboard stepping and nullable clearing.

- Status: **beta**
- Category: Forms
- Import: `import { PropertyNumber } from "@revido-llc/kit";`
- Live docs: /design/components/property-number

Compact localized number for a record's estimate, hours or quantity.
Supports decimal commas, bounds and keyboard stepping through NumberField;
clearing the input returns null. Use text input for IDs and phone numbers.

## When to use

- Estimate, actual effort, hours and quantities in a record rail.

## When not to use

- IDs or phone numbers — use a text input.
- Full form fields — use NumberField.

## Keyboard

- ↑ / ↓ — step
- Type a localized number; blur commits
- Clear — return null

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` |  |  |
| `onChange` (required) | `(value: number \| null) => void` |  |  |
| `value` (required) | `number \| null` |  |  |
| `isDisabled` | `boolean` |  |  |
| `locale` | `string` |  | Defaults to the locale supplied by KitProvider. |
| `max` | `number` |  |  |
| `min` | `number` |  |  |
| `step` | `number` |  |  |
| `suffix` | `string` |  |  |

## Examples

### Estimate and decimal comma

```tsx
<PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} suffix="SP" min={0} step={0.5} />
```

### Disabled

```tsx
<PropertyNumber label="Estimate" value={estimate} onChange={setEstimate} suffix="SP" isDisabled />
```

## Tokens

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--ring` — Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [NumberField](/design/components/number-field.md)
- [PropertyField](/design/components/property-field.md)
