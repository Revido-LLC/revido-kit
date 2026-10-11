# EmptyState

> Empty result: icon + one line + optional action for lists, boards and search.

- Status: **stable**
- Category: Feedback
- Import: `import { EmptyState } from "@revido-llc/kit";`
- Live docs: /design/components/empty-state

Empty result: icon + one line + optional action. Use when a list, board or
search has nothing to show — never a spinner or skeleton for “no data”.

Keep the title short and the description to one sentence. For loading use
Skeleton / TopProgressBar; for errors use an AlertDialog or inline error.

## When to use

- A list, board, filter or search returned zero items.
- A first-run surface that needs a clear next step.

## When not to use

- Loading — use Skeleton and the top progress bar.
- Errors — use an AlertDialog or an inline error, not an empty state.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `description` (required) | `ReactNode` |  | One supporting sentence. |
| `icon` (required) | `LucideIcon` |  | Leading Lucide icon in a muted circle. |
| `title` (required) | `ReactNode` |  | Short headline (one line). |
| `actionLabel` | `string` |  | Label for the optional primary action. Requires `onAction`. |
| `density` | `EmptyStateDensity` | `"default"` | `compact` for drawers/columns; `default` for full pages. |
| `onAction` | `(() => void)` |  | Called when the action button is pressed. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  |  |

## Examples

### With action

Icon + title + one sentence + primary action.

```tsx
<EmptyState
  icon={FolderOpen}
  title="No projects"
  description="Start a project to organise modules, features and tasks."
  actionLabel="New project"
  onAction={createProject}
/>
```

### Compact (no action)

Denser padding for drawers and kanban columns.

```tsx
<EmptyState
  icon={Search}
  title="No matches"
  description="Try a different search or clear filters."
  density="compact"
/>
```

## Tokens

- `--muted` — Muted neutral fill for chips and placeholders. (oklch(0.95 0.0029 75) / dark oklch(0.225 0.0059 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)

## Related

- [Skeleton](/design/components/skeleton.md)
- [Button](/design/components/button.md)
- [Card](/design/components/card.md)
