# OverlayHost

> Portal boundary that keeps Kit overlays inside a foreign modal's content.

- Status: **stable**
- Category: Overlays
- Import: `import { OverlayHost } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/overlay-host

Renders the Kit overlays (Popover, Menu, Select, Tooltip, FilterButton…)
opened inside `children` into this subtree instead of `document.body`.

Only for hosting the Kit inside a foreign modal — e.g. a Radix/shadcn
Dialog or Sheet. Such modals disable pointer events outside their content,
pull focus back into it and close on any outside click, so a Kit popover
portalled to `body` would be unusable. Put `OverlayHost` inside the modal's
content element. Kit Dialogs/Sheets don't need it.

## When to use

- Place inside a non-Kit dialog or sheet when Kit menus and popovers must stay inside its focus boundary.

## When not to use

- Kit Dialog and Sheet already manage their own overlay boundary.

## Keyboard

- The host adds no focus stop; nested overlays keep their own Escape, Tab and arrow-key behaviour.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Content rendered inside the overlay host; provide it when composing its body or slots. |

## Examples

### Inside a foreign modal

Hosts a Kit control's portals within a foreign modal; use it when that modal confines focus and pointer events to its content.

Usage fragment · Supply the application values shown below.

```tsx
<OverlayHost><Button>Open menu</Button></OverlayHost>
```

## Related

- [Dialog](https://kit.revido.co/components/dialog.md)
- [Popover](https://kit.revido.co/components/popover.md)
- [Menu](https://kit.revido.co/components/menu.md)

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
      "description": "Content rendered inside the overlay host; provide it when composing its body or slots."
    }
  },
  "additionalProperties": false,
  "required": [
    "children"
  ]
}
```

## Candidates

- `overlay-host/inside-a-foreign-modal` — Hosts a Kit control's portals within a foreign modal; use it when that modal confines focus and pointer events to its content.
