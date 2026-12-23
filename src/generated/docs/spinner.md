# Spinner

> Indeterminate activity indicator for buttons and tiny inline waits.

- Status: **stable**
- Category: Feedback
- Import: `import { Spinner } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/spinner

Indeterminate activity indicator. Use inside buttons and tiny inline waits;
page and panel loading uses Skeleton (layout-shaped placeholders) instead.

## When to use

- Inside a Button while its action runs — pass `loading` to Button instead of placing one yourself.
- A tiny inline wait next to a value that is refreshing.

## When not to use

- Page or panel loading — use Skeleton (layout-shaped placeholders) and the top progress bar.
- Progress you can measure — use a progress bar with a value.

## Keyboard

- The loading indicator adds no focus stop or keyboard action.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` |  | Accessible name. Pass "" when a visible label already explains the wait. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | `sm` 14px (inside buttons), `md` 16px, `lg` 24px. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Sizes

sm (14px) sits inside buttons; md (16px) inline; lg (24px) only in empty panels that wait on a single fetch.

Usage fragment · Supply the application values shown below.

```tsx
<Spinner size="sm" />
<Spinner />
<Spinner size="lg" />
```

### In a button

Button owns its spinner: `loading` keeps the width and blocks presses.

Usage fragment · Supply the application values shown below.

```tsx
<Button loading>Saving</Button>
```

### Inline with a label

When visible text explains the wait, pass `label=""` so screen readers do not hear it twice.

Usage fragment · Supply the application values shown below.

```tsx
<span className="inline-flex items-center gap-1.5">
  <Spinner size="sm" label="" /> Syncing with Xero…
</span>
```

## Tokens

- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))

## Related

- [Button](https://kit.revido.co/components/button.md)
- [Skeleton](https://kit.revido.co/components/skeleton.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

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
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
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
