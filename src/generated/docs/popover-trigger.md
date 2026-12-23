# PopoverTrigger

> Opens a `Popover` placed after its trigger.

- Status: **stable**
- Category: Overlays
- Import: `import { PopoverTrigger } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/popover-trigger

Opens a `Popover` placed after its trigger. Same component as
`DialogTrigger`; exported under this name for readability.

## When to use

- Use PopoverTrigger in Popover.

## When not to use

- Use Popover for the full pattern.

## Keyboard

- Enter / Space on the trigger — open
- Escape — close and return focus

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  |  |

See [Popover](https://kit.revido.co/components/popover.md) for the complete composition.

## Examples

### Quick reactions

Shows PopoverTrigger in the Popover pattern. Use it when composing that part of Popover.

Usage fragment · Supply the application values shown below.

```tsx
<PopoverTrigger><Button>React</Button><ChatReactionPicker value={reaction} onChange={setReaction} /></PopoverTrigger>
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `z-popover`

## Related

- [Menu](https://kit.revido.co/components/menu.md)
- [Tooltip](https://kit.revido.co/components/tooltip.md)
- [Dialog](https://kit.revido.co/components/dialog.md)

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
      "x-kit": "node"
    },
    "isOpen": {
      "type": "boolean"
    },
    "defaultOpen": {
      "type": "boolean"
    }
  },
  "additionalProperties": false,
  "required": [
    "children"
  ]
}
```

### Events

```json
[
  {
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `popover-trigger/payment-terms` — Tuck a short explanation behind a button when only some people need it.

## Unsupported props

- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
