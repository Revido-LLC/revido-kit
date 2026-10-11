# PropertySelect

> Borderless record property chip with icons, avatars, a selectable popover and search past seven options.

- Status: **beta**
- Category: Forms
- Import: `import { PropertySelect } from "@revido-llc/kit";`
- Live docs: /design/components/property-select

Borderless, 28px property chip for a record's status, priority or assignee.
Opens a selectable list, searchable past seven options. Use field layout in
a property rail; use Select for a conventional labelled form field.
Disabled chips remain focusable so their reason can be read.

## When to use

- Status, priority and assignee in a record's property bar.
- Label/value rows in a record property rail.

## When not to use

- Conventional forms — use Select.
- Free-form text entry — use ComboBox.

## Keyboard

- Enter / Space — open
- Arrow keys — move through options
- Type in search — filter longer lists
- Enter — pick
- Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` (required) | `string` |  | Accessible name and tooltip. |
| `onChange` (required) | `(id: string \| null) => void` |  |  |
| `options` (required) | `PropertyOption[]` |  |  |
| `value` (required) | `string \| null` |  |  |
| `allowNone` | `boolean` | `false` |  |
| `className` | `string` |  |  |
| `disabledReason` | `string` |  |  |
| `icon` | `ReactNode` |  |  |
| `isDisabled` | `boolean` | `false` |  |
| `layout` | `"chip" \| "field"` | `"chip"` | A chip for the property bar, or a full-width label/value rail row. |
| `noneLabel` | `string` | `"None"` |  |
| `placeholder` | `string` | `"Select…"` |  |
| `searchThreshold` | `number` | `7` | Show search when the option count exceeds this value. |

## Examples

### Status, priority and assignee

```tsx
<PropertySelect label="Status" options={statuses} value={status} onChange={setStatus} />
<PropertySelect label="Assignee" options={people} value={assignee} onChange={setAssignee} allowNone noneLabel="Unassigned" />
```

### Rail field

```tsx
<PropertySelect label="Status" layout="field" options={statuses} value={status} onChange={setStatus} />
```

### Disabled with reason

```tsx
<PropertySelect label="Status" options={statuses} value={status} onChange={setStatus}
  isDisabled disabledReason="Only the project owner can change status" />
```

### Searchable team

```tsx
<PropertySelect label="Assignee" options={team} value={assignee} onChange={setAssignee} allowNone noneLabel="Unassigned" />
```

## Tokens

- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--ring` — Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [PropertyField](/design/components/property-field.md)
- [Avatar](/design/components/avatar.md)
- [Select](/design/components/select.md)
