# TopProgressBar

> 2px primary bar at the top of the viewport for page-level loading; hidden for work under 120ms.

- Status: **stable**
- Category: Feedback
- Import: `import { TopProgressBar } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/top-progress-bar

A 2px primary bar for page-level loading. Its parent places it at the viewport top
(navigations, route data). Appears only after `delay`, trickles toward 90%
while `active`, then completes and fades. Reduced motion: a static bar, no
trickle.

Drive it with `active`; in Next apps mount `NextTopProgressBar` from
`@revido/kit/next` instead. Not for in-place loading (use Skeleton) or
button work (use Button `loading`).

## When to use

- Navigations and route-level data loads (Next apps: NextTopProgressBar from @revido/kit/next).

## When not to use

- Loading inside a region — use Skeleton.
- Button work — use Button `loading`.

## Keyboard

- The progress bar adds no keyboard action; progress is exposed to assistive technology.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `active` (required) | `boolean` |  | True while work (usually a navigation) is in progress. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `delay` | `number` | `120` | Wait this long (ms) before showing, so fast work shows nothing. Default 120. |
| `label` | `string` |  | Accessible name. Default "Loading". |

## Examples

### Simulated navigation

The bar runs along the top of this preview (in an app it pins to the top of the viewport). Fast work (< 120ms) shows nothing.

Usage fragment · Supply the application values shown below.

```tsx
<div className="fixed inset-x-0 top-0 z-toast"><TopProgressBar active={isNavigating} /></div>
// Next.js root layout:
<NextTopProgressBar />
```

### Page still loading

Name what is loading in the label, because screen readers announce it and the bar has no text.

Usage fragment · Supply the application values shown below.

```tsx
<TopProgressBar active label="Loading invoices" />
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--duration-slow` — Large surfaces when not spring-animated. (260ms)
- `z-toast`

## Related

- [Skeleton](https://kit.revido.co/components/skeleton.md)
- [Spinner](https://kit.revido.co/components/spinner.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "active": {
      "type": "boolean",
      "description": "True while work (usually a navigation) is in progress."
    },
    "delay": {
      "type": "number",
      "description": "Wait this long (ms) before showing, so fast work shows nothing. Default 120.",
      "default": 120
    },
    "label": {
      "type": "string",
      "description": "Accessible name. Default \"Loading\"."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "active"
  ]
}
```

## Candidates

- `top-progress-bar/page-still-loading` — Name what is loading in the label, because screen readers announce it and the bar has no text.
