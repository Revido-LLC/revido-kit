# AttachmentList

> A wrapping row of draft chips or sent file cards.

- Status: **beta**
- Category: Data display
- Import: `import { AttachmentList } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/attachment-list

A wrapping row of draft chips or sent file cards. Use chips beneath a composer and cards below message text.

## When to use

- Use AttachmentList in AttachmentChip.

## When not to use

- Use AttachmentChip for the full pattern.

## Keyboard

- Tab — focus the file link or available actions.
- Enter or Space — activate a focused action.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` (required) | `readonly AttachmentItem[]` |  | Files in display order. An empty list renders nothing. |
| `aria-label` | `string` | `"Attachments"` | Accessible list name. |
| `maxVisible` | `number` |  | Maximum visible cards before the count chip. Chip lists show all items. |
| `moreLabel` | `((count: number) => string)` | `` (count) => `+${count} more` `` | Remaining-count chip. |
| `onOpen` | `((item: AttachmentItem) => void)` |  | Open any item in an application-owned preview. |
| `onRemove` | `((id: string) => void)` |  | Remove a draft file by ID. Omit for read-only messages. |
| `onRetry` | `((id: string) => void)` |  | Retry a failed upload by ID. |
| `openLabel` | `((item: AttachmentItem) => string)` | `` (item) => `Open ${item.name}` `` | Accessible open name for each item. |
| `typeLabel` | `((item: AttachmentItem) => string)` | `derived from the MIME type and extension` | File kind for cards. |
| `variant` | `"chip" \| "card"` | `"chip"` | Sent messages use cards; composer drafts keep compact chips. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Sample

Short and complete, with made-up data.

```tsx
import { AttachmentList } from "@revido/kit";

export function Example() {
  return (
    <AttachmentList
      items={[
        { id: "report", name: "report.pdf", type: "application/pdf", size: 248000 },
        { id: "notes", name: "notes.txt", type: "text/plain", size: 1200 },
      ]}
    />
  );
}
```

See [AttachmentChip](https://kit.revido.co/components/attachment-chip.md) for the complete composition.

## Examples

### Sent file cards

Shows AttachmentList in the AttachmentChip pattern. Use it when composing that part of AttachmentChip.

Usage fragment · Supply the application values shown below.

```tsx
<AttachmentList variant="card" items={message.attachments} />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `danger`
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.5rem)

## Related

- [AttachmentList](https://kit.revido.co/components/attachment-list.md)
- [EditorComposer](https://kit.revido.co/components/editor-composer.md)
- [Message](https://kit.revido.co/components/message.md)
- [Button](https://kit.revido.co/components/button.md)
- [Tooltip](https://kit.revido.co/components/tooltip.md)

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
    "items": {
      "type": "array",
      "items": {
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
      },
      "description": "Files in display order. An empty list renders nothing."
    },
    "openLabel": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Accessible open name for each item."
    },
    "variant": {
      "type": "string",
      "enum": [
        "chip",
        "card"
      ],
      "description": "Sent messages use cards; composer drafts keep compact chips.",
      "default": "chip"
    },
    "maxVisible": {
      "type": "number",
      "description": "Maximum visible cards before the count chip. Chip lists show all items."
    },
    "moreLabel": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "Remaining-count chip."
    },
    "typeLabel": {
      "x-kit-unsupported": "Function or render prop; needs app code.",
      "description": "File kind for cards."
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
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "required": [
    "items"
  ]
}
```

### Events

```json
[
  {
    "name": "onRemove",
    "payload": {
      "type": "string"
    }
  },
  {
    "name": "onRetry",
    "payload": {
      "type": "string"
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

- `attachment-list/sample` — A short, complete AttachmentList.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onRemove` — Event handler; use component events/actions with an app binding.
- `onRetry` — Event handler; use component events/actions with an app binding.
- `onOpen` — Event handler; use component events/actions with an app binding.
- `openLabel` — Function or render prop; needs app code.
- `moreLabel` — Function or render prop; needs app code.
- `typeLabel` — Function or render prop; needs app code.
- `ref` — DOM escape hatch or mounted reference; not settable.
