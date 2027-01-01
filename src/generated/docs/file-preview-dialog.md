# FilePreviewDialog

> Spotlight preview dialog wrapping FilePreview with a file-type badge, metadata subtitle, loading/error states, and download action.

- Status: **beta**
- Category: Overlays
- Import: `import { FilePreviewDialog } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/file-preview-dialog

Spotlight modal wrapping `FilePreview` with a file-type badge, metadata subtitle,
loading/error states, unsupported-type fallback, and a download footer action.

Use when clicking a file row or attachment should open an in-app preview without
leaving the page. Not for inline previews inside a pane (use `FilePreview` directly).
PDFs use the browser's own viewer until the app calls `setPdfLoader`; see `FilePreview`.

## When to use

- Opening a project file, attachment, or signed PDF in a focused modal without leaving the list.

## When not to use

- Embedding a preview inline inside a pane — use FilePreview directly.
- Editing documents or collecting file uploads — use FileDropZone.

## Keyboard

- Escape closes the dialog.
- Tab moves through Close, Download, and zoom controls.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `isOpen` (required) | `boolean` |  | Whether the spotlight preview modal is open. |
| `name` (required) | `string` |  | File name used for the accessible label, type fallback, and subtitle when distinct from `title`. |
| `onOpenChange` (required) | `(open: boolean) => void` |  | Called when the user closes the modal (Escape, backdrop click, or Close button). |
| `title` (required) | `string` |  | Display heading shown in the dialog header. |
| `actions` | `ReactNode` |  | Optional extra footer actions rendered between Close and Download. |
| `blob` | `Blob` |  | File bytes passed to `FilePreview` (required for PDFs and fallback text reading). |
| `className` | `string` |  | Placement classes for the dialog surface. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `description` | `string` |  | Optional human description shown in the subtitle line. |
| `downloadFileName` | `string` |  | Optional filename attribute for `downloadHref`. |
| `downloadHref` | `string` |  | Optional direct download link (uses `reloadDocument` + `download`). |
| `errorMessage` | `string` |  | Message displayed in the warning notice when `status === "error"`. |
| `maxPages` | `number` |  | Maximum PDF pages rendered by `FilePreview`. Default 40. |
| `metadata` | `readonly DescriptionListItem[]` |  | Structured key-value metadata rendered via DescriptionList above the preview surface. When provided, name and size are not repeated in DialogDescription. |
| `onDownload` | `(() => void)` |  | Optional download callback when downloads are signed/triggered by the app. |
| `size` | `number` |  | Optional byte size formatted in the active locale and appended to the subtitle line. |
| `src` | `string` |  | Same-origin or object URL passed to `FilePreview`. |
| `status` | `"loading" \| "ready" \| "error"` | `"ready"` | Loading/ready/error lifecycle supplied by the app. |
| `text` | `string` |  | Preloaded text content for text files. |
| `type` | `string` |  | Media type; extension in `name` is used when absent. |
| `typeLabel` | `string` |  | Optional explicit type badge label (e.g. `"Signed PDF"`). Defaults to `filePreviewTypeLabel(type, name)`. |

## Sample

Short and complete, with made-up data.

```tsx
"use client";

import { FilePreviewDialog } from "@revido/kit";
import { useState } from "react";

export function Example() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <FilePreviewDialog isOpen={isOpen} onOpenChange={setIsOpen} title="Report" name="report.pdf" src="/files/report.pdf" type="application/pdf" />
  );
}
```

## Examples

### Image spotlight

Shows an image inside the spotlight dialog with type badge and metadata.

Usage fragment · Supply the application values shown below.

```tsx
<FilePreviewDialog isOpen={open} onOpenChange={setOpen} title="Brand mark" name="brand-mark.svg" type="image/svg+xml" src={url} onDownload={download} />
```

### Text spotlight

Shows preloaded plain text inside the unified bordered preview frame.

Usage fragment · Supply the application values shown below.

```tsx
<FilePreviewDialog isOpen={open} onOpenChange={setOpen} title="Order summary" name="order.txt" type="text/plain" text={text} />
```

### Error state

Explains clearly why a file could not be loaded.

Usage fragment · Supply the application values shown below.

```tsx
<FilePreviewDialog isOpen={open} onOpenChange={setOpen} title="MVP scope" name="mvp-scope.pdf" type="application/pdf" status="error" errorMessage="File not found (404)." />
```

### Unsupported type

Shows an EmptyState fallback with the detected type and Download action.

Usage fragment · Supply the application values shown below.

```tsx
<FilePreviewDialog isOpen={open} onOpenChange={setOpen} title="Assets bundle" name="assets.zip" type="application/zip" src="#" onDownload={download} />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--radius-card` — Cards and panels. (0.75rem)
- `--radius-dialog` — Dialogs and sheets. (1rem)

## Related

- [FilePreview](https://kit.revido.co/components/file-preview.md)
- [Dialog](https://kit.revido.co/components/dialog.md)
- [EmptyState](https://kit.revido.co/components/empty-state.md)
- [Notice](https://kit.revido.co/components/notice.md)
- [Badge](https://kit.revido.co/components/badge.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `actions`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "isOpen": {
      "type": "boolean",
      "description": "Whether the spotlight preview modal is open."
    },
    "title": {
      "type": "string",
      "description": "Display heading shown in the dialog header."
    },
    "name": {
      "type": "string",
      "description": "File name used for the accessible label, type fallback, and subtitle when distinct from `title`."
    },
    "type": {
      "type": "string",
      "description": "Media type; extension in `name` is used when absent."
    },
    "typeLabel": {
      "type": "string",
      "description": "Optional explicit type badge label (e.g. `\"Signed PDF\"`). Defaults to `filePreviewTypeLabel(type, name)`."
    },
    "description": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "description": "Optional human description shown in the subtitle line."
    },
    "size": {
      "anyOf": [
        {
          "type": "number"
        },
        {
          "type": "null"
        }
      ],
      "description": "Optional byte size formatted in the active locale and appended to the subtitle line."
    },
    "metadata": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "term": {
            "type": "string",
            "description": "What the details describe, for example \"Organisation\". Shown quietly above the details."
          },
          "details": {
            "x-kit": "node",
            "description": "The value: text, a Badge, a Link or any inline content. `null`, `undefined`, `false`, `\"\"` and whitespace-only text count as empty; `0` does not."
          }
        },
        "required": [
          "term"
        ],
        "additionalProperties": false
      },
      "description": "Structured key-value metadata rendered via DescriptionList above the preview surface.\nWhen provided, name and size are not repeated in DialogDescription."
    },
    "status": {
      "type": "string",
      "enum": [
        "loading",
        "ready",
        "error"
      ],
      "description": "Loading/ready/error lifecycle supplied by the app.",
      "default": "ready"
    },
    "errorMessage": {
      "type": "string",
      "description": "Message displayed in the warning notice when `status === \"error\"`."
    },
    "src": {
      "type": "string",
      "description": "Same-origin or object URL passed to `FilePreview`."
    },
    "blob": {
      "x-kit-unsupported": "Blob is a runtime object, not a JSON object.",
      "description": "File bytes passed to `FilePreview` (required for PDFs and fallback text reading)."
    },
    "text": {
      "type": "string",
      "description": "Preloaded text content for text files."
    },
    "maxPages": {
      "type": "number",
      "description": "Maximum PDF pages rendered by `FilePreview`. Default 40."
    },
    "downloadHref": {
      "type": "string",
      "description": "Optional direct download link (uses `reloadDocument` + `download`)."
    },
    "downloadFileName": {
      "type": "string",
      "description": "Optional filename attribute for `downloadHref`."
    },
    "actions": {
      "x-kit": "node",
      "description": "Optional extra footer actions rendered between Close and Download."
    },
    "className": {
      "type": "string",
      "description": "Placement classes for the dialog surface. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "required": [
    "isOpen",
    "title",
    "name"
  ]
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
    "name": "onDownload",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `file-preview-dialog/sample` — A short, complete FilePreviewDialog.

## Unsupported props

- `onOpenChange` — Event handler; use component events/actions with an app binding.
- `blob` — Blob is a runtime object, not a JSON object.
- `onDownload` — Event handler; use component events/actions with an app binding.
