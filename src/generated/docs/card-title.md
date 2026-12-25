# CardTitle

> Card heading text (semibold).

- Status: **stable**
- Category: Layout
- Import: `import { CardTitle } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/card-title

Card heading text (semibold). Pass an `<h2>`/`<h3>` via children when the page outline needs one.

## When to use

- Use CardTitle in Card.

## When not to use

- Use Card for the full pattern.

## Keyboard

- Card is a non-focusable surface. When interactive, place a real link or button inside; Tab reaches it and Enter or Space activates it.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `"default" \| "large"` | `"default"` | `default` (body size) for a small or dense card. `large` (16px) for a card that heads a section of a page, such as a dashboard card with a list ("Recent shipments"). |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

See [Card](https://kit.revido.co/components/card.md) for the complete composition.

## Examples

### Anatomy

Shows CardTitle in the Card pattern. Use it when composing that part of Card.

Usage fragment · Supply the application values shown below.

```tsx
<Card className="w-full max-w-sm">
  <CardHeader>
    <CardTitle>Open proposals</CardTitle>
    <CardDescription>Sent in the last 30 days</CardDescription>
    <CardAction>
      <MenuTrigger>
        <Button variant="ghost" size="icon-sm" aria-label="More">
          <MoreHorizontal />
        </Button>
        <Menu placement="bottom end" aria-label="Proposal actions">
          <MenuItem id="edit" leading={{ kind: "icon", icon: <Pencil /> }}>Edit</MenuItem>
          <MenuItem id="duplicate" leading={{ kind: "icon", icon: <Copy /> }}>Duplicate</MenuItem>
          <MenuSeparator />
          <MenuItem id="delete" leading={{ kind: "icon", icon: <Trash2 /> }} tone="danger">Delete</MenuItem>
        </Menu>
      </MenuTrigger>
    </CardAction>
  </CardHeader>
  <CardContent className="flex flex-col gap-3">
    <div className="flex items-baseline gap-2">
      <span className="text-2xl font-semibold tabular-nums">€ 62.000</span>
      <Badge variant="soft" tone="success">+12% vs last month</Badge>
    </div>
    <div className="flex items-center justify-between">
      <AvatarGroup max={3} size="sm">
        <Avatar name="Ana Silva" />
        <Avatar name="Bram de Vries" />
        <Avatar name="Chloé Martin" />
        <Avatar name="Daan Jansen" />
      </AvatarGroup>
      <span className="text-xs text-foreground-tertiary">4 awaiting a reply</span>
    </div>
  </CardContent>
  <CardFooter>
    <Button size="sm" variant="ghost">Dismiss</Button>
    <Button size="sm">Review</Button>
  </CardFooter>
</Card>
```

## Tokens

- `--card` — Role: raised surface tier; alias of background-raised. shadcn alias of background-raised for Card. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--card-foreground` — Role: primary text on the raised card tier. Text on cards. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--border-strong` — Emphasised separators: hovered cards, split views. (oklch(0.13 0.0044 75 / 26%) / dark oklch(1 0 75 / 24%))
- `--shadow-card` — Card elevation, scaled by the theme's shadow.card. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark 0 0 #0000)
- `--radius-card` — Cards and panels. (0.5rem)

## Related

- [Separator](https://kit.revido.co/components/separator.md)
- [Skeleton](https://kit.revido.co/components/skeleton.md)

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
    "size": {
      "type": "string",
      "enum": [
        "default",
        "large"
      ],
      "description": "`default` (body size) for a small or dense card. `large` (16px) for a card that heads a\nsection of a page, such as a dashboard card with a list (\"Recent shipments\").",
      "default": "default"
    },
    "children": {
      "x-kit": "node"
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

- `card-title/interactive` — Hover strengthens the border; put the link or button inside.
- `card-title/settings-section` — Header, form body and a footer action row. Footer actions sit 24px below the body and 24px above the card edge; with `border-t` the footer gets 24px above the actions too.
- `card-title/project-summary` — Put one action in the header when the whole card stands for a single record.
- `card-title/stored-brand-preview` — Only the preview banner uses the stored business fill and contrasting text. Ordinary panels retain semantic surfaces.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
