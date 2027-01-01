# ConversationRow

> Inbox row for a ListView: who, when, about what, and the reply that waits.

- Status: **beta**
- Category: Data display
- Import: `import { ConversationRow } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/conversation-row

One conversation, ticket or email in a `ListView`: who, when, about what, and what happens next. The list
gives it arrow keys and selection. With a mouse, `actions` take the place of the time and labels while the
row is hovered or focused from the keyboard; the row keeps its height and the amount stays.

Use `ListRow` for tasks and records with properties, and `ListRowButton` outside a list.

## When to use

- Lists of conversations, tickets or emails.

## When not to use

- Tasks and records with properties: use ListRow.

## Keyboard

- ↑ / ↓ move between rows, Enter or Space selects, → reaches the row's actions.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` (required) | `ReactNode` |  | Who or what it is about. |
| `actions` | `ReactNode` |  | One or two `quiet` `icon-sm` buttons, or one menu. Always visible on touch. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `density` | `"default" \| "comfortable"` | `"default"` | `comfortable` gives the preview a second line. |
| `isUnread` | `boolean` | `false` | Bold title and full-strength preview, and "Unread" for screen readers. |
| `isWaiting` | `boolean` | `false` | Bold title, and "Waiting for a reply" for screen readers. |
| `labels` | `ReactNode` |  | Small badges at the end of the second line, at most 60% of it; longer ones truncate. |
| `leading` | `ReactNode` |  | A 40px avatar (`size="xl"`). Give it to every row or to none. |
| `notice` | `ConversationRowNotice` |  | Last line, for what must stay in view with its button: "Sending" with Undo, or "Price needed". Under `reply`, or alone. |
| `owner` | `ReactNode` |  | A 20px avatar (`size="sm"`) at the end of the last line. |
| `preview` | `ReactNode` |  | Subject or last message. Without it the row says "No subject". |
| `reply` | `ConversationRowReply` |  | Third line: a prepared answer or your last message. |
| `time` | `ReactNode` |  | When it last changed, short: "10:32". |
| `allowsArrowNavigation` | `boolean` |  | Whether the row should support arrow key navigation even when the containing collection uses tab keyboard navigation. Allows users to navigate between rows with arrow keys while focus is on an interactive child element within the row. |
| `download` | `boolean \| string` |  | Causes the browser to download the linked URL. A string may be provided to suggest a file name. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#download). |
| `focusMode` | `"child" \| "row"` |  | Whether the row or its first focusable child element should be focused when navigating to the row. Defaults to 'row'. |
| `href` | `string` |  | A URL to link to. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#href). |
| `hrefLang` | `string` |  | Hints at the human language of the linked URL. See[MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#hreflang). |
| `isDisabled` | `boolean` |  | Whether the item is disabled. |
| `onAction` | `(() => void)` |  | Handler that is called when a user performs an action on the item. The exact user event depends on the collection's `selectionBehavior` prop and the interaction modality. |
| `onPress` | `((e: PressEvent) => void)` |  | Handler that is called when the press is released over the target. |
| `ping` | `string` |  | A space-separated list of URLs to ping when the link is followed. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#ping). |
| `referrerPolicy` | `HTMLAttributeReferrerPolicy` |  | How much of the referrer to send when following the link. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#referrerpolicy). |
| `rel` | `string` |  | The relationship between the linked resource and the current page. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel). |
| `render` | `DOMRenderFunction<"div", GridListItemRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `routerOptions` | `undefined` |  | Options for the configured client side router. |
| `target` | `HTMLAttributeAnchorTarget` |  | The target window for the link. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#target). |
| `textValue` | `string` |  | A string representation of the item's contents, used for features like typeahead. |
| `value` | `object` |  | The object value that this item represents. When using dynamic collections, this is set automatically. |

## Sample

Short and complete, with made-up data.

```tsx
import { ConversationRow, ListView, Avatar } from "@revido/kit";

export function Example() {
  return (
    <ListView aria-label="Inbox">
      <ConversationRow id="alex" title="Alex" preview="Can we meet on Monday?" time="10:24" leading={<Avatar name="Alex" />} isUnread />
    </ListView>
  );
}
```

## Examples

### Inbox

Unread, prepared and answered conversations. Point at a row, or select it, to see its actions.

Usage fragment · Supply the application values shown below.

```tsx
<ListView aria-label="Conversations" items={conversations} selectedKeys={[openId]} onSelectionChange={open} disallowEmptySelection>
  {(item) => (
    <ConversationRow
      id={item.id}
      leading={<Avatar size="xl" name={item.name} src={item.photo} />}
      title={item.name}
      time={item.time}
      preview={item.lastMessage}
      labels={item.isUrgent ? <Badge size="sm" tone="warning">Workshop</Badge> : undefined}
      reply={item.draft ? { icon: <PencilLine />, text: item.draft, value: item.amount } : undefined}
      owner={<Avatar size="sm" name={item.owner} />}
      notice={item.isSending ? { text: "Sending…", action: <Button variant="outline" size="sm" onPress={() => undo(item.id)}>Undo</Button> } : undefined}
      actions={<Button variant="quiet" size="icon-sm" aria-label="Archive" onPress={() => archive(item.id)}><Archive /></Button>}
      isUnread={item.isUnread}
    />
  )}
</ListView>
```

### Two preview lines

`comfortable` shows more of the message where the list has room.

Usage fragment · Supply the application values shown below.

```tsx
<ConversationRow id={ticket.id} density="comfortable" title={ticket.name} time={ticket.time} preview={ticket.message} isWaiting />
```

## Tokens

- `--background-selected` — Selected rows and items. Accent-tinted, translucent. (oklch(0.548 0.205 269.41 / 12%) / dark oklch(0.548 0.205 269.41 / 22%))
- `--radius-card` — Cards and panels. (0.75rem)

## Related

- [ListView](https://kit.revido.co/components/list-view.md)
- [ThreadHeader](https://kit.revido.co/components/thread-header.md)
- [Avatar](https://kit.revido.co/components/avatar.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `title`, `preview`, `time`, `leading`, `labels`, `owner`, `actions`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "title": {
      "x-kit": "node",
      "description": "Who or what it is about."
    },
    "preview": {
      "x-kit": "node",
      "description": "Subject or last message. Without it the row says \"No subject\"."
    },
    "time": {
      "x-kit": "node",
      "description": "When it last changed, short: \"10:32\"."
    },
    "leading": {
      "x-kit": "node",
      "description": "A 40px avatar (`size=\"xl\"`). Give it to every row or to none."
    },
    "reply": {
      "type": "object",
      "properties": {
        "icon": {
          "x-kit": "node",
          "description": "Small icon before the text."
        },
        "text": {
          "x-kit": "node",
          "description": "One line; it truncates."
        },
        "value": {
          "x-kit": "node",
          "description": "An amount at the end; it is never cut."
        }
      },
      "required": [
        "text"
      ],
      "additionalProperties": false,
      "description": "Third line: a prepared answer or your last message."
    },
    "notice": {
      "type": "object",
      "properties": {
        "icon": {
          "x-kit": "node",
          "description": "Small icon before the text."
        },
        "text": {
          "x-kit": "node",
          "description": "One line; it truncates."
        },
        "action": {
          "x-kit": "node",
          "description": "One small button, such as Undo. It is always visible."
        },
        "tone": {
          "type": "string",
          "enum": [
            "neutral",
            "warning",
            "danger"
          ],
          "description": "Color of the icon and text."
        }
      },
      "required": [
        "text"
      ],
      "additionalProperties": false,
      "description": "Last line, for what must stay in view with its button: \"Sending\" with Undo, or \"Price needed\". Under `reply`, or alone."
    },
    "labels": {
      "x-kit": "node",
      "description": "Small badges at the end of the second line, at most 60% of it; longer ones truncate."
    },
    "owner": {
      "x-kit": "node",
      "description": "A 20px avatar (`size=\"sm\"`) at the end of the last line."
    },
    "actions": {
      "x-kit": "node",
      "description": "One or two `quiet` `icon-sm` buttons, or one menu. Always visible on touch."
    },
    "isUnread": {
      "type": "boolean",
      "description": "Bold title and full-strength preview, and \"Unread\" for screen readers.",
      "default": false
    },
    "isWaiting": {
      "type": "boolean",
      "description": "Bold title, and \"Waiting for a reply\" for screen readers.",
      "default": false
    },
    "density": {
      "type": "string",
      "enum": [
        "default",
        "comfortable"
      ],
      "description": "`comfortable` gives the preview a second line.",
      "default": "default"
    },
    "href": {
      "type": "string"
    },
    "target": {
      "type": "string"
    },
    "rel": {
      "type": "string"
    },
    "id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        }
      ]
    },
    "value": {
      "x-kit-unsupported": "object is not a supported JSON type."
    },
    "isDisabled": {
      "type": "boolean"
    }
  },
  "additionalProperties": false,
  "required": [
    "title"
  ]
}
```

## Candidates

- `conversation-row/sample` — A short, complete ConversationRow.
- `conversation-row/two-preview-lines` — `comfortable` shows more of the message where the list has room.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `value` — object is not a supported JSON type.
