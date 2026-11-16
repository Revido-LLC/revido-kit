# Spinner

> Indeterminate activity indicator for buttons and tiny inline waits.

- Status: **stable**
- Category: Feedback
- Import: `import { Spinner } from "@revido-llc/kit";`
- Live docs: /design/components/spinner

Indeterminate activity indicator. Use inside buttons and tiny inline waits;
page and panel loading uses Skeleton (layout-shaped placeholders) instead.

## When to use

- Inside a Button while its action runs — pass `loading` to Button instead of placing one yourself.
- A tiny inline wait next to a value that is refreshing.

## When not to use

- Page or panel loading — use Skeleton (layout-shaped placeholders) and the top progress bar.
- Progress you can measure — use a progress bar with a value.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` |  | Accessible name. Pass "" when a visible label already explains the wait. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | `sm` 14px (inside buttons), `md` 16px, `lg` 24px. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |

## Examples

### Sizes

sm (14px) sits inside buttons; md (16px) inline; lg (24px) only in empty panels that wait on a single fetch.

```tsx
<Spinner size="sm" />
<Spinner />
<Spinner size="lg" />
```

### In a button

Button owns its spinner: `loading` keeps the width and blocks presses.

```tsx
<Button loading>Saving</Button>
```

### Inline with a label

When visible text explains the wait, pass `label=""` so screen readers do not hear it twice.

```tsx
<span className="inline-flex items-center gap-1.5">
  <Spinner size="sm" label="" /> Syncing with Xero…
</span>
```

## Tokens

- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))

## Related

- [Button](/design/components/button.md)
- [Skeleton](/design/components/skeleton.md)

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
    "size": {
      "type": "string",
      "enum": [
        "sm",
        "md",
        "lg"
      ],
      "description": "`sm` 14px (inside buttons), `md` 16px, `lg` 24px.",
      "default": "md"
    },
    "label": {
      "type": "string",
      "description": "Accessible name. Pass \"\" when a visible label already explains the wait."
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `spinner/sizes#sm` — sm (14px) sits inside buttons; md (16px) inline; lg (24px) only in empty panels that wait on a single fetch.
- `spinner/sizes#spinner` — sm (14px) sits inside buttons; md (16px) inline; lg (24px) only in empty panels that wait on a single fetch.
- `spinner/sizes#lg` — sm (14px) sits inside buttons; md (16px) inline; lg (24px) only in empty panels that wait on a single fetch.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
