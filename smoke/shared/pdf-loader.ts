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
