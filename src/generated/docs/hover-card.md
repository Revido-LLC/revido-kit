# HoverCard

> A non-modal, hoverable rich preview beside a trigger.

- Status: **beta**
- Category: Overlays
- Import: `import { HoverCard } from "@revido-llc/kit";`
- Live docs: /design/components/hover-card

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
| `children` (required) | `ReactNode` |  |  |
| `trigger` (required) | `ReactElement<unknown, JSXElementConstructor<any> \| string>` |  |  |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |
| `delay` | `number` | `400` |  |
| `loaded` | `boolean` | `true` |  |
| `mention` | `boolean` | `false` |  |
| `triggerOpensDialog` | `boolean` | `true` |  |

## Examples

### Mention preview

```tsx
<HoverCard trigger={<a href={href}>@Performance Optimization</a>} mention loaded={loaded}><RecordPreview summary={summary} /></HoverCard>
```

### Rich timeline hover

```tsx
<HoverCard trigger={<button>Milestone</button>}><MilestoneDetails /></HoverCard>
```

## Tokens

- `--popover` — Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))

## Related

- [Popover](/design/components/popover.md)
- [RecordPreview](/design/components/record-preview.md)
- [Tooltip](/design/components/tooltip.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

- Slots: `trigger`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "trigger": {
      "x-kit": "node"
    },
    "children": {
      "x-kit": "node"
    },
    "mention": {
      "type": "boolean",
      "default": false
    },
    "triggerOpensDialog": {
      "type": "boolean",
      "default": true
    },
    "loaded": {
      "type": "boolean",
      "default": true
    },
    "delay": {
      "type": "number",
      "default": 400
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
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

- `hover-card/mention-preview` — Mention preview (documented: Prop trigger is not a literal or binding.)
