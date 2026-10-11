# Breadcrumbs

> Hierarchy trail with links or in-place parent actions; the middle of long trails collapses into a … menu.

- Status: **stable**
- Category: Navigation
- Import: `import { Breadcrumbs } from "@revido-llc/kit";`
- Live docs: /design/components/breadcrumbs

Where the current page sits in the hierarchy, for the 44px page top bar:
ancestors are links (tertiary, foreground on hover), the last item is the
current page. Long trails collapse their middle into a "…" menu.

Navigates through the Kit router (RouterProvider), or acts in place through
an item's onAction when it has no href. Not for steps in a flow
(use a stepper) or sibling views (use `Tabs`).

## When to use

- The 44px page top bar of nested pages (client → project → task).
- Parent navigation within a record drawer using onAction.

## When not to use

- Steps of a flow — use a stepper.
- Sibling views — use Tabs.

## Keyboard

- Tab — move between crumbs
- Enter — follow or act in place
- Enter on … — open hidden crumbs

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `BreadcrumbItem[]` |  |  |
| `aria-label` | `string` |  | Accessible name of the navigation landmark. Default "Breadcrumbs". |
| `className` | `string` |  |  |
| `maxItems` | `number` | `4` | Most items shown before the middle collapses into a "…" menu. Default 4: with more, it shows the first item, "…", and the last two. |

## Examples

### Short trail

```tsx
<Breadcrumbs
  items={[
    { label: "Website redesign", href: "/projects/42" },
    { label: "Tasks", href: "/projects/42/tasks" },
    { label: "REV-128" },
  ]}
/>
```

### Collapsed

More than 4 items: first, …, and the last two.

```tsx
<Breadcrumbs items={trail} maxItems={4} />
```

### In-place parent record

Open a parent in the current drawer through onAction, without changing the route.

```tsx
<Breadcrumbs items={[
  { label: "Acme", href: "/projects/acme" },
  { label: "Messaging", onAction: () => openFeature(featureId) },
  { label: "ACME-8" },
]} />
```

## Tokens

- `--foreground` — Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--foreground-quaternary` — Disabled text, placeholders and decorative icons. Not for information that must be read. (oklch(0.6 0.0077 75) / dark oklch(0.5 0.008 75))

## Related

- [Link](/design/components/link.md)
- [Menu](/design/components/menu.md)
