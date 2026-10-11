# Card

> Surface that groups related content: 8px radius, border, soft shadow in light mode.

- Status: **stable**
- Category: Layout
- Import: `import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from "@revido-llc/kit";`
- Live docs: /design/components/card

A surface that groups related content: 8px radius, card background, 1px
border, soft shadow in light mode. `variant="interactive"` adds a hover
border for cards that open something (wrap or contain the link/button).

Compose with CardHeader/CardTitle/CardDescription/CardAction/CardContent/
CardFooter. The Card itself has no padding, so raw children (tables, lists,
`p-4` tiles) sit flush. The parts own the rhythm — 24px (`p-6`) outer edge,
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

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `"default" \| "interactive"` | `"default"` |  |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  |  |

## Examples

### Anatomy

Header (title, description, action), content and footer. The parts own the padding: 24px outer edge, 16px between header and body — don't add `py-*` to the Card.

```tsx
<Card className="w-96">
  <CardHeader>
    <CardTitle>Open proposals</CardTitle>
    <CardDescription>Sent in the last 30 days</CardDescription>
    <CardAction>
      <MenuTrigger>
        <Button variant="ghost" size="icon-sm" aria-label="More">
          <MoreHorizontal />
        </Button>
        <Menu placement="bottom end" aria-label="Proposal actions">
          <MenuItem id="edit" icon={<Pencil />}>Edit</MenuItem>
          <MenuItem id="duplicate" icon={<Copy />}>Duplicate</MenuItem>
          <MenuSeparator />
          <MenuItem id="delete" icon={<Trash2 />} tone="destructive">Delete</MenuItem>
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

```tsx
<Card variant="interactive">
  <CardHeader className="pb-6">…</CardHeader>
</Card>
```

### Settings section

Header, form body and a footer action row. Footer actions sit 24px below the body and 24px above the card edge; with `border-t` the footer gets 24px above the actions too.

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

## Tokens

- `--card` — shadcn alias of background-raised for Card. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--card-foreground` — Text on cards. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--border` — Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--border-strong` — Emphasised borders: hovered inputs, split views. (oklch(0.13 0.0044 75 / 15%) / dark oklch(1 0 75 / 14%))
- `--shadow-card` — Card elevation. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark none)
- `--radius-card` — Cards and panels. (0.5rem)

## Related

- [Separator](/design/components/separator.md)
- [Skeleton](/design/components/skeleton.md)
