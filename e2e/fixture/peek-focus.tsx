import { useState } from "react";
import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { Button } from "../../src/components/button/button";
import { Peek, PeekBody, PeekClose, PeekFooter, PeekHeader, PeekTitle } from "../../src/components/peek/peek";
import "./style.css";

const expandedFromUrl = new URLSearchParams(location.search).get("expanded") === "1";

/** A page with focusable controls across the whole viewport: header, search, sidebar, filter chips, rows. */
function PeekFocusFixture() {
  const [open, setOpen] = useState(false);
  return <>
    <header>
      <button type="button">Menu</button>
      <input aria-label="Search" placeholder="Search" />
      {Array.from({ length: 6 }, (_, index) => <button type="button" key={index}>Header {index + 1}</button>)}
    </header>
    <aside aria-label="Sidebar">{Array.from({ length: 6 }, (_, index) => <a href={`#nav-${index}`} key={index}>Nav {index + 1}</a>)}</aside>
    <main>
      <button type="button" data-testid="opener" onClick={() => setOpen(true)}>Open peek</button>
      {Array.from({ length: 8 }, (_, index) => <button type="button" key={index}>Chip {index + 1}</button>)}
      {Array.from({ length: 40 }, (_, index) => <a href={`#row-${index}`} key={index}>Row {index + 1}</a>)}
    </main>
    <Peek isOpen={open} onOpenChange={setOpen} aria-label="Record" defaultExpanded={expandedFromUrl}>
      <PeekHeader><PeekTitle>Record</PeekTitle><PeekClose>Close</PeekClose></PeekHeader>
      <PeekBody><input aria-label="Note" /><a href="#inside">Inside link</a></PeekBody>
      <PeekFooter><Button variant="ghost" onPress={() => setOpen(false)}>Cancel</Button><Button>Save</Button></PeekFooter>
    </Peek>
  </>;
}

createRoot(document.getElementById("root")!).render(<KitProvider locale="en-GB"><PeekFocusFixture /></KitProvider>);
