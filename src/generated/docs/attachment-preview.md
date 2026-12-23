# AttachmentPreview

> A focused dialog that previews app-supplied file content from a conversation attachment.

- Status: **beta**
- Category: Overlays
- Import: `import { AttachmentPreview } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/attachment-preview

## When to use

- Open a sent file card or draft chip without leaving the conversation.
- Show app-supplied images, PDFs, text and spreadsheet data.

## When not to use

- Show upload progress in a composer — use AttachmentChip.
- Fetch or parse files inside Kit components.

## Keyboard

- Escape — close the preview.
- Left and Right arrows — move between files when navigation is supplied.
- Tab — move through download, close and sheet controls.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `content` (required) | `AttachmentPreviewContent` |  | App-supplied file contents or loading/error state. |
| `item` (required) | `AttachmentItem \| null` |  | File being previewed. `null` closes the dialog. |
| `onOpenChange` (required) | `(open: boolean) => void` |  | Called when the dialog closes. |
| `closeLabel` | `string` | `"Close"` | Close action name. Pass a translation for non-English UIs. |
| `downloadHref` | `string` |  | Download destination, when available. |
| `downloadLabel` | `string` | `"Download"` | Download action text. Pass a translation for non-English UIs. |
| `errorLabel` | `string` | `"Could not preview this file"` | Error heading. Pass a translation for non-English UIs. |
| `items` | `readonly AttachmentItem[]` |  | Files in navigation order. |
| `loadingLabel` | `string` | `"Loading preview"` | Loading region name. Pass a translation for non-English UIs. |
| `nextLabel` | `string` | `"Next file"` | Next file action. Pass a translation for non-English UIs. |
| `onNavigate` | `((item: AttachmentItem) => void)` |  | Called when the user moves to another file. |
| `openInNewTabLabel` | `string` | `"Open in new tab"` | PDF fallback link. Pass a translation for non-English UIs. |
| `positionLabel` | `((index: number, total: number) => string)` | `` (index, total) => `${index} of ${total}` `` | Current position label. Pass a translation for non-English UIs. |
| `previousLabel` | `string` | `"Previous file"` | Previous file action. Pass a translation for non-English UIs. |
| `retryLabel` | `string` | `"Retry"` | Retry action text. Pass a translation for non-English UIs. |
| `sheetLabel` | `((index: number) => string)` | `` (index) => `Sheet ${index}` `` | Sheet tab name for unnamed sheets. Pass a translation for non-English UIs. |
| `sheetsLabel` | `string` | `"Sheets"` | Accessible sheet tab row name. Pass a translation for non-English UIs. |
| `truncatedLabel` | `string` | `"Showing the first part of this file."` | Truncation note. Pass a translation for non-English UIs. |
| `typeLabel` | `string` | `derived from the MIME type and extension` | File type text. Pass a translation for non-English UIs. |
| `unavailableLabel` | `string` | `"Preview unavailable"` | Unavailable heading. Pass a translation for non-English UIs. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Plain text

Wrapped monospace text stays readable and signals a truncated response.

Usage fragment · Supply the application values shown below.

```tsx
<AttachmentPreview item={file} content={{ kind: "text", text: fileText }} onOpenChange={setOpen} />
```

### Markdown

Markdown uses the Kit read-only renderer so headings and rich text remain safe.

Usage fragment · Supply the application values shown below.

```tsx
<AttachmentPreview item={file} content={{ kind: "text", format: "markdown", text: markdown }} onOpenChange={setOpen} />
```

### Two-sheet table

Sheet tabs switch between static, scrollable table previews.

Usage fragment · Supply the application values shown below.

```tsx
<AttachmentPreview item={file} content={{ kind: "table", sheets: fileSheets }} onOpenChange={setOpen} />
```

### Image and PDF

The image fits the dialog; the PDF includes a new-tab fallback.

Usage fragment · Supply the application values shown below.

```tsx
<AttachmentPreview item={file} content={{ kind: "image", src: file.previewUrl, alt: file.name }} onOpenChange={setOpen} />
```

### Loading and error

A skeleton becomes an actionable error when the application reports a failure.

Usage fragment · Supply the application values shown below.

```tsx
<AttachmentPreview item={file} content={{ kind: "error", message: error, onRetry: retry }} onOpenChange={setOpen} />
```

## Tokens

- `--popover` — Role: popover surface tier, above raised cards. Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates. (oklch(1 0 75) / dark oklch(0.27 0.0065 75))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--radius-dialog` — Dialogs and sheets. (0.625rem)

## Related

- [AttachmentCard](https://kit.revido.co/components/attachment-card.md)
- [AttachmentChip](https://kit.revido.co/components/attachment-chip.md)
- [Dialog](https://kit.revido.co/components/dialog.md)
- [Skeleton](https://kit.revido.co/components/skeleton.md)
- [EmptyState](https://kit.revido.co/components/empty-state.md)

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
      "anyOf": [
        {
          "$ref": "#/definitions/shared1"
        },
        {
          "type": "null"
        }
      ],
      "description": "File being previewed. `null` closes the dialog."
    },
    "content": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "loading"
            }
          },
          "required": [
            "kind"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "image"
            },
            "src": {
              "type": "string"
            },
            "alt": {
              "type": "string"
            }
          },
          "required": [
            "kind",
            "src"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "pdf"
            },
            "src": {
              "type": "string"
            }
          },
          "required": [
            "kind",
            "src"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "text"
            },
            "text": {
              "type": "string"
            },
            "format": {
              "type": "string",
              "enum": [
                "plain",
                "markdown"
              ]
            },
            "truncated": {
              "type": "boolean"
            }
          },
          "required": [
            "kind",
            "text"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "table"
            },
            "sheets": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "name": {
                    "type": "string"
                  },
                  "columns": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    }
                  },
                  "rows": {
                    "type": "array",
                    "items": {
                      "type": "array",
                      "items": {
                        "type": "string"
                      }
                    }
                  }
                },
                "required": [
                  "columns",
                  "rows"
                ],
                "additionalProperties": false
              }
            },
            "truncated": {
              "type": "boolean"
            }
          },
          "required": [
            "kind",
            "sheets"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "unavailable"
            },
            "message": {
              "type": "string"
            }
          },
          "required": [
            "kind"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "error"
            },
            "message": {
              "type": "string"
            }
          },
          "required": [
            "kind",
            "message"
          ],
          "additionalProperties": false
        }
      ],
      "description": "App-supplied file contents or loading/error state."
    },
    "downloadHref": {
      "type": "string",
      "description": "Download destination, when available."
    },
    "items": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      },
      "description": "Files in navigation order."
    },
    "typeLabel": {
      "type": "string",
      "description": "File type text. Pass a translation for non-English UIs."
    },
    "downloadLabel": {
      "type": "string",
      "description": "Download action text. Pass a translation for non-English UIs.",
      "default": "Download"
    },
    "closeLabel": {
      "type": "string",
      "description": "Close action name. Pass a translation for non-English UIs.",
      "default": "Close"
    },
    "openInNewTabLabel": {
      "type": "string",
      "description": "PDF fallback link. Pass a translation for non-English UIs.",
      "default": "Open in new tab"
    },
    "loadingLabel": {
      "type": "string",
      "description": "Loading region name. Pass a translation for non-English UIs.",
      "default": "Loading preview"
    },
    "unavailableLabel": {
      "type": "string",
      "description": "Unavailable heading. Pass a translation for non-English UIs.",
      "default": "Preview unavailable"
    },
    "errorLabel": {
      "type": "string",
      "description": "Error heading. Pass a translation for non-English UIs.",
      "default": "Could not preview this file"
    },
    "retryLabel": {
      "type": "string",
      "description": "Retry action text. Pass a translation for non-English UIs.",
      "default": "Retry"
    },
    "truncatedLabel": {
      "type": "string",
      "description": "Truncation note. Pass a translation for non-English UIs.",
      "default": "Showing the first part of this file."
    },
    "previousLabel": {
      "type": "string",
      "description": "Previous file action. Pass a translation for non-English UIs.",
      "default": "Previous file"
    },
    "nextLabel": {
      "type": "string",
      "description": "Next file action. Pass a translation for non-English UIs.",
      "default": "Next file"
    },
    "positionLabel": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Current position label. Pass a translation for non-English UIs."
    },
    "sheetLabel": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Sheet tab name for unnamed sheets. Pass a translation for non-English UIs."
    },
    "sheetsLabel": {
      "type": "string",
      "description": "Accessible sheet tab row name. Pass a translation for non-English UIs.",
      "default": "Sheets"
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
    "item",
    "content"
  ],
  "definitions": {
    "shared2": {
      "type": "string",
      "enum": [
        "uploading",
        "ready",
        "error"
      ],
      "description": "`uploading` shows progress; `error` shows `error` text and a retry if `onRetry` is given."
    },
    "shared1": {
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
          "$ref": "#/definitions/shared2"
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
}
```

### Events

```json
[
  {
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  },
  {
    "name": "onNavigate",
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

- `attachment-preview/plain-text` — Wrapped monospace text stays readable and signals a truncated response. (documented: Prop item is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `content.onRetry` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `onNavigate` — Event handlers are not settable props; use component events/actions with an app binding.
- `positionLabel` — Function/render prop requires application code; it is not a literal or binding.
- `sheetLabel` — Function/render prop requires application code; it is not a literal or binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
