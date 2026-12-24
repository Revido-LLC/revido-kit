import { StrictMode, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server.browser";
import { Tab, TabList, TabPanel, Tabs } from "../../src/components/tabs/tabs";
import { KitProvider } from "../../src/providers/kit-provider";
import "./style.css";

/**
 * A server-rendered page with a strip of link tabs that waits for `window.hydrate()`, so a test decides what
 * happens around hydration: `?variant=primary|secondary`, `&strict` for StrictMode, `&plain` for tabs without
 * `href`. `window.visits` lists every navigation through the app's router, or selection of a plain tab; a link
 * the router does not get loads another page.
 */
declare global { interface Window { hydrate: () => void; visits: string[] } }
const params = new URLSearchParams(location.search);
const plain = params.has("plain");
const sections = ["overview", "issues", "files"];

function Page() {
  const [path, setPath] = useState("/overview");
  const go = (href: string) => { window.visits.push(href); setPath(href); };
  return (
    <KitProvider locale="en" navigate={go}>
      <main className="flex min-h-screen flex-col gap-4 bg-background p-6 text-foreground">
        <Tabs selectedKey={path.slice(1)} variant={params.get("variant") === "secondary" ? "secondary" : "primary"} onSelectionChange={plain ? (id) => go(`/${id}`) : undefined}>
          <TabList aria-label="Sections" overflow={{ items: [{ id: "archive", label: "Archive", href: "/archive" }] }}>
            {sections.map((id) => <Tab key={id} id={id} href={plain ? undefined : `/${id}`}>{id}</Tab>)}
          </TabList>
          {[...sections, "archive"].map((id) => <TabPanel key={id} id={id}>{id} panel</TabPanel>)}
        </Tabs>
      </main>
    </KitProvider>
  );
}

const page = params.has("strict") ? <StrictMode><Page /></StrictMode> : <Page />;
window.visits = [];
document.body.innerHTML = `<div id="root">${renderToString(page)}</div>`;
window.hydrate = () => { hydrateRoot(document.getElementById("root")!, page); };
