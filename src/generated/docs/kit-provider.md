# KitProvider

> Root context for Kit messages, locale, navigation, icons and motion.

- Status: **stable**
- Category: Layout
- Import: `import { KitProvider } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/kit-provider

Root provider for Revido Kit. Wrap the app once.
Lucide defaults to 16px with a non-scaling 1.5px stroke; explicit icon
props and CSS size classes still win. Theming is pure CSS (tokens + `.dark`).
Also provides motion for the Kit's animated components (see `motion`).

## When to use

- Wrap the application once before rendering Kit controls.
- Nest a provider to override locale or messages for a subtree.

## When not to use

- Individual controls should consume the existing provider instead of creating another root.

## Keyboard

- The provider adds no focus stop or shortcut; descendants keep their own keyboard behaviour.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Content rendered inside the kit provider; provide it when composing its body or slots. |
| `locale` | `string` |  | BCP 47 locale for dates, numbers and calendars (e.g. "nl-NL"). Defaults to the browser locale. |
| `messages` | `Partial<Record<"(opens in a new tab)" \| "{action} {label}" \| "{actor} suggests" \| "{actor} suggests {description}" \| "{actor} suggests an edit" \| "{amount} c…` |  | Kit-owned visible and accessible copy; partial catalogs retain English defaults. |
| `motion` | `boolean` | `true` | Sets up motion: `LazyMotion` with lazily loaded features, and `MotionConfig reducedMotion="user"`. Sheet, Peek, Calendar and Disclosure animate with motion's `m` components, which only move inside LazyMotion; without it a Sheet stays off-screen. Default `true`. Pass `false` only when the app already wraps the Kit in its own LazyMotion (the Revido ERP does). |
| `navigate` | `((href: string) => void)` |  | Client-side navigation for every Kit link and `href` button. Framework-agnostic: pass your router's push (Next: use NextKitProvider). |
| `useHref` | `((href: string) => string)` |  | Turns router hrefs into real hrefs (e.g. a basePath). |

## Examples

### Application root

Wraps a Kit action in the shared context; use this at the application root before rendering Kit components.

Usage fragment · Supply the application values shown below.

```tsx
<KitProvider><Button>Save</Button></KitProvider>
```

## Related

- [Button](https://kit.revido.co/components/button.md)
- [OverlayHost](https://kit.revido.co/components/overlay-host.md)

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
    "children": {
      "x-kit": "node",
      "description": "Content rendered inside the kit provider; provide it when composing its body or slots."
    },
    "navigate": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Client-side navigation for every Kit link and `href` button.\nFramework-agnostic: pass your router's push (Next: use NextKitProvider)."
    },
    "useHref": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Turns router hrefs into real hrefs (e.g. a basePath)."
    },
    "locale": {
      "type": "string",
      "description": "BCP 47 locale for dates, numbers and calendars (e.g. \"nl-NL\"). Defaults to the browser locale."
    },
    "messages": {
      "type": "object",
      "additionalProperties": {
        "type": "string"
      },
      "description": "Kit-owned visible and accessible copy; partial catalogs retain English defaults."
    },
    "motion": {
      "type": "boolean",
      "description": "Sets up motion: `LazyMotion` with lazily loaded features, and\n`MotionConfig reducedMotion=\"user\"`. Sheet, Peek, Calendar and Disclosure\nanimate with motion's `m` components, which only move inside LazyMotion;\nwithout it a Sheet stays off-screen. Default `true`. Pass `false` only when\nthe app already wraps the Kit in its own LazyMotion (the Revido ERP does).",
      "default": true
    }
  },
  "additionalProperties": false,
  "required": [
    "children"
  ]
}
```

## Candidates

- `kit-provider/application-root` — Wraps a Kit action in the shared context; use this at the application root before rendering Kit components.

## Unsupported props

- `navigate` — Function/render prop requires application code; it is not a literal or binding.
- `useHref` — Function/render prop requires application code; it is not a literal or binding.
