# TopProgressBar

> 2px primary bar at the top of the viewport for page-level loading; hidden for work under 120ms.

- Status: **stable**
- Category: Feedback
- Import: `import { TopProgressBar } from "@revido-llc/kit";`
- Live docs: /design/components/top-progress-bar

A 2px primary bar pinned to the top of the viewport for page-level loading
(navigations, route data). Appears only after `delay`, trickles toward 90%
while `active`, then completes and fades. Reduced motion: a static bar, no
trickle.

Drive it with `active`; in Next apps mount `NextTopProgressBar` from
`@revido-llc/kit/next` instead. Not for in-place loading (use Skeleton) or
button work (use Button `loading`).

## When to use

- Navigations and route-level data loads (Next apps: NextTopProgressBar from @revido-llc/kit/next).

## When not to use

- Loading inside a region — use Skeleton.
- Button work — use Button `loading`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `active` (required) | `boolean` |  | True while work (usually a navigation) is in progress. |
| `className` | `string` |  |  |
| `delay` | `number` | `120` | Wait this long (ms) before showing, so fast work shows nothing. Default 120. |
| `label` | `string` | `"Loading"` | Accessible name. Default "Loading". |

## Examples

### Simulated navigation

The bar runs along the top of this preview (in an app it pins to the top of the viewport). Fast work (< 120ms) shows nothing.

```tsx
<TopProgressBar active={isNavigating} />
// Next.js root layout:
<NextTopProgressBar />
```

## Tokens

- `--primary` — Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--duration-slow` — Large surfaces when not spring-animated. (260ms)
- `z-toast`

## Related

- [Skeleton](/design/components/skeleton.md)
- [Spinner](/design/components/spinner.md)
