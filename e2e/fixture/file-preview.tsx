import { useState } from "react";
import { createRoot } from "react-dom/client";
import { pdfFile } from "../../smoke/shared/pdf-file";
import { Button } from "../../src/components/button/button";
import { FilePreview, setPdfLoader, type PdfLoader } from "../../src/components/file-preview";
import { KitProvider } from "../../src/providers/kit-provider";
import "./style.css";

/** `?loader` sets the loader before the first render; the "Set loader" button sets it while a preview is open. */
const load: PdfLoader = async () => {
  const [pdfjs, worker] = await Promise.all([
    import("pdfjs-dist"),
    // @ts-expect-error pdf.js ships this file without types
    import("pdfjs-dist/build/pdf.worker.min.mjs"),
  ]);
  return { pdfjs, worker };
};
const params = new URLSearchParams(location.search);
if (params.has("loader")) setPdfLoader(load);

const FILES: Record<string, () => Blob> = {
  invoice: () => pdfFile(["1 0 0", "0 0 1"]),
  long: () => pdfFile(Array.from({ length: 45 }, () => "0 1 0")),
  page: () => new Blob(["<script>parent.__ran = true</script>"], { type: "text/html" }),
};

function App() {
  const [file, setFile] = useState<{ name: string; blob: Blob }>();
  return <main className="flex h-screen flex-col gap-4 p-4">
    <div className="flex gap-2">
      {Object.keys(FILES).map((name) => <Button key={name} onPress={() => setFile({ name: `${name}.pdf`, blob: FILES[name]!() })}>{`Show ${name}`}</Button>)}
      <Button onPress={() => setFile(undefined)}>Close</Button>
      <Button onPress={() => setPdfLoader(load)}>Set loader</Button>
    </div>
    {file ? <div className="flex min-h-0 flex-1 flex-col"><FilePreview src="https://files.example.com/remote.pdf" {...file} fallback={<p>Download it</p>} /></div> : null}
  </main>;
}
createRoot(document.getElementById("root")!).render(<KitProvider locale="en-US"><App /></KitProvider>);
