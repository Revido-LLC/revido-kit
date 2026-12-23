# Slot

> Merges props into its single child for Kit asChild compositions.

- Status: **stable**
- Category: Layout
- Import: `import { Slot } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/slot

## When to use

- Use when a Kit wrapper must pass its props to one existing child without adding another element.

## When not to use

- Multiple siblings or ordinary layout containers need a real parent element.

## Keyboard

- Slot adds no focus stop; the single child retains its own keyboard behaviour.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  | Single element receiving merged props; use it to avoid adding a wrapper around an interactive child. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Single interactive child

Merges wrapper props into one Button; use it for asChild composition while preserving the button's keyboard behavior.

Usage fragment · Supply the application values shown below.

```tsx
<Slot><Button>Open</Button></Slot>
```

## Related

- [Button](https://kit.revido.co/components/button.md)
- [Link](https://kit.revido.co/components/link.md)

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
      "description": "Single element receiving merged props; use it to avoid adding a wrapper around an interactive child."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `slot/single-interactive-child` — Merges wrapper props into one Button; use it for asChild composition while preserving the button's keyboard behavior.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
