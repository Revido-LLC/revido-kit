import { createRoot } from "react-dom/client";
import { ChatThreadExample } from "../../src/components/chat/chat.examples";
import { examples } from "../../src/components/email-message/email-message.examples";
import { KitProvider } from "../../src/providers/kit-provider";
import "./style.css";

/** One email example, or every one: `?example=Thread&theme=dark&dir=rtl`. `?beside-chat` puts the thread next to a chat. */
const params = new URLSearchParams(location.search);
const rtl = params.get("dir") === "rtl";
document.documentElement.classList.toggle("dark", params.get("theme") === "dark");
document.documentElement.dir = rtl ? "rtl" : "ltr";
const shown = params.has("example") ? examples.filter(({ name }) => name === params.get("example")) : examples;

createRoot(document.getElementById("root")!).render(
  <KitProvider locale={rtl ? "ar" : "en-GB"} motion={false}>
    {params.has("beside-chat") ? <main className="grid min-h-screen grid-cols-2 bg-background text-foreground">
      <div className="min-w-0 border-e border-border-subtle"><ChatThreadExample /></div>
      <div className="min-w-0 p-3">{examples[0]!.render()}</div>
    </main> : <main className="flex min-h-screen flex-col gap-12 bg-background px-2 py-6 text-foreground">
      {shown.map(({ name, render }) => <section key={name} aria-label={name} className="min-w-0">{render()}</section>)}
    </main>}
  </KitProvider>,
);
