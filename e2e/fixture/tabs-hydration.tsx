import { StrictMode, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server.browser";
import { Button } from "../../src/components/button/button";
import { Tab, TabList, TabPanel, Tabs } from "../../src/components/tabs/tabs";
import { KitProvider } from "../../src/providers/kit-provider";
import "./style.css";

/**
 * A server-rendered page with a strip of link tabs that waits for `window.hydrate()`, so a test decides what
 * happens around hydration: `?variant=primary|secondary`, `&strict` for StrictMode, `&plain` for tabs without
 * `href`, `&buttons` for plain tabs of which two hold a button of their own, `&disabled` to
 * disable the Kit one with a reason, `&files-disabled` to disable the Files tab, `&uncontrolled` for tabs that keep
 * their own selection. `window.visits` lists every
 * navigation through the app's router, or selection of a plain tab; a link the router does not get loads another
 * page. `window.buttonPresses` lists every press of a button inside a tab.
 */
declare global { interface Window { hydrate: () => void; visits: string[]; buttonPresses: string[] } }
const params = new URLSearchParams(location.search);
const buttons = params.has("buttons");
const plain = buttons || params.has("plain");
const sections = ["overview", "issues", "files"];

function Page() {
  const [path, setPath] = useState("/overview");
  const go = (href: string) => { window.visits.push(href); setPath(href); };
  return (
    <KitProvider locale="en" navigate={go}>
      <main className="flex min-h-screen flex-col gap-4 bg-background p-6 text-foreground">
        <Tabs {...params.has("uncontrolled") ? { defaultSelectedKey: "overview" } : { selectedKey: path.slice(1) }} variant={params.get("variant") === "secondary" ? "secondary" : "primary"} onSelectionChange={plain ? (id) => go(`/${id}`) : undefined}>
          <TabList aria-label="Sections" overflow={{ items: [{ id: "archive", label: "Archive", href: "/archive" }] }}>
            {sections.map((id) => (
              <Tab key={id} id={id} href={plain ? undefined : `/${id}`} isDisabled={id === "files" && params.has("files-disabled")}>
                {id}
                {buttons && id === "issues" ? <button type="button" onClick={() => window.buttonPresses.push(id)}>native</button> : null}
                {buttons && id === "files" ? <Button size="sm" disabled={params.has("disabled")} disabledReason="Not yet" onPress={() => window.buttonPresses.push(id)}>kit</Button> : null}
              </Tab>
            ))}
          </TabList>
          {[...sections, "archive"].map((id) => <TabPanel key={id} id={id}>{id} panel</TabPanel>)}
        </Tabs>
      </main>
    </KitProvider>
  );
}

const page = params.has("strict") ? <StrictMode><Page /></StrictMode> : <Page />;
window.visits = [];
window.buttonPresses = [];
document.body.innerHTML = `<div id="root">${renderToString(page)}</div>`;
window.hydrate = () => { hydrateRoot(document.getElementById("root")!, page); };
