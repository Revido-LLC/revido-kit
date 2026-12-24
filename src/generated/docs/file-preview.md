# FilePreview

> In-app previewer for PDFs (browser viewer, or full pages with zoom once setPdfLoader is called), images (click to zoom), video, audio and text.

- Status: **stable**
- Category: Data display
- Import: `import { FilePreview } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/file-preview

In-app file previewer: PDFs, images fitted with click-to-zoom, native video/audio, and text. Fills its parent;
put it inside a `Dialog` body or a pane. Not for editing files or for thumbnails in lists (use an attachment chip).

PDFs open in the browser's own viewer. For the full viewer (clean fit-to-width pages with zoom, the same in every
browser and on phones) the app installs pdf.js and calls `setPdfLoader` once.

## When to use

- Previewing an attachment or uploaded file inside a Dialog or pane without leaving the app.

## When not to use

- Attachment lists and thumbnails — use an attachment chip that opens this previewer.
- Editing documents.

## Keyboard

- Tab reaches the preview scroller and zoom controls. Arrow keys scroll focused content; Enter or Space activates zoom buttons.
- Without a PDF loader the browser's own viewer handles keys inside its frame.

## PDFs

The Kit does not install pdf.js, which is large and which only apps that preview PDFs need. PDFs work without it, in
the browser's own viewer. For the full viewer (clean fit-to-width pages, zoom, a page limit, the same on every browser
and on phones), set it up once.

### Set up the full viewer

Install pdf.js in the app:

```bash
npm install pdfjs-dist
```

Add this file, with the import of the worker exactly as written:

```ts
// pdf-loader.ts
"use client";

import { setPdfLoader } from "@revido/kit";

setPdfLoader(async () => {
  const [pdfjs, worker] = await Promise.all([
    import("pdfjs-dist"),
    // @ts-expect-error pdf.js ships this file without types
    import("pdfjs-dist/build/pdf.worker.min.mjs"),
  ]);
  return { pdfjs, worker };
});
```

Import it once from a client module that runs before a preview opens: the component that shows previews, or the
client component that holds your providers. In Next.js that module needs `"use client"`; importing the file from a
server component only does nothing for the browser.

```tsx
"use client";

import "./pdf-loader";
```

pdf.js is downloaded when the first PDF is shown, not before. The loader can be set before or after a preview opens, and
more than once: an open preview switches to the full viewer, and one that already renders pages is left alone.

### Without pdf.js

Without a loader, a PDF opens in the browser's own viewer, in a frame named after the file, with a link that opens it
in a new tab. Differences from the full viewer:

- `maxPages` and the Kit's zoom buttons do not apply; the browser's own controls do.
- **Phones.** Where the browser has no PDF viewer (`navigator.pdfViewerEnabled` is not `true`, as on most Android
  phones) the `fallback` is shown, which in `FilePreviewDialog` is the download button. Safari on iPhone and iPad is
  known to show only the first page of a framed PDF; the new-tab link shows them all. Set the loader if your users open
  PDFs on phones.
- **Content-Security-Policy.** The frame loads a `blob:` URL, so a page with a policy needs
  `frame-src 'self' blob:` (or `blob:` in `child-src` or `default-src` when there is no `frame-src`). If the policy
  blocks the frame, the `fallback` is shown instead. Chromium shows the PDF even with `object-src 'none'`; Safari may
  apply the page's `object-src` to it, so test Safari if you use one. The full viewer uses no frame and needs neither.
- **Keyboard.** Keys pressed inside the browser's viewer belong to it, so Escape closes a dialog only when the focus is
  outside the frame.

The Kit always passes the file's bytes (`blob`) to the browser as `application/pdf`, so a file that is really a web page
cannot run in your app. `src` is never opened for a PDF: without `blob`, the `fallback` is shown.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` (required) | `string` |  | File name, used for the accessible name and type fallback. |
| `src` (required) | `string` |  | Same-origin or object URL of the file (the app keeps authorization and fetching). |
| `blob` | `Blob` |  | The file's bytes, read by the app (Kit never fetches). Required for PDFs, which are never opened from `src`; text files read it when `text` is absent. |
| `fallback` | `ReactNode` |  | Shown for unsupported types and for files that fail to render (e.g. a download action). |
| `maxPages` | `number` | `40` | PDF pages rendered at most by the full viewer; the rest are summarized. The browser's own viewer shows all. Default 40. |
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

Shows a PDF from its bytes in a dialog. Use it with setPdfLoader so every browser, phones included, gets the same viewer.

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
      "description": "The file's bytes, read by the app (Kit never fetches). Required for PDFs, which are never opened from `src`; text files read it when `text` is absent."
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
      "description": "PDF pages rendered at most by the full viewer; the rest are summarized. The browser's own viewer shows all. Default 40.",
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
