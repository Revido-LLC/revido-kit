# Disclosure

> Collapsible record section with a count, independent actions and mounted content that preserves drafts.

- Status: **beta**
- Category: Layout
- Import: `import { Disclosure } from "@revido-llc/kit";`
- Live docs: /design/components/disclosure

A collapsible record section with a count and independent header actions.
Content stays mounted and hidden when collapsed. Use compact density for
property rails; use Tabs for switching views rather than collapsing them.
Height motion uses the app's LazyMotion features and respects reduced motion.

## When to use

- Child lists in a record's main column.
- Compact groups in a record's property rail.

## When not to use

- Switching sibling views — use Tabs.
- A single field label — use PropertyField.

## Keyboard

- Tab — focus the section trigger or an action
- Enter / Space — expand or collapse the section

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Content stays mounted while collapsed, preserving draft edits. |
| `title` (required) | `ReactNode` |  |  |
| `actions` | `ReactNode` |  | Independent header actions; pressing them never toggles the panel. |
| `className` | `string` |  |  |
| `count` | `number` |  |  |
| `defaultExpanded` | `boolean` | `true` |  |
| `density` | `"default" \| "compact"` | `"default"` | Main sections use default; property rail groups use compact. |
| `id` | `string` |  |  |
| `isExpanded` | `boolean` |  |  |
| `onExpandedChange` | `((expanded: boolean) => void)` |  |  |

## Examples

### Main section

```tsx
<Disclosure title="Tasks" count={3} actions={<Button variant="ghost" size="sm">Add task</Button>}>
  {taskList}
</Disclosure>
```

### Rail group

```tsx
<Disclosure title="Tracking" density="compact">{trackingFields}</Disclosure>
```

### Initially collapsed

The content remains mounted even before the first expansion.

```tsx
<Disclosure title="Dependencies" count={0} defaultExpanded={false}>{dependencies}</Disclosure>
```

## Tokens

- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--ring` — Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [Badge](/design/components/badge.md)
- [PropertyGrid](/design/components/property-grid.md)
