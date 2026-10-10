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
CardFooter. The Card itself has no padding — the parts own their `px-6`;
add vertical padding (`py-6`, `gap-6`) where the layout needs it.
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

Header (title, description, action), content and footer. Parts own horizontal padding.

```tsx
<Card className="w-96 gap-4 py-5">
  <CardHeader>
    <CardTitle>Open proposals</CardTitle>
    <CardDescription>Sent in the last 30 days</CardDescription>
    <CardAction>
      <Button variant="ghost" size="icon-sm" aria-label="More">
        <MoreHorizontal />
      </Button>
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
<Card variant="interactive">…</Card>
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
