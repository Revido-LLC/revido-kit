# Breadcrumbs

> Hierarchy trail with links or in-place parent actions; the middle of long trails collapses into a … menu.

- Status: **stable**
- Category: Navigation
- Import: `import { Breadcrumbs } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/breadcrumbs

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
| `items` (required) | `BreadcrumbItem[]` |  | The trail, from the top level to the current page. |
| `aria-label` | `string` |  | Accessible name of the navigation landmark. Default "Breadcrumbs". |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `endsAtCurrent` | `boolean` | `true` | The last item is the current page (default). Pass false when the trail holds only ancestors and the page renders its own title (PageBar): every item stays a link and a chevron follows the last one. |
| `maxItems` | `number` | `4` | Most items shown before the middle collapses into a "…" menu. Default 4: with more, it shows the first item, "…", and the last two. |
| `size` | `BreadcrumbsSize` | `"default"` | Type of the trail. `medium` and `large` match a page title of that size (PageBar `titleSize`). Default `"default"`. |

## Examples

### Short trail

Shows short trail with Breadcrumbs. Use it for the 44px page top bar of nested pages (client → project → task).

Usage fragment · Supply the application values shown below.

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

Usage fragment · Supply the application values shown below.

```tsx
<Breadcrumbs items={trail} maxItems={4} />
```

### Large

`size="large"` sets the whole trail to the page-title size. `medium` sits between that and the compact default. PageBar passes its `titleSize` on.

Usage fragment · Supply the application values shown below.

```tsx
<Breadcrumbs size="large" items={trail} />
```

### In-place parent record

Open a parent in the current drawer through onAction, without changing the route.

Usage fragment · Supply the application values shown below.

```tsx
<Breadcrumbs items={[
  { label: "Willow", href: "/projects/willow" },
  { label: "Messaging", onAction: () => openFeature(featureId) },
  { label: "WIL-8" },
]} />
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--foreground-quaternary` — Disabled text and decorative icons only. Fails AA on purpose: never use it for text someone must read. (oklch(0.6 0.0077 75) / dark oklch(0.5 0.008 75))

## Related

- [Link](https://kit.revido.co/components/link.md)
- [Menu](https://kit.revido.co/components/menu.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Stable key; defaults to `href`, then the position."
          },
          "label": {
            "x-kit": "node",
            "description": "Name of the level. Text that does not fit ends in an ellipsis; an element cuts its own text."
          },
          "textValue": {
            "type": "string",
            "description": "Plain-text label for the overflow menu and type-ahead when `label` isn't a string."
          },
          "href": {
            "type": "string",
            "description": "Omit on the current page (the last item)."
          }
        },
        "required": [
          "label"
        ],
        "additionalProperties": false
      },
      "description": "The trail, from the top level to the current page."
    },
    "maxItems": {
      "type": "number",
      "description": "Most items shown before the middle collapses into a \"…\" menu. Default 4:\nwith more, it shows the first item, \"…\", and the last two.",
      "default": 4
    },
    "endsAtCurrent": {
      "type": "boolean",
      "description": "The last item is the current page (default). Pass false when the trail\nholds only ancestors and the page renders its own title (PageBar): every\nitem stays a link and a chevron follows the last one.",
      "default": true
    },
    "size": {
      "type": "string",
      "enum": [
        "default",
        "medium",
        "large"
      ],
      "description": "Type of the trail. `medium` and `large` match a page title of that size (PageBar `titleSize`). Default `\"default\"`.",
      "default": "default"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "required": [
    "items"
  ]
}
```

## Candidates

- `breadcrumbs/short-trail` — Shows short trail with Breadcrumbs. Use it for the 44px page top bar of nested pages (client → project → task).

## Unsupported props

- `items[].onAction` — Event handler; use component events/actions with an app binding.
