# Avatar

> Picture of a person (circle) or company (rounded square) with an initials fallback.

- Status: **stable**
- Category: Data display
- Import: `import { Avatar, AvatarImage, AvatarFallback, AvatarGroup } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/avatar

A person's or company's picture with an initials fallback on an opaque neutral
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

## Keyboard

- The avatar has no focus stop or keyboard action; its accessible name is read in document order.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `string` |  | Person or company name: initials fallback, image alt and accessible name. |
| `shape` | `AvatarShape` |  | `person` (circle, default) or `company` (rounded square). |
| `size` | `AvatarSize` |  | 16 · 20 · 24 · 32 · 40 px. Default `lg` (32px, the old shadcn size) or the AvatarGroup's size. |
| `src` | `string` |  | Image URL. With `src`/`name` and no children, the Avatar renders image + initials itself. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Sizes and shapes

16 · 20 · 24 · 32 · 40 px. People are circles; companies rounded squares.

Usage fragment · Supply the application values shown below.

```tsx
<Avatar name="Ada Lovelace" size="md" />
<Avatar name="Acme Corp" shape="company" size="lg" />
```

### Image with fallback

Initials show while the image loads and when it fails.

Usage fragment · Supply the application values shown below.

```tsx
<Avatar name={user.name} src={user.avatarUrl} />
// shadcn-compatible compound form:
<Avatar><AvatarImage src={url} alt={name} /><AvatarFallback>GH</AvatarFallback></Avatar>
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

List the avatars by hand when the team is small enough to show everyone.

Usage fragment · Supply the application values shown below.

```tsx
<AvatarGroup>
  <Avatar name="Priya Nair" />
  <Avatar name="Marco Silva" />
  <Avatar name="Lena Fischer" />
</AvatarGroup>
```

### Initials without a photo

Compose the image and fallback parts yourself when you need control over the initials.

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
- `--background` — Role: page surface tier. Main content surface (the inset panel). Default page background. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))

## Related

- [Badge](https://kit.revido.co/components/badge.md)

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
        "xs",
        "sm",
        "md",
        "lg",
        "xl"
      ],
      "description": "16 · 20 · 24 · 32 · 40 px. Default `lg` (32px, the old shadcn size) or the AvatarGroup's size."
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
      "description": "Image URL. With `src`/`name` and no children, the Avatar renders image + initials itself."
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
      "description": "Person or company name: initials fallback, image alt and accessible name."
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

- `avatar/sizes-and-shapes#md` — 16 · 20 · 24 · 32 · 40 px. People are circles; companies rounded squares.
- `avatar/sizes-and-shapes#lg` — 16 · 20 · 24 · 32 · 40 px. People are circles; companies rounded squares.
- `avatar/small-project-team` — List the avatars by hand when the team is small enough to show everyone.
- `avatar/initials-without-a-photo` — Compose the image and fallback parts yourself when you need control over the initials.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
