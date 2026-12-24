---
"@revido/kit": minor
---

The Kit no longer installs pdf.js. **If your app previews PDFs with `FilePreview` or `FilePreviewDialog`, install `pdfjs-dist` and add the loader below** to keep the viewer you have today. Other apps have nothing to do, and their install gets smaller.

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

Without the loader PDFs still open, in the browser's own viewer:

- Browsers without a PDF viewer, such as most Android phones, show the download button. Safari on iPhone and iPad may show only the first page.
- A page with a Content-Security-Policy needs `frame-src 'self' blob:`; if the frame is blocked, the download button is shown.
- `maxPages` and the Kit's zoom buttons apply only with the loader.

New export: `setPdfLoader`, with the types `PdfLoader`, `PdfModules`, `PdfDocument`, `PdfLoadingTask`, `PdfPage` and `PdfViewport`.
