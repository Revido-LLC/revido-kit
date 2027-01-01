# ThreadHeader

> The top of a conversation or record pane: who it is, one quiet line, and its actions.

- Status: **beta**
- Category: Layout
- Import: `import { ThreadHeader } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/thread-header

The top of a conversation or record pane: who it is, one line about it, and what you can do with it.
It names a pane, not the page: a `PageHeader` puts its title and actions in the app's `PageBar`.

## When to use

- Above a thread, email or record beside a list.

## When not to use

- The page itself: use PageHeader.

## Keyboard

- Tab moves through back and the actions.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `ReactNode` |  | Person, company or record. One line; it truncates. |
| `actions` | `ReactNode` |  | Controls at the end: an owner picker and one more-menu. Without room for them they take a second row. |
| `backLabel` | `string` | `"Back"` | Name of the back button. |
| `backUntil` | `"md" \| "lg"` |  | Hide the back button from this width, where the list stands beside the thread. |
| `description` | `ReactNode` |  | One quiet line, such as an address and a channel. |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | Heading level of the title. |
| `labels` | `ReactNode` |  | Small badges after the title. One that does not fit beside the whole title is hidden. |
| `leading` | `ReactNode` |  | An avatar, shown at 36px. |
| `onBack` | `(() => void)` |  | Shows a back button at the start, for screens where the list is hidden. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { ThreadHeader, Avatar, Button } from "@revido/kit";

export function Example() {
  return (
    <ThreadHeader title="Alex" description="Last seen today" leading={<Avatar name="Alex" />} actions={<Button size="sm">Assign</Button>} />
  );
}
```

## Examples

### Owner and more

An owner picker and one menu keep the header calm; everything else goes in the menu.

Usage fragment · Supply the application values shown below.

```tsx
<ThreadHeader
  leading={<Avatar size="xl" name={person.name} src={person.photo} />}
  title={person.name}
  labels={<Badge size="sm" tone="warning">Workshop</Badge>}
  description={person.email}
  actions={<><OwnerPicker value={ownerId} onChange={setOwner} /><MoreMenu /></>}
/>
```

### Back on a phone

Where the thread covers the list, `onBack` returns to it. `backUntil` hides the button once both fit.

Usage fragment · Supply the application values shown below.

```tsx
<ThreadHeader title={thread.name} description={thread.subject} onBack={closeThread} backLabel="Back to conversations" backUntil="md" />
```

## Tokens

- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))

## Related

- [ConversationRow](https://kit.revido.co/components/conversation-row.md)
- [Conversation](https://kit.revido.co/components/conversation.md)
- [PageHeader](https://kit.revido.co/components/page-header.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `description`, `leading`, `labels`, `actions`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "title": {
      "x-kit": "node",
      "description": "Person, company or record. One line; it truncates."
    },
    "description": {
      "x-kit": "node",
      "description": "One quiet line, such as an address and a channel."
    },
    "leading": {
      "x-kit": "node",
      "description": "An avatar, shown at 36px."
    },
    "labels": {
      "x-kit": "node",
      "description": "Small badges after the title. One that does not fit beside the whole title is hidden."
    },
    "actions": {
      "x-kit": "node",
      "description": "Controls at the end: an owner picker and one more-menu. Without room for them they take a second row."
    },
    "backLabel": {
      "type": "string",
      "description": "Name of the back button.",
      "default": "Back"
    },
    "backUntil": {
      "type": "string",
      "enum": [
        "md",
        "lg"
      ],
      "description": "Hide the back button from this width, where the list stands beside the thread."
    },
    "headingLevel": {
      "type": "number",
      "enum": [
        1,
        2,
        3,
        4,
        5,
        6
      ],
      "description": "Heading level of the title.",
      "default": 2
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

### Events

```json
[
  {
    "name": "onBack",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `thread-header/sample` — A short, complete ThreadHeader.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onBack` — Event handler; use component events/actions with an app binding.
