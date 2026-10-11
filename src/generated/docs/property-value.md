# PropertyValue

> Quiet read-only property pill with tabular numerals and an optional decorative icon.

- Status: **beta**
- Category: Data display
- Import: `import { PropertyValue } from "@revido-llc/kit";`
- Live docs: /design/components/property-value

Quiet read-only record value with tabular numerals, optionally led by an icon.
Use for computed facts in a property rail; use PropertySelect or
PropertyNumber when the viewer can change the value.

## When to use

- Computed values and facts in a record's property rail.

## When not to use

- Editable numbers — use PropertyNumber.
- Editable choices — use PropertySelect.

## Keyboard

- Read-only; adds no tab stop

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  |  |
| `icon` | `ReactNode` |  |  |

## Examples

### Facts

```tsx
<PropertyValue>12.5 SP</PropertyValue>
<PropertyValue icon={<Clock />}>2h 30m</PropertyValue>
```

### No value yet

```tsx
<PropertyValue>{value ?? "—"}</PropertyValue>
```

## Tokens

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [PropertyNumber](/design/components/property-number.md)
- [PropertyField](/design/components/property-field.md)
