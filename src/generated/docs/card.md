# Card

> Surface that groups related content: 8px radius, border, soft shadow in light mode.

- Status: **stable**
- Category: Layout
- Import: `import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/card

A surface that groups related content: 8px radius, card background, 1px
border, soft shadow in light mode. `variant="interactive"` adds a hover
border for cards that open something (wrap or contain the link/button).

Compose with CardHeader/CardTitle/CardDescription/CardAction/CardContent/
CardFooter. The Card itself has no padding, so raw children (tables, lists)
sit flush; for a self-padded tile use `padding` (`sm` 12px, `md` 16px, `lg` 24px)
instead of a `p-*` class. The parts own the rhythm — 24px (`p-6`) outer edge,
16px between header and body: CardHeader `px-6 pt-6 pb-4`, CardContent
`px-6 pb-6`, CardFooter `px-6 pb-6`. Don't add `py-*`/`gap-*` on the Card
when using the parts (it double-pads); a Card with no CardHeader should give
its first CardContent `pt-6`.
Don't nest cards, and don't use one just to add a border around a list
(use a plain bordered container).

## When to use

- Dashboard widgets, settings sections and summary panels.
- Kanban and grid items — `variant="interactive"` when the card opens something.

## When not to use

- Lists of work items — use rows, not a card per item.
- Inside another card — flatten with a separator instead.
- Dialog bodies — the dialog is already a surface.

## Keyboard

- Card is a non-focusable surface. When interactive, place a real link or button inside; Tab reaches it and Enter or Space activates it.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `accent` | `{ color: string; width?: 2 \| 3; }` |  | Stored entity-identification edge. Width 2 or 3 uses the existing border scale. |
| `colors` | `{ background: string; foreground: string; }` |  | Stored business-brand preview fill and contrasting text; ordinary surfaces use theme tokens. |
| `padding` | `"none" \| "sm" \| "md" \| "lg"` | `"none"` | Self-padding: `none` (default; flush tables and lists), `sm` 12px, `md` 16px, `lg` 24px. Use instead of a `p-*` class. |
| `variant` | `"default" \| "interactive"` | `"default"` | Surface interaction treatment; use interactive when the card contains or opens a link or button. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Anatomy

Header (title, description, action), content and footer. The parts own the padding: 24px outer edge, 16px between header and body — don't add `py-*` to the Card. Space content siblings with flex/grid gaps, then container padding; cards have no outer margins.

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

### Interactive

Hover strengthens the border; put the link or button inside.

Usage fragment · Supply the application values shown below.

```tsx
<Card variant="interactive">
  <CardHeader className="pb-6">…</CardHeader>
</Card>
```

### Padding

`padding` (`sm` 12px, `md` 16px, `lg` 24px) pads a Card whose children are raw content, instead of a `p-*` class. Default `none` keeps tables and lists flush; don't combine with the Card parts, which own their padding.

Usage fragment · Supply the application values shown below.

```tsx
<Card padding="md">
  <span className="text-body text-foreground-secondary">Raw content padded by the Card.</span>
</Card>
```

### Settings section

Header, form body and a footer action row. Footer actions sit 24px below the body and 24px above the card edge; with `border-t` the footer gets 24px above the actions too.

Usage fragment · Supply the application values shown below.

```tsx
<Card>
  <CardHeader>
    <CardTitle>Defaults</CardTitle>
    <CardDescription>Applied to new projects.</CardDescription>
  </CardHeader>
  <CardContent className="flex flex-col gap-4">
    <TextField label="Default hourly rate (€)" defaultValue="95" />
    <TextField label="Proposal validity (days)" defaultValue="30" />
  </CardContent>
  <CardFooter>
    <Button variant="ghost">Cancel</Button>
    <Button>Save changes</Button>
  </CardFooter>
</Card>
```

### Content only

CardContent has no top padding by design (header owns the top edge). Without CardHeader, add `pt-6` on the first CardContent — or prefer CardHeader + CardTitle for titled sections.

Usage fragment · Supply the application values shown below.

```tsx
<Card>
  <CardContent className="pt-6">…</CardContent>
</Card>
```

### Project summary

Put one action in the header when the whole card stands for a single record.

Usage fragment · Supply the application values shown below.

```tsx
<Card>
  <CardHeader>
    <CardTitle>Client portal</CardTitle>
    <CardAction>
      <Button variant="ghost" size="sm">Edit</Button>
    </CardAction>
  </CardHeader>
  <CardContent>The design is approved and the build starts on Monday.</CardContent>
</Card>
```

### Stored brand preview

Only the preview banner uses the stored business fill and contrasting text. Ordinary panels retain semantic surfaces.

Usage fragment · Supply the application values shown below.

```tsx
<Card accent={{ color: moduleColor, width: 3 }}>
  <CardHeader colors={{ background: brandFill, foreground: contrastingText }}>
    <CardTitle>Proposal</CardTitle>
  </CardHeader>
  <CardContent>Proposal details</CardContent>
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
    "variant": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "default",
            "interactive"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "Surface interaction treatment; use interactive when the card contains or opens a link or button.",
      "default": "default"
    },
    "padding": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "none",
            "sm",
            "md",
            "lg"
          ]
        },
        {
          "type": "null"
        }
      ],
      "description": "Self-padding: `none` (default; flush tables and lists), `sm` 12px, `md` 16px, `lg` 24px. Use instead of a `p-*` class.",
      "default": "none"
    },
    "colors": {
      "type": "object",
      "properties": {
        "background": {
          "type": "string"
        },
        "foreground": {
          "type": "string"
        }
      },
      "required": [
        "background",
        "foreground"
      ],
      "additionalProperties": false,
      "description": "Stored business-brand preview fill and contrasting text; ordinary surfaces use theme tokens."
    },
    "accent": {
      "type": "object",
      "properties": {
        "color": {
          "type": "string"
        },
        "width": {
          "type": "number",
          "enum": [
            2,
            3
          ]
        }
      },
      "required": [
        "color"
      ],
      "additionalProperties": false,
      "description": "Stored entity-identification edge. Width 2 or 3 uses the existing border scale."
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

- `card/interactive` — Hover strengthens the border; put the link or button inside.
- `card/settings-section` — Header, form body and a footer action row. Footer actions sit 24px below the body and 24px above the card edge; with `border-t` the footer gets 24px above the actions too.
- `card/content-only` — CardContent has no top padding by design (header owns the top edge). Without CardHeader, add `pt-6` on the first CardContent — or prefer CardHeader + CardTitle for titled sections.
- `card/project-summary` — Put one action in the header when the whole card stands for a single record.
- `card/stored-brand-preview` — Only the preview banner uses the stored business fill and contrasting text. Ordinary panels retain semantic surfaces.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
