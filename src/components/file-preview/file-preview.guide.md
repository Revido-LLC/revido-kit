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
