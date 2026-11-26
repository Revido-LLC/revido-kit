# PageTitle

> Names the page in the `PageBar` (title, count, accessory, ancestors) and
renders nothing — for record pages whose body shows its own record heading
(an editable title, a hero).

- Status: **stable**
- Category: Layout
- Import: `import { PageTitle } from "@revido/kit";`
- Live docs: /design/components/page-title

Names the page in the `PageBar` (title, count, accessory, ancestors) and
renders nothing — for record pages whose body shows its own record heading
(an editable title, a hero). Outside a PageProvider it does nothing.

## When to use

- Use PageTitle in Page.

## When not to use

- Use Page for the full pattern.

## Keyboard

- The layout adds no focus stop; Tab follows links and controls supplied in its slots.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `string` |  | Visible title of the page title; provide it when the item needs a named heading. |
| `accessory` | `ReactNode` |  | Content beside the title in page title; use it for a status or compact supporting control. |
| `accessoryPlacement` | `"below" \| "inline"` | `"below"` | Keep title and accessory on one row, including in compact page bars. |
| `ancestors` | `{ label: string; href?: string; }[]` |  | Replaces the route-derived ancestors in the bar (real names instead of ids or slugs). |
| `count` | `number` |  | Numeric total shown by page title; provide it when users need the size of the associated set. |
| `isLoading` | `boolean` |  | The page's data is still loading: the bar shows a title skeleton instead of the title, count and accessory. |

See [Page](/design/components/page.md) for the complete composition.

## Examples

### Literal anatomy 2

Shows PageTitle in the Page pattern. Use it when composing that part of Page.

Usage fragment · Supply the application values shown below.

```tsx
<PageTitle title="Drafts" count={1} />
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
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `accessory`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "description": "Visible title of the page title; provide it when the item needs a named heading."
    },
    "count": {
      "type": "number",
      "description": "Numeric total shown by page title; provide it when users need the size of the associated set."
    },
    "accessory": {
      "x-kit": "node",
      "description": "Content beside the title in page title; use it for a status or compact supporting control."
    },
    "accessoryPlacement": {
      "type": "string",
      "enum": [
        "below",
        "inline"
      ],
      "description": "Keep title and accessory on one row, including in compact page bars.",
      "default": "below"
    },
    "ancestors": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "label": {
            "type": "string"
          },
          "href": {
            "type": "string"
          }
        },
        "required": [
          "label"
        ],
        "additionalProperties": false
      },
      "description": "Replaces the route-derived ancestors in the bar (real names instead of ids or slugs)."
    },
    "isLoading": {
      "type": "boolean",
      "description": "The page's data is still loading: the bar shows a title skeleton instead of the title, count and accessory."
    }
  },
  "additionalProperties": false,
  "required": [
    "title"
  ]
}
```

## Candidates

- `page-title/literal-anatomy-2` — Static component anatomy; bind events in the consuming app.
