# PageCount

> A list page's item count after its title — the same badge on every page.

- Status: **stable**
- Category: Layout
- Import: `import { PageCount } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/page-count

A list page's item count after its title — the same badge on every page.

## When to use

- Use PageCount in Page.

## When not to use

- Use Page for the full pattern.

## Keyboard

- The layout adds no focus stop; Tab follows links and controls supplied in its slots.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `count` (required) | `number` |  | Numeric total shown by page count; provide it when users need the size of the associated set. |
| `title` (required) | `string` |  | Visible title of the page count; provide it when the item needs a named heading. |

See [Page](https://kit.revido.co/components/page.md) for the complete composition.

## Examples

### Item count badge

Shows PageCount in the Page pattern. Use it when composing that part of Page.

Usage fragment · Supply the application values shown below.

```tsx
<PageCount title="Clients" count={18} />
```

## Tokens

- `--header-height` — Compact top bar height (breadcrumb + actions). (44px)
- `border-border-subtle`
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))

## Related

- [ViewToolbar](https://kit.revido.co/components/view-toolbar.md)
- [Breadcrumbs](https://kit.revido.co/components/breadcrumbs.md)
- [SegmentedControl](https://kit.revido.co/components/segmented-control.md)
- [Sidebar](https://kit.revido.co/components/sidebar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "count": {
      "type": "number",
      "description": "Numeric total shown by page count; provide it when users need the size of the associated set."
    },
    "title": {
      "type": "string",
      "description": "Visible title of the page count; provide it when the item needs a named heading."
    }
  },
  "additionalProperties": false,
  "required": [
    "count",
    "title"
  ]
}
```

## Candidates

- `page-count/item-count-badge` — Place PageCount after a heading you build yourself; screen readers hear the number with its title.
