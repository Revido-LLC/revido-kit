# PDF previews

`FilePreview` and `FilePreviewDialog` show PDFs. Always pass the file's bytes as `blob`; the Kit never fetches, and it
never opens `src` for a PDF. The Kit does not install pdf.js: the app chooses between two viewers.

| | Browser's own viewer (default) | Full viewer (recommended) |
|---|---|---|
| Set-up | None | Install `pdfjs-dist` and set the loader |
| Looks | The browser's controls | Kit zoom controls, clean pages, `maxPages` |
| Phones | Often the download `fallback`; iPhone may show only the first page | Works |
| Content-Security-Policy | Needs `frame-src blob:` | No frame |

## Set up the full viewer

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

Do not import `pdfjs-dist` anywhere else for previews, do not set `workerSrc`, and do not build an `<iframe>` yourself.
