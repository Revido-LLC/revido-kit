# HoverCard

> A non-modal, hoverable rich preview beside a trigger.

- Status: **beta**
- Category: Overlays
- Import: `import { HoverCard } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/hover-card

Non-modal rich preview anchored beside a link or button; no controls belong in a record preview.

## When to use

- Show a read-only record preview from a mention or row.
- Preserve rich Gantt and calendar hover content.

## When not to use

- Use Popover for interactive controls and Tooltip for a short label.

## Keyboard

- Focus opens the preview.
- Escape closes it without moving trigger focus.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Content rendered inside the hover card; provide it when composing its body or slots. |
| `trigger` (required) | `ReactElement<unknown, JSXElementConstructor<any> \| string>` |  | Element that opens hover card; provide it so hover and focus can reveal the preview. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `delay` | `number` | `400` | Milliseconds before opening on hover; use the 400 ms default for record previews. |
| `loaded` | `boolean` | `true` | Whether preview content has finished loading; set it when hover card can expose its full description. |
| `mention` | `boolean` | `false` | Treat the trigger as a mention when its loaded preview describes the linked entity. |
| `triggerOpensDialog` | `boolean` | `true` | Whether activating a mention trigger opens a dialog; set false for a hover-only preview. |

## Examples

### Mention preview

Shows mention preview with HoverCard. Use it to show a read-only record preview from a mention or row.

Usage fragment · Supply the application values shown below.

```tsx
<HoverCard trigger={<a href={href}>@Performance Optimization</a>} mention loaded={loaded}><RecordPreview summary={summary} /></HoverCard>
```

### Rich timeline hover

Shows rich timeline hover with HoverCard. Use it to show a read-only record preview from a mention or row.

Usage fragment · Supply the application values shown below.

```tsx
<HoverCard trigger={<button>Milestone</button>}><MilestoneDetails /></HoverCard>
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))

## Related

- [Popover](https://kit.revido.co/components/popover.md)
- [RecordPreview](https://kit.revido.co/components/record-preview.md)
- [Tooltip](https://kit.revido.co/components/tooltip.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `trigger`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "trigger": {
      "x-kit": "node",
      "description": "Element that opens hover card; provide it so hover and focus can reveal the preview."
    },
    "children": {
      "x-kit": "node",
      "description": "Content rendered inside the hover card; provide it when composing its body or slots."
    },
    "mention": {
      "type": "boolean",
      "description": "Treat the trigger as a mention when its loaded preview describes the linked entity.",
      "default": false
    },
    "triggerOpensDialog": {
      "type": "boolean",
      "description": "Whether activating a mention trigger opens a dialog; set false for a hover-only preview.",
      "default": true
    },
    "loaded": {
      "type": "boolean",
      "description": "Whether preview content has finished loading; set it when hover card can expose its full description.",
      "default": true
    },
    "delay": {
      "type": "number",
      "description": "Milliseconds before opening on hover; use the 400 ms default for record previews.",
      "default": 400
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "trigger",
    "children"
  ]
}
```

## Candidates

- `hover-card/mention-preview` — Shows mention preview with HoverCard. Use it to show a read-only record preview from a mention or row. (documented: Prop trigger is not a literal or binding.)
