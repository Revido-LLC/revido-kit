# StatusIcon

> Linear-style status glyph per status category, with StatusLabel for icon + text.

- Status: **stable**
- Category: Data display
- Import: `import { StatusIcon, StatusLabel } from "@revido-llc/kit";`
- Live docs: /design/components/status-icon

Linear-style status glyph, drawn per status **category**: backlog (dashed
ring), todo (ring), in progress (half), in review (three quarters), done
(filled check), cancelled (filled x), blocked (ring with a bar).

Use it in rows, kanban cards and pickers, always next to the status name
(or with `label`). Pass `color` to use a workflow's own status hue. For a
labelled status use StatusLabel; for non-status chips use Badge.

## When to use

- Work-item status in rows, kanban cards, pickers and peek headers.
- Any workflow status — map the status to its category and pass its hue as `color`.

## When not to use

- Non-status labels (tags, counts, Draft/Beta) — use Badge.
- On its own without a name or `label` — colour and shape alone are not enough.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `category` (required) | `"done" \| "backlog" \| "todo" \| "in-progress" \| "in-review" \| "cancelled" \| "blocked"` |  |  |
| `color` | `string` |  | Any CSS colour or `var(--token)`. Defaults to the category's token colour. |
| `label` | `string` |  | Accessible name. Omit when visible text names the status (decorative). |
| `size` | `number` | `14` | Pixel size (square). Default 14. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  |  |

## Examples

### Categories

One glyph per category; colours come from tokens unless the workflow defines its own.

```tsx
<StatusLabel category="in-progress">In progress</StatusLabel>
<StatusLabel category="done">Done</StatusLabel>
```

### Custom status hue

Workflow statuses keep their own colour; pass it as a CSS colour or token var.

```tsx
<StatusLabel category="in-review" color={status.color}>{status.name}</StatusLabel>
```

### Icon only

In tight spots (a kanban card corner), give the icon a `label` so it is announced.

```tsx
<StatusIcon category="blocked" label="Blocked" />
```

## Tokens

- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--foreground-quaternary` — Disabled text, placeholders and decorative icons. Not for information that must be read. (oklch(0.6 0.0077 75) / dark oklch(0.5 0.008 75))
- `--warning` — warning text, icons and solid fills (AA on surfaces). (oklch(0.5 0.1083 70) / dark oklch(0.79 0.12 70))
- `--primary` — Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--destructive` — destructive text, icons and solid fills (AA on surfaces). (oklch(0.52 0.19 27) / dark oklch(0.68 0.19 27))

## Related

- [Badge](/design/components/badge.md)
