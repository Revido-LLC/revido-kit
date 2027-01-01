# PersonName

> A person or company with their picture and name, and a second line for a role or email.

- Status: **stable**
- Category: Data display
- Import: `import { PersonName } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/person-name

A person with their picture and name, for an assignee, an author or a client in a table, list or record. A long name
ends in "…". To choose a person use PropertySelect with `personOption`; for several people use AvatarGroup.

## When to use

- An assignee, author, owner or client in a table, list, card or record.
- Nobody yet: without a name it says "Unassigned".

## When not to use

- Choosing a person — use PropertySelect with personOption.
- Several people in one place — use AvatarGroup.
- Only the picture — use Avatar.

## Keyboard

- Adds no focus stop. Put it in a Link or ListRowButton when it opens something.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` (required) | `string \| null \| undefined` |  | The person's or company's name. Without one, `fallback` shows. |
| `color` | `AvatarColor` | `` the theme's `avatar.color` `` | Color of the initials. |
| `description` | `ReactNode` |  | Role, email or company, on a second line. |
| `fallback` | `ReactNode` | `"Unassigned"` | Shown when there is nobody. |
| `shape` | `AvatarShape` | `"person"` | `person` (round) or `company` (rounded square). |
| `size` | `"lg" \| "md" \| "sm"` | `"md"` | Size of the text and the picture: `sm` in a dense list, `lg` at the top of a record. |
| `src` | `string` |  | Picture; the initials show without it. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { PersonName } from "@revido/kit";

export function Example() {
  return (
    <PersonName name="Alex" description="Designer" />
  );
}
```

## Examples

### Sizes

The picture follows the text: one line, or two with a description.

Usage fragment · Supply the application values shown below.

```tsx
<PersonName name={task.assignee?.name} src={task.assignee?.avatarUrl} />
<PersonName name={user.name} src={user.avatarUrl} description={user.email} size="lg" />
<PersonName name={client.name} src={client.logoUrl} shape="company" />
```

### Nobody and long names

No name reads "Unassigned", or your own words. A long name ends in "…" and shows whole in its title.

Usage fragment · Supply the application values shown below.

```tsx
<PersonName name={task.assignee?.name} />
<PersonName name={project.owner?.name} fallback="No owner yet" />
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))

## Related

- [Avatar](https://kit.revido.co/components/avatar.md)
- [AvatarGroup](https://kit.revido.co/components/avatar-group.md)
- [PropertySelect](https://kit.revido.co/components/property-select.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `description`, `fallback`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "name": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "description": "The person's or company's name. Without one, `fallback` shows."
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
      "description": "Picture; the initials show without it."
    },
    "size": {
      "type": "string",
      "enum": [
        "lg",
        "md",
        "sm"
      ],
      "description": "Size of the text and the picture: `sm` in a dense list, `lg` at the top of a record.",
      "default": "md"
    },
    "shape": {
      "type": "string",
      "enum": [
        "person",
        "company"
      ],
      "description": "`person` (round) or `company` (rounded square).",
      "default": "person"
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
      "description": "Color of the initials."
    },
    "description": {
      "x-kit": "node",
      "description": "Role, email or company, on a second line."
    },
    "fallback": {
      "x-kit": "node",
      "description": "Shown when there is nobody.",
      "default": "Unassigned"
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
    "name"
  ]
}
```

## Candidates

- `person-name/sample` — A short, complete PersonName.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
