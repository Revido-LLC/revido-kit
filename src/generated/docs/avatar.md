# Avatar

> Picture of a person (circle) or company (rounded square) with an initials fallback.

- Status: **stable**
- Category: Data display
- Import: `import { Avatar, AvatarImage, AvatarFallback, AvatarGroup } from "@revido-llc/kit";`
- Live docs: /design/components/avatar

A person's or company's picture with an initials fallback on a neutral
tint. People are circles, companies rounded squares (`shape="company"`).

Simple form: `<Avatar name="Ada Lovelace" src={url} size="md" />`.
Compound form (shadcn-compatible): `<Avatar><AvatarImage src alt />
<AvatarFallback>AL</AvatarFallback></Avatar>`. Stack several with
AvatarGroup. Not for icons or logos without a fallback — use an icon.

## When to use

- Assignees, authors, attendees and owners — `shape="person"`.
- Clients and organisations — `shape="company"`.
- Several people at once — AvatarGroup with `max`.

## When not to use

- Generic icons or status — use an icon or StatusIcon.
- Large profile pictures in a hero — use an image.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `string` |  | Person or company name: initials fallback, image alt and accessible name. |
| `shape` | `AvatarShape` |  | `person` (circle, default) or `company` (rounded square). |
| `size` | `AvatarSize` |  | 16 · 20 · 24 · 32 · 40 px. Default `lg` (32px, the old shadcn size) or the AvatarGroup's size. |
| `src` | `string` |  | Image URL. With `src`/`name` and no children, the Avatar renders image + initials itself. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  |  |

## Examples

### Sizes and shapes

16 · 20 · 24 · 32 · 40 px. People are circles; companies rounded squares.

```tsx
<Avatar name="Ada Lovelace" size="md" />
<Avatar name="Acme Corp" shape="company" size="lg" />
```

### Image with fallback

Initials show while the image loads and when it fails.

```tsx
<Avatar name={user.name} src={user.avatarUrl} />
// shadcn-compatible compound form:
<Avatar><AvatarImage src={url} alt={name} /><AvatarFallback>GH</AvatarFallback></Avatar>
```

### Group

Overlapping stack with a +N chip past `max`.

```tsx
<AvatarGroup max={4} size="md">
  {assignees.map((a) => <Avatar key={a.id} name={a.name} src={a.avatarUrl} />)}
</AvatarGroup>
```

## Tokens

- `--background-active` — Pressed / current-page state layer (e.g. active sidebar item). (oklch(0.13 0.0044 75 / 8%) / dark oklch(1 0 75 / 10%))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--radius-pill` — Buttons, chips, badges and segmented tabs (always pills). (9999px)
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--background` — Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))

## Related

- [Badge](/design/components/badge.md)
