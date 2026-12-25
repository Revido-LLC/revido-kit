# SelectSection

> A titled group of SelectItems.

- Status: **stable**
- Category: Forms
- Import: `import { SelectSection } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/select-section

A titled group of SelectItems.

## When to use

- Use SelectSection in Select.

## When not to use

- Use Select for the full pattern.

## Keyboard

- Enter / Space / ↓ — open
- ↑ / ↓ — move
- Type — jump to option
- Escape — close

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` (required) | `ReactNode` |  | Content rendered inside the select section; provide it when composing its body or slots. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `id` | `Key` |  | Stable identifier for select section; provide it when selection, linking or accessibility needs a persistent key. |
| `title` | `ReactNode` |  | Small heading above the group. |

See [Select](https://kit.revido.co/components/select.md) for the complete composition.

## Examples

### Hand-written sections

Shows SelectSection in the Select pattern. Use it when composing that part of Select.

Usage fragment · Supply the application values shown below.

```tsx
<Select label="Assignee">
  <SelectSection title="Design"><SelectItem id="rodrigo" leading={personOption({ id: "rodrigo", name: "Rodrigo" }).leading}>Rodrigo</SelectItem></SelectSection>
</Select>
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--input` — Role: control border tier. Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11). (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 42%))
- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--size-control-compact` — Compact control height (toolbars, dense tables). (1.75rem)

## Related

- [Option](https://kit.revido.co/components/option.md)
- [ComboBox](https://kit.revido.co/components/combo-box.md)
- [RadioGroup](https://kit.revido.co/components/radio-group.md)
- [Menu](https://kit.revido.co/components/menu.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        }
      ],
      "description": "Stable identifier for select section; provide it when selection, linking or accessibility needs a persistent key."
    },
    "title": {
      "x-kit": "node",
      "description": "Small heading above the group."
    },
    "children": {
      "x-kit": "node",
      "description": "Content rendered inside the select section; provide it when composing its body or slots."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "children"
  ]
}
```

## Candidates

- `select-section/invoice-status-by-stage` — Group the options with SelectSection when a short list falls into clear stages.
