# CitationMarker

> A numbered source button with a quoted HoverCard preview and an open action.

- Status: **beta**
- Category: Data display
- Import: `import { CitationMarker } from "@revido-llc/kit";`
- Live docs: /design/components/citation-marker

Numbered source marker with a read-only preview and a source-open action.

## When to use

- Show a numbered source beside a decision reason or agent contribution.

## When not to use

- Uncited claims — label them as an assumption.

## Keyboard

- Focus — preview source
- Enter / Space — open source
- Escape — close preview

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `number` (required) | `number` |  |  |
| `onOpen` (required) | `(number: number) => void` |  |  |
| `passage` (required) | `string` |  |  |
| `title` (required) | `string` |  |  |
| `className` | `string` |  | Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape. |
| `locator` | `string` |  | Optional source location included in the accessible name. |

## Examples

### Cited reason

```tsx
<CitationMarker number={1} title="ACME-APP-7" passage="This feature took eight story points." onOpen={openSource} />
```

## Tokens

- `--primary-text` — Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--popover` — Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--ring` — Focus ring colour. Apply as a soft halo: `ring-3 ring-ring/35`. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [HoverCard](/design/components/hover-card.md)
- [Sheet](/design/components/sheet.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido-llc/kit/manifest";`
- Component entry: `@revido-llc/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "number": {
      "type": "number"
    },
    "title": {
      "type": "string"
    },
    "passage": {
      "type": "string"
    },
    "locator": {
      "type": "string",
      "description": "Optional source location included in the accessible name."
    },
    "className": {
      "type": "string",
      "description": "Placement only (width, position, flex/grid placement). Use parent gaps and container padding for spacing; only PageEdge and KanbanBoard edge breakouts use margins. Use the component's props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "number",
    "title",
    "passage"
  ]
}
```

### Events

```json
[
  {
    "name": "onOpen",
    "payload": {
      "type": "number"
    }
  }
]
```

## Candidates

- `citation-marker/cited-reason` — Cited reason (documented: Prop onOpen is not settable; use component events/actions.)

## Unsupported props

- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
