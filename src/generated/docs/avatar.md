# Avatar

> Picture of a person (circle) or company (rounded square) with an initials fallback, and an optional badge.

- Status: **stable**
- Category: Data display
- Import: `import { Avatar, AvatarImage, AvatarFallback, AvatarGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/avatar

A person's or company's picture with an initials fallback on an opaque neutral
tint or a color picked from the name. People are circles, companies rounded
squares (`shape="company"`).

Simple form: `<Avatar name="Ada Lovelace" src={url} size="md" />`.
Compound form (shadcn-compatible): `<Avatar><AvatarImage src alt />
<AvatarFallback>AL</AvatarFallback></Avatar>`. Stack several with
AvatarGroup. `badge` cuts its own gap out of the picture, so it fits any
background. Not for icons or logos without a fallback — use an icon.

## When to use

- Assignees, authors, attendees and owners — `shape="person"`.
- Clients and organisations — `shape="company"`.
- Several people at once — AvatarGroup with `max`.

## When not to use

- Generic icons or status — use an icon or StatusIcon.
- Large profile pictures in a hero — use an image.

## Keyboard

- The avatar has no focus stop or keyboard action; its accessible name is read in document order.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `badge` | `ReactNode` |  | Small mark at the bottom end corner. Not shown in an AvatarGroup. |
| `badgeLabel` | `string` |  | What the badge says; without it the badge is decorative. |
| `color` | `AvatarColor` |  | Color of the initials; `auto` is always the same for a name. Default: the theme's `avatar.color`. |
| `isDecorative` | `boolean` | `false` | The name stands beside it, so a screen reader skips the picture. A `badgeLabel` is still read. |
| `name` | `string` |  | Person or company: the initials and the accessible name. A name without letters, such as a phone number, shows an icon. |
| `shape` | `AvatarShape` |  | `person` (circle, default) or `company` (rounded square). |
| `size` | `AvatarSize` |  | 16 · 20 · 24 · 32 · 40 · 64 px. Default `lg` or the group's size. |
| `src` | `string` |  | Image URL. The initials show without it. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### Sizes and shapes

People are circles, companies rounded squares.

Usage fragment · Supply the application values shown below.

```tsx
<Avatar name="Ada Lovelace" size="md" />
<Avatar name="Acme Corp" shape="company" size="lg" />
```

### Image with fallback

Initials show while the image loads and when it fails; an icon when there are no letters.

Usage fragment · Supply the application values shown below.

```tsx
<Avatar name={user.name} src={user.avatarUrl} />
// Beside the visible name, so a screen reader does not say it twice:
<Avatar name={user.name} src={user.avatarUrl} isDecorative />
// shadcn-compatible compound form:
<Avatar><AvatarImage src={url} alt={name} /><AvatarFallback>GH</AvatarFallback></Avatar>
```

### Badge

A mark in a gap cut out of the picture, so it fits any background. A colored disc gives an icon its own fill.

Usage fragment · Supply the application values shown below.

```tsx
<Avatar name={contact.name} size="xl" badge={<EmailLogo />} badgeLabel="Email" />
```

### Colored initials

`auto` always gives a name the same color. Set it for a whole app with the theme's `avatar.color`.

Usage fragment · Supply the application values shown below.

```tsx
<Avatar name={person.name} color="auto" />
<Avatar name="Support" color="blue" />
```

### Group

Overlapping stack with a +N chip past `max`.

Usage fragment · Supply the application values shown below.

```tsx
<AvatarGroup max={4} size="md">
  {assignees.map((a) => <Avatar key={a.id} name={a.name} src={a.avatarUrl} />)}
</AvatarGroup>
```

### Small project team

A team small enough to show everyone.

Usage fragment · Supply the application values shown below.

```tsx
<AvatarGroup>
  <Avatar name="Priya Nair" />
  <Avatar name="Marco Silva" />
  <Avatar name="Lena Fischer" />
</AvatarGroup>
```

### Initials without a photo

Compose the parts to choose the initials yourself.

Usage fragment · Supply the application values shown below.

```tsx
<Avatar>
  <AvatarImage alt="Priya Nair" />
  <AvatarFallback>PN</AvatarFallback>
</Avatar>
```

## Tokens

- `--secondary` — Role: neutral control fill tier, visible on popovers and dialogs. Secondary (neutral) control fill. Dark: one step above popovers, so it still shows in dialogs, sheets and menus. (oklch(0.95 0.0029 75) / dark oklch(0.31 0.007 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--radius-pill` — Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. (9999px)
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--avatar-tint` — Share of the color picked from the name in initials that follow the theme: 0% is neutral gray. Theme: avatar.color. (0%)
- `--avatar-blue` — Start (top left) of the blue gradient behind initials. (oklch(0.945 0.0273 250) / dark oklch(0.4 0.07 250))

## Related

- [Badge](https://kit.revido.co/components/badge.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `badge`, `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "size": {
      "type": "string",
      "enum": [
        "xs",
        "sm",
        "md",
        "lg",
        "xl",
        "2xl"
      ],
      "description": "16 · 20 · 24 · 32 · 40 · 64 px. Default `lg` or the group's size."
    },
    "shape": {
      "type": "string",
      "enum": [
        "person",
        "company"
      ],
      "description": "`person` (circle, default) or `company` (rounded square)."
    },
    "src": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "description": "Image URL. The initials show without it."
    },
    "name": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "description": "Person or company: the initials and the accessible name. A name without letters, such as a phone number, shows an icon."
    },
    "isDecorative": {
      "type": "boolean",
      "description": "The name stands beside it, so a screen reader skips the picture. A `badgeLabel` is still read.",
      "default": false
    },
    "color": {
      "type": "string",
      "enum": [
        "neutral",
        "auto",
        "amber",
        "blue",
        "cyan",
        "green",
        "lime",
        "pink",
        "red",
        "violet"
      ],
      "description": "Color of the initials; `auto` is always the same for a name. Default: the theme's `avatar.color`."
    },
    "badge": {
      "x-kit": "node",
      "description": "Small mark at the bottom end corner. Not shown in an AvatarGroup."
    },
    "badgeLabel": {
      "type": "string",
      "description": "What the badge says; without it the badge is decorative."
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
  "x-kit-aria": true
}
```

## Candidates

- `avatar/sizes-and-shapes#md` — People are circles, companies rounded squares.
- `avatar/sizes-and-shapes#lg` — People are circles, companies rounded squares.
- `avatar/colored-initials#support` — `auto` always gives a name the same color. Set it for a whole app with the theme's `avatar.color`.
- `avatar/small-project-team` — A team small enough to show everyone.
- `avatar/initials-without-a-photo` — Compose the parts to choose the initials yourself.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
