import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { examples } from "../../src/components/data-table/data-table.examples";
import "./style.css";

const params = new URLSearchParams(location.search);
document.documentElement.classList.toggle("dark", params.get("theme") === "dark");
document.documentElement.dir = params.has("rtl") ? "rtl" : "ltr";
const names = (params.get("only") ?? "").split(",").filter(Boolean);
const pad = Number(params.get("pad") ?? 0);

/** The DataTable examples, rendered full width on the page surface. `?only=Name,Name` narrows them. */
function Stories() {
  return <main className="flex min-h-screen flex-col gap-8 bg-background p-6 text-foreground">
    {examples.filter((example) => names.length === 0 || names.includes(example.name)).map((example) => <section key={example.name} data-story={example.name} className="flex min-w-0 flex-col gap-2"><h2 className="text-xs font-medium text-foreground-tertiary">{example.name}</h2>{example.render()}</section>)}
    {pad ? <div aria-hidden style={{ height: pad }} /> : null}
  </main>;
}

createRoot(document.getElementById("root")!).render(<KitProvider><Stories /></KitProvider>);
