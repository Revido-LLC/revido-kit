# PageCount

> A list page's item count after its title — the same badge on every page.

- Status: **stable**
- Category: Layout
- Import: `import { PageCount } from "@revido-llc/kit";`
- Live docs: /design/components/page-count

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

See [Page](/design/components/page.md) for the complete composition.

## Examples

### Literal anatomy 3

Shows PageCount in the Page pattern. Use it when composing that part of Page.

Usage fragment · Supply the application values shown below.

```tsx
<PageCount title="Drafts" count={1} />
```

## Tokens

- `--header-height` — Compact top bar height (breadcrumb + actions). (44px)
- `border-border-subtle`
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))

## Related

- [ViewToolbar](/design/components/view-toolbar.md)
- [Breadcrumbs](/design/components/breadcrumbs.md)
- [SegmentedControl](/design/components/segmented-control.md)
- [Sidebar](/design/components/sidebar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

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

- `page-count/literal-anatomy-3` — Static component anatomy; bind events in the consuming app.
