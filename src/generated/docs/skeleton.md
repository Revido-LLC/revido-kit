# Skeleton

> Layout-shaped pulsing placeholder for loading content; still under reduced motion.

- Status: **stable**
- Category: Feedback
- Import: `import { Skeleton } from "@revido-llc/kit";`
- Live docs: /design/components/skeleton

A layout-shaped loading placeholder (pulsing sunken block; the pulse stops
under reduced motion). Size it with className to match the content it
stands in for.

Use for page and panel loading together with the top progress bar. Don't
use a Spinner for page loading, and don't leave skeletons for errors or
empty results — show the empty/error state instead.

## When to use

- Page, panel and list loading — shape it like the content that will appear.

## When not to use

- Inside buttons — Button `loading` shows a spinner.
- Errors or empty results — show the error or empty state.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  |  |
| `className` | `string` |  |  |

## Examples

### List rows

Match the row height (36px) and the avatar/title layout of the real list.

```tsx
<div className="flex h-row items-center gap-3">
  <Skeleton className="size-5 rounded-pill" />
  <Skeleton className="h-3.5 flex-1" />
</div>
```

### Card

```tsx
<Skeleton className="h-4 w-1/2" />
<Skeleton className="h-8 w-2/3" />
```

## Tokens

- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 8%) / dark oklch(1 0 75 / 10%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [Spinner](/design/components/spinner.md)
- [Card](/design/components/card.md)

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
    "className": {
      "type": "string"
    },
    "id": {
      "type": "string"
    },
    "children": {
      "x-kit": "node"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `skeleton/card#skeleton` — Card
- `skeleton/card#skeleton-2` — Card

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
