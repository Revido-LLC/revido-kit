# CitationMarker

> A numbered source button with a quoted HoverCard preview and an open action.

- Status: **beta**
- Category: Data display
- Import: `import { CitationMarker } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/citation-marker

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
| `number` (required) | `number` |  | Citation index displayed by citation marker; provide it to match the source list. |
| `onOpen` (required) | `(number: number) => void` |  | Handle open from the citation marker; provide it when the application needs to respond to that interaction. |
| `passage` (required) | `string` |  | Quoted source passage in citation marker; provide it so readers can inspect the citation. |
| `title` (required) | `string` |  | Visible title of the citation marker; provide it when the item needs a named heading. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `locator` | `string` |  | Optional source location included in the accessible name. |

## Examples

### Cited reason

Shows cited reason with CitationMarker. Use it to show a numbered source beside a decision reason or agent contribution.

Usage fragment · Supply the application values shown below.

```tsx
<CitationMarker number={1} title="ACME-APP-7" passage="This feature took eight story points." onOpen={openSource} />
```

## Tokens

- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [HoverCard](https://kit.revido.co/components/hover-card.md)
- [Sheet](https://kit.revido.co/components/sheet.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "number": {
      "type": "number",
      "description": "Citation index displayed by citation marker; provide it to match the source list."
    },
    "title": {
      "type": "string",
      "description": "Visible title of the citation marker; provide it when the item needs a named heading."
    },
    "passage": {
      "type": "string",
      "description": "Quoted source passage in citation marker; provide it so readers can inspect the citation."
    },
    "locator": {
      "type": "string",
      "description": "Optional source location included in the accessible name."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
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

- `citation-marker/cited-reason` — Shows cited reason with CitationMarker. Use it to show a numbered source beside a decision reason or agent contribution. (documented: Prop onOpen is not settable; use component events/actions.)

## Unsupported props

- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
