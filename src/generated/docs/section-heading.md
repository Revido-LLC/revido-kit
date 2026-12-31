# SectionHeading

> The heading above a part of a page, with its count, one line of explanation and actions in one row.

- Status: **stable**
- Category: Layout
- Import: `import { SectionHeading } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/section-heading

The heading above a part of a page, with its count, one line of explanation and actions. The space below it comes from
the parent's gap. For the page's own title use PageHeader, inside a Card use CardHeader, and for a part that folds
use Disclosure.

## When to use

- A part of a page or panel: Team, Open invoices, Danger zone.
- A group inside a list or panel, with size="sm".

## When not to use

- The page's own title — use PageHeader.
- Inside a Card — use CardHeader with CardTitle.
- A part that folds — use Disclosure.

## Keyboard

- The heading adds no focus stop; its actions come after it in the tab order.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `ReactNode` |  | What the section holds: "Team", "Open invoices". |
| `actions` | `ReactNode` |  | Buttons or a menu at the end of the title's row. |
| `count` | `number` |  | Number of items, after the title. |
| `description` | `ReactNode` |  | One line about the section, under the title. |
| `headingId` | `string` |  | `id` of the heading itself, for `aria-labelledby` on the section. |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | Outline level of the heading; it does not change the look. |
| `size` | `"lg" \| "md" \| "sm"` | `"md"` | `sm` for a group inside a panel or list, `md` for a section, `lg` for the main parts of a page. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### Above a list

The parent's gap makes the space below the heading. A long title wraps, and the actions move under it when there is no room.

Usage fragment · Supply the application values shown below.

```tsx
<section aria-labelledby="team-heading" className="flex flex-col gap-3">
  <SectionHeading headingId="team-heading" title="Team" count={people.length} description="People who can open this project."
    actions={<Button size="sm" variant="outline"><Plus aria-hidden />Invite</Button>} />
  <Card padding="md">{people.map((person) => <PersonName key={person.id} name={person.name} description={person.role} />)}</Card>
</section>
```

### Sizes

`lg` for the main parts of a page, `md` for a section and `sm` for a group inside a panel. `level` sets the outline and does not change the look.

Usage fragment · Supply the application values shown below.

```tsx
<SectionHeading size="lg" title="Delivery" count={3} />
<SectionHeading title="Open invoices" count={3} level={3} />
<SectionHeading size="sm" title="Assigned to you" count={3} level={4} />
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))

## Related

- [PageHeader](https://kit.revido.co/components/page-header.md)
- [CardHeader](https://kit.revido.co/components/card-header.md)
- [Disclosure](https://kit.revido.co/components/disclosure.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `description`, `actions`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "title": {
      "x-kit": "node",
      "description": "What the section holds: \"Team\", \"Open invoices\"."
    },
    "level": {
      "type": "number",
      "enum": [
        1,
        2,
        3,
        4,
        5,
        6
      ],
      "description": "Outline level of the heading; it does not change the look.",
      "default": 2
    },
    "size": {
      "type": "string",
      "enum": [
        "lg",
        "md",
        "sm"
      ],
      "description": "`sm` for a group inside a panel or list, `md` for a section, `lg` for the main parts of a page.",
      "default": "md"
    },
    "headingId": {
      "type": "string",
      "description": "`id` of the heading itself, for `aria-labelledby` on the section."
    },
    "count": {
      "type": "number",
      "description": "Number of items, after the title."
    },
    "description": {
      "x-kit": "node",
      "description": "One line about the section, under the title."
    },
    "actions": {
      "x-kit": "node",
      "description": "Buttons or a menu at the end of the title's row."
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
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "title"
  ]
}
```

## Candidates

- `section-heading/sizes#lg` — `lg` for the main parts of a page, `md` for a section and `sm` for a group inside a panel. `level` sets the outline and does not change the look.
- `section-heading/sizes#open-invoices` — `lg` for the main parts of a page, `md` for a section and `sm` for a group inside a panel. `level` sets the outline and does not change the look.
- `section-heading/sizes#sm` — `lg` for the main parts of a page, `md` for a section and `sm` for a group inside a panel. `level` sets the outline and does not change the look.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
