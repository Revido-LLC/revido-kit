import { Component, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import type { Example } from "../../src/lib/examples";
import { KitProvider } from "../../src/providers/kit-provider";
import "./style.css";

/**
 * The examples of every component, so a rule can be checked on all of them and a new component is included by itself.
 * `?component=button` shows one; without it the page only lists the names in `window.gallery`. `&theme=dark`, `&dir=rtl`.
 */
const files = import.meta.glob<{ examples: Example[] }>(["../../src/components/*/*.examples.tsx", "../../src/editor/*.examples.tsx"]);
const slug = (path: string) => path.split("/").at(-1)!.replace(".examples.tsx", "");

const query = new URLSearchParams(location.search);
const component = query.get("component");
const dir = query.get("dir") === "rtl" ? "rtl" : "ltr";
document.documentElement.classList.toggle("dark", query.get("theme") === "dark");
document.documentElement.dir = dir;

class Boundary extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() { return this.state.error ? <pre data-crash>{String(this.state.error)}</pre> : this.props.children; }
}

const path = Object.keys(files).find((file) => slug(file) === component);
if (path) {
  const { examples } = await files[path]!();
  createRoot(document.getElementById("root")!).render(
    <KitProvider locale={dir === "rtl" ? "ar" : "en"}>
      <main className="flex min-h-screen flex-col gap-8 bg-background p-4 text-foreground">
        {examples.map(({ name, render }) => <section key={name} data-example={name} className="min-w-0"><Boundary>{render()}</Boundary></section>)}
      </main>
    </KitProvider>,
  );
}
Object.assign(window, { gallery: Object.keys(files).map(slug) });
