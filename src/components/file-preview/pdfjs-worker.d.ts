// pdf.js ships its main-thread worker entry without types; FilePreview only registers it as `globalThis.pdfjsWorker`.
declare module "pdfjs-dist/build/pdf.worker.min.mjs";
