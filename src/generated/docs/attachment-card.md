# AttachmentCard

> A sent file card with a type and size, or a thumbnail when an image preview is available.

- Status: **beta**
- Category: Data display
- Import: `import { AttachmentCard } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/attachment-card

A sent file card or image thumbnail. Use below message text; draft uploads use AttachmentChip.

## When to use

- Show a sent file below message text.
- Show an image thumbnail when a preview URL is available.

## When not to use

- Draft uploads that need progress, retry or remove controls — use AttachmentChip.
- A full file inspector with rich document contents.

## Keyboard

- Tab — focus a card or thumbnail.
- Enter — open a linked file in a new tab.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `item` (required) | `AttachmentItem` |  | Sent file represented by this card or thumbnail. |
| `onOpen` | `((item: AttachmentItem) => void)` |  | Open this file in an application-owned preview. |
| `openLabel` | `string` | `` `Open ${item.name}` `` | Accessible action name. Pass a translation for non-English UIs. |
| `typeLabel` | `string` | `derived from the MIME type and extension` | File kind shown alongside the size. Pass a translation for non-English UIs. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### PDF link

A type tile, middle-truncated name, and size form one accessible download link.

Usage fragment · Supply the application values shown below.

```tsx
<AttachmentCard item={{ id: "report", name: "quarterly-financial-report.pdf", type: "application/pdf", size: 12288, href: "/report.pdf" }} />
```

### Markdown file

The card keeps the extension visible and reads the file kind before its size.

Usage fragment · Supply the application values shown below.

```tsx
<AttachmentCard item={{ id: "notes", name: "meeting-notes.md", type: "text/markdown", size: 100, href: "/notes.md" }} />
```

### Image thumbnail

An image preview URL shows a named thumbnail instead of a file card.

Usage fragment · Supply the application values shown below.

```tsx
<AttachmentCard item={{ id: "image", name: "sketch.svg", type: "image/svg+xml", size: 2048, previewUrl: file.previewUrl }} />
```

### Opening card

A preview callback turns the whole card into a named button.

Usage fragment · Supply the application values shown below.

```tsx
<AttachmentCard item={file} onOpen={setPreviewItem} />
```

### Unlinked file

A sent file without a URL remains focusable text.

Usage fragment · Supply the application values shown below.

```tsx
<AttachmentCard item={{ id: "draft", name: "summary.csv", type: "text/csv", size: 340 }} />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--muted` — Role: quiet inset fill tier, visible on raised cards. Muted neutral fill for chips, tracks and placeholders. Dark: one step above cards, so it shows on them. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.66 0.0073 75))
- `--radius-card` — Cards and panels. (0.5rem)
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)

## Related

- [AttachmentChip](https://kit.revido.co/components/attachment-chip.md)
- [AttachmentList](https://kit.revido.co/components/attachment-list.md)
- [Message](https://kit.revido.co/components/message.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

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
      "description": "Sent file represented by this card or thumbnail."
    },
    "typeLabel": {
      "type": "string",
      "description": "File kind shown alongside the size. Pass a translation for non-English UIs."
    },
    "openLabel": {
      "type": "string",
      "description": "Accessible action name. Pass a translation for non-English UIs."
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

- `attachment-card/pdf-link` — A type tile, middle-truncated name, and size form one accessible download link.
- `attachment-card/markdown-file` — The card keeps the extension visible and reads the file kind before its size.
- `attachment-card/unlinked-file` — A sent file without a URL remains focusable text.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onOpen` — Event handlers are not settable props; use component events/actions with an app binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
