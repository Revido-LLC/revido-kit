# PropertyToggle

> 28px pressed-pill toggle for an immediate record property, with focusable disabled reasons.

- Status: **beta**
- Category: Forms
- Import: `import { PropertyToggle } from "@revido-llc/kit";`
- Live docs: /design/components/property-toggle

A pressed-pill toggle for an immediate record property such as Billable.
Disabled toggles with a reason remain focusable to explain the restriction.
Use Checkbox for form submission and Switch for standalone settings.

## When to use

- Boolean properties such as Billable in a record rail.

## When not to use

- Form submission — use Checkbox.
- Standalone settings — use Switch.

## Keyboard

- Enter / Space — toggle
- Tab — focus and read a disabled reason

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `isSelected` (required) | `boolean` |  |  |
| `label` (required) | `string` |  |  |
| `onChange` (required) | `(selected: boolean) => void` |  |  |
| `disabledReason` | `string` |  |  |
| `isDisabled` | `boolean` | `false` |  |

## Examples

### Off and on

```tsx
<PropertyToggle label="Billable" isSelected={billable} onChange={setBillable} />
```

### Disabled with reason

```tsx
<PropertyToggle label="Billable" isSelected={billable} onChange={setBillable} isDisabled disabledReason="Only finance can change billing" />
```

## Tokens

- `--secondary` — Secondary (neutral) control fill. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--ring` — Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [PropertyField](/design/components/property-field.md)
- [Switch](/design/components/switch.md)
