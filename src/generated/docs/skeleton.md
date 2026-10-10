# Skeleton

> Layout-shaped pulsing placeholder for loading content; still under reduced motion.

- Status: **beta**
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

- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [Spinner](/design/components/spinner.md)
- [Card](/design/components/card.md)
