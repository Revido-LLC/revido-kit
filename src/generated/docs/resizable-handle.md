# ResizableHandle

> The divider between panels: a 1px line with a grip, a 12px-wide hit area and
a resize cursor; hover → stronger, dragging → primary, keyboard focus → soft
halo.

- Status: **beta**
- Category: Layout
- Import: `import { ResizableHandle } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/resizable-handle

The divider between panels: a 1px line with a grip, a 12px-wide hit area and
a resize cursor; hover → stronger, dragging → primary, keyboard focus → soft
halo. `variant="grip"` leaves out the line for a larger grip. Must be a direct child of the group.

## When to use

- Use ResizableHandle in ResizableGroup.

## When not to use

- Use ResizableGroup for the full pattern.

## Keyboard

- Tab — focus the handle
- Arrow keys — resize
- Home / End — min / max
- Enter — collapse (collapsible panels)

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `"line" \| "grip"` | `"line"` | `line` is a 1px line with a small grip on it, for panels that touch. `grip` is a large grip without a line, in a 16px gutter of its own: for panels that are cards, and for touch screens, where 44px around it can be grabbed. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

See [ResizableGroup](https://kit.revido.co/components/resizable-group.md) for the complete composition.

## Examples

### List + peek

Shows ResizableHandle in the ResizableGroup pattern. Use it when composing that part of ResizableGroup.

Usage fragment · Supply the application values shown below.

```tsx
<ResizableGroup
  id="tasks"
  defaultLayout={savedLayout}
  onLayoutChanged={(layout, meta) => meta.isUserInteraction && saveCookie("tasks-layout", layout)}
>
  <ResizablePanel id="list" defaultSize="60%" minSize="200px">…</ResizablePanel>
  <ResizableHandle />
  <ResizablePanel id="peek" minSize="240px">…</ResizablePanel>
</ResizableGroup>
```

## Tokens

- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--border-strong` — Emphasised separators: hovered cards, split views. (oklch(0.13 0.0044 75 / 26%) / dark oklch(1 0 75 / 24%))
- `--foreground-quaternary` — Disabled text and decorative icons only. Fails AA on purpose: never use it for text someone must read. (oklch(0.6 0.0077 75) / dark oklch(0.5 0.008 75))
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [Sheet](https://kit.revido.co/components/sheet.md)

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
    "variant": {
      "type": "string",
      "enum": [
        "line",
        "grip"
      ],
      "description": "`line` is a 1px line with a small grip on it, for panels that touch. `grip` is a large grip without a line, in a 16px\ngutter of its own: for panels that are cards, and for touch screens, where 44px around it can be grabbed.",
      "default": "line"
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    },
    "disabled": {
      "type": "boolean"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

## Candidates

- `resizable-handle/projects-beside-details` — Let people choose how much room the list and the open record each get.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
