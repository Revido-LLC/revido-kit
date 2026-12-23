# FilePreview

> In-app previewer for PDFs (clean fit-to-width pages, zoom), images (click to zoom), video, audio and text.

- Status: **stable**
- Category: Data display
- Import: `import { FilePreview } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/file-preview

In-app file previewer: PDFs as clean fit-to-width pages (pdf.js, loaded only when a PDF is shown — no browser
viewer chrome, works on iOS), images fitted with click-to-zoom, native video/audio, and text. Fills its parent;
put it inside a `Dialog` body or a pane. Not for editing files or for thumbnails in lists (use an attachment chip).

## When to use

- Previewing an attachment or uploaded file inside a Dialog or pane without leaving the app.

## When not to use

- Attachment lists and thumbnails — use an attachment chip that opens this previewer.
- Editing documents.

## Keyboard

- Tab reaches the preview scroller and zoom controls. Arrow keys scroll focused content; Enter or Space activates zoom buttons.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` (required) | `string` |  | File name, used for the accessible name and type fallback. |
| `src` (required) | `string` |  | Same-origin or object URL of the file (the app keeps authorization and fetching). |
| `blob` | `Blob` |  | The file's bytes, read by the app (Kit never fetches). Required for PDFs; text files read it when `text` is absent. |
| `fallback` | `ReactNode` |  | Shown for unsupported types and for files that fail to render (e.g. a download action). |
| `maxPages` | `number` | `40` | PDF pages rendered at most; the rest are summarized. Default 40. |
| `text` | `string` |  | Text content for text files, when the app already read it. |
| `type` | `string` |  | Media type; the extension is used when absent. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Image

Shows image with FilePreview. Use it for previewing an attachment or uploaded file inside a Dialog or pane without leaving the app.

Usage fragment · Supply the application values shown below.

```tsx
<FilePreview src={objectUrl} name="photo.jpg" type="image/jpeg" />
```

### Text

Shows text with FilePreview. Use it for previewing an attachment or uploaded file inside a Dialog or pane without leaving the app.

Usage fragment · Supply the application values shown below.

```tsx
<FilePreview src={objectUrl} name="order.txt" type="text/plain" blob={textBlob} />
```

### PDF in a dialog body

Shows pdf in a dialog body with FilePreview. Use it for previewing an attachment or uploaded file inside a Dialog or pane without leaving the app.

Usage fragment · Supply the application values shown below.

```tsx
<DialogBody>
  <div className="flex h-[80vh] flex-col">
    <FilePreview src={pdfUrl} blob={pdfBlob} name="invoice.pdf" type="application/pdf" fallback={<Button href={pdfUrl} download>Download</Button>} />
  </div>
</DialogBody>
```

### Unsupported type

Shows unsupported type with FilePreview. Use it for previewing an attachment or uploaded file inside a Dialog or pane without leaving the app.

Usage fragment · Supply the application values shown below.

```tsx
<FilePreview src={url} name="archive.zip" fallback={<Button variant="secondary">Download</Button>} />
```

## Tokens

- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `border-border-subtle`
- `--shadow-card` — Card elevation. Light only — dark cards separate by lightness + border. (0 1px 2px 0px oklch(0.25 0.02 75 / 6%), 0 1px 3px 0px oklch(0.25 0.02 75 / 8%) / dark none)

## Related

- [Dialog](https://kit.revido.co/components/dialog.md)
- [EmptyState](https://kit.revido.co/components/empty-state.md)
- [FilePreviewDialog](https://kit.revido.co/components/file-preview-dialog.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `fallback`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "src": {
      "type": "string",
      "description": "Same-origin or object URL of the file (the app keeps authorization and fetching)."
    },
    "name": {
      "type": "string",
      "description": "File name, used for the accessible name and type fallback."
    },
    "type": {
      "type": "string",
      "description": "Media type; the extension is used when absent."
    },
    "blob": {
      "x-kit-unsupported": "Blob is a runtime object, not a JSON object.",
      "description": "The file's bytes, read by the app (Kit never fetches). Required for PDFs; text files read it when `text` is absent."
    },
    "text": {
      "type": "string",
      "description": "Text content for text files, when the app already read it."
    },
    "fallback": {
      "x-kit": "node",
      "description": "Shown for unsupported types and for files that fail to render (e.g. a download action)."
    },
    "maxPages": {
      "type": "number",
      "description": "PDF pages rendered at most; the rest are summarized. Default 40.",
      "default": 40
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
    "src",
    "name"
  ]
}
```

## Candidates

- `file-preview/image` — Shows image with FilePreview. Use it for previewing an attachment or uploaded file inside a Dialog or pane without leaving the app. (documented: Prop src is not a literal or binding.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `blob` — Blob is a runtime object, not a JSON object.
