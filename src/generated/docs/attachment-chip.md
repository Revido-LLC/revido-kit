# AttachmentChip

> Compact draft chips and sent file cards with type and size.

- Status: **beta**
- Category: Data display
- Import: `import { AttachmentChip, AttachmentList } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/attachment-chip

Compact file summary for drafts and sent messages. Use it for one file in
an AttachmentList; use a larger file preview when the content itself matters.

## When to use

- Show queued files beside a draft or cards below a sent message.
- Offer retry and remove actions for queued files.

## When not to use

- Use a full preview when inspecting the file contents.
- Use a link alone when file metadata is unnecessary.

## Keyboard

- Tab — focus the file link or available actions.
- Enter or Space — activate a focused action.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `item` (required) | `AttachmentItem` |  | File represented by this chip. |
| `onOpen` | `((item: AttachmentItem) => void)` |  | Open the file in an application-owned preview. |
| `onRemove` | `(() => void)` |  | Remove this draft file. Omit for read-only messages. |
| `onRetry` | `(() => void)` |  | Retry this failed upload. |
| `openLabel` | `string` | `` `Open ${item.name}` `` | Accessible open name. Pass a translation for non-English UIs. |
| `removeButtonClassName` | `string` |  | Extra classes for the remove control; the shared compact chip remove button is always applied. |
| `removeLabel` | `string` | `` `Remove ${item.name}` `` | Accessible remove name. Pass a translation for non-English UIs. |
| `retryLabel` | `string` | `` `Retry ${item.name}` `` | Accessible retry name. Pass a translation for non-English UIs. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Ready draft

A queued document with a remove action.

Usage fragment · Supply the application values shown below.

```tsx
<AttachmentChip item={file} onRemove={() => removeFile(file.id)} />
```

### Uploading

A spinner and progress value identify the active upload.

Usage fragment · Supply the application values shown below.

```tsx
<AttachmentChip item={{ ...file, status: "uploading", progress: 48 }} onRemove={cancelUpload} />
```

### Failed upload

An error description accompanies retry and remove actions.

Usage fragment · Supply the application values shown below.

```tsx
<AttachmentChip item={{ ...file, status: "error", error: uploadError }} onRetry={retryUpload} onRemove={removeFile} />
```

### Sent file cards

Read-only cards show file kinds and sizes below a sent message.

Usage fragment · Supply the application values shown below.

```tsx
<AttachmentList variant="card" items={message.attachments} />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `danger`
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [AttachmentList](https://kit.revido.co/components/attachment-list.md)
- [EditorComposer](https://kit.revido.co/components/editor-composer.md)
- [Message](https://kit.revido.co/components/message.md)
- [Button](https://kit.revido.co/components/button.md)
- [Tooltip](https://kit.revido.co/components/tooltip.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "item": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "description": "Stable identity for list actions."
        },
        "name": {
          "type": "string",
          "description": "File name shown in the chip."
        },
        "type": {
          "type": "string",
          "description": "MIME type, used for the icon and the accessible description."
        },
        "size": {
          "type": "number",
          "description": "Bytes."
        },
        "status": {
          "type": "string",
          "enum": [
            "uploading",
            "ready",
            "error"
          ],
          "description": "`uploading` shows progress; `error` shows `error` text and a retry if `onRetry` is given."
        },
        "progress": {
          "type": "number",
          "description": "0–100 while uploading."
        },
        "error": {
          "type": "string",
          "description": "Explanation of an upload failure."
        },
        "href": {
          "type": "string",
          "description": "Optional link to open or download the file (sent messages)."
        },
        "previewUrl": {
          "type": "string",
          "description": "Optional image preview URL for a sent card or composer chip."
        }
      },
      "required": [
        "id",
        "name",
        "type",
        "size"
      ],
      "additionalProperties": false,
      "description": "File represented by this chip."
    },
    "openLabel": {
      "type": "string",
      "description": "Accessible open name. Pass a translation for non-English UIs."
    },
    "removeLabel": {
      "type": "string",
      "description": "Accessible remove name. Pass a translation for non-English UIs."
    },
    "removeButtonClassName": {
      "type": "string",
      "description": "Extra classes for the remove control; the shared compact chip remove button is always applied."
    },
    "retryLabel": {
      "type": "string",
      "description": "Accessible retry name. Pass a translation for non-English UIs."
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
  "x-kit-aria": true,
  "required": [
    "item"
  ]
}
```

### Events

```json
[
  {
    "name": "onRemove",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onRetry",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onOpen",
    "payload": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "description": "Stable identity for list actions."
        },
        "name": {
          "type": "string",
          "description": "File name shown in the chip."
        },
        "type": {
          "type": "string",
          "description": "MIME type, used for the icon and the accessible description."
        },
        "size": {
          "type": "number",
          "description": "Bytes."
        },
        "status": {
          "type": "string",
          "enum": [
            "uploading",
            "ready",
            "error"
          ],
          "description": "`uploading` shows progress; `error` shows `error` text and a retry if `onRetry` is given."
        },
        "progress": {
          "type": "number",
          "description": "0–100 while uploading."
        },
        "error": {
          "type": "string",
          "description": "Explanation of an upload failure."
        },
        "href": {
          "type": "string",
          "description": "Optional link to open or download the file (sent messages)."
        },
        "previewUrl": {
          "type": "string",
          "description": "Optional image preview URL for a sent card or composer chip."
        }
      },
      "required": [
        "id",
        "name",
        "type",
        "size"
      ],
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `attachment-chip/ready-draft` — A queued document with a remove action. (documented: Prop item is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onRemove` — Event handlers are not settable props; use component events/actions with an app binding.
- `onRetry` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
